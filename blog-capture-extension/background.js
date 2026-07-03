// 백그라운드 서비스 워커 — 캡처 · 콘텐츠 추출 · Claude API 호출을 담당한다.
// 팝업이 닫혀도 요청이 끝까지 진행되고, 결과는 storage에 저장돼 다음에 팝업을 열면 복원된다.

const ANTHROPIC_URL = "https://api.anthropic.com/v1/messages";
const DEFAULT_MODEL = "claude-opus-4-8";

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type === "GENERATE_BLOG") {
    generate(msg.options || {})
      .then((result) => {
        chrome.storage.local.set({ lastResult: { ...result, createdAt: Date.now() } });
        sendResponse({ ok: true, ...result });
      })
      .catch((err) => sendResponse({ ok: false, error: err.message || String(err) }));
    return true; // 비동기 응답
  }
});

async function generate(options) {
  const store = await chrome.storage.local.get(["apiKey", "model"]);
  const apiKey = store.apiKey;
  if (!apiKey) {
    throw new Error("Anthropic API 키가 없습니다. 확장 프로그램 옵션에서 키를 먼저 저장하세요.");
  }

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab) throw new Error("활성 탭을 찾을 수 없습니다.");
  if (/^(chrome|edge|about|chrome-extension):/i.test(tab.url || "")) {
    throw new Error("브라우저 내부 페이지(chrome:// 등)는 캡처할 수 없습니다. 일반 웹페이지에서 실행하세요.");
  }

  // 1) 현재 보이는 영역 스크린샷
  const screenshot = await chrome.tabs.captureVisibleTab(tab.windowId, { format: "png" });

  // 2) 페이지 텍스트/메타 추출 (일부 페이지는 주입이 막힐 수 있어 실패해도 계속 진행)
  let page = { title: tab.title || "", url: tab.url || "", description: "", text: "" };
  try {
    const [injected] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: extractContent,
    });
    if (injected?.result) page = injected.result;
  } catch (_) {
    /* 주입 실패 시 탭 메타데이터만 사용 */
  }

  // 3) Claude 호출
  const blog = await callClaude(apiKey, store.model || DEFAULT_MODEL, screenshot, page, options);
  return { screenshot, blog, page };
}

// 페이지 컨텍스트에서 실행됨 — 반드시 자기완결적이어야 한다 (외부 변수 참조 불가).
function extractContent() {
  const clip = (s, n) => (s || "").replace(/\s+/g, " ").trim().slice(0, n);
  const metaDesc =
    document.querySelector('meta[name="description"]')?.content ||
    document.querySelector('meta[property="og:description"]')?.content ||
    "";
  const main =
    document.querySelector("article") ||
    document.querySelector("main") ||
    document.body;
  const headings = [...document.querySelectorAll("h1, h2, h3")]
    .map((h) => h.innerText.trim())
    .filter(Boolean)
    .slice(0, 15);
  return {
    title: document.title || "",
    url: location.href,
    description: clip(metaDesc, 500),
    headings,
    text: clip(main?.innerText, 6000),
  };
}

async function callClaude(apiKey, model, screenshotDataUrl, page, options) {
  const base64 = screenshotDataUrl.replace(/^data:image\/\w+;base64,/, "");
  const tone = options.tone || "친근하고 읽기 편한";
  const length = options.length || "중간(800~1200자)";
  const language = options.language || "한국어";

  const system =
    "당신은 숙련된 블로그 작가입니다. 사용자가 캡처한 웹페이지의 스크린샷과 추출된 텍스트를 바탕으로, " +
    "그 페이지의 내용을 소개·정리·소감을 담은 완성도 높은 블로그 글을 작성합니다. " +
    "출력은 마크다운으로만 작성하고, 매력적인 제목(#), 소제목(##), 문단, 필요하면 불릿 목록을 사용하세요. " +
    "스크린샷에서 실제로 확인되는 내용에 근거해서 쓰고, 사실을 지어내지 마세요. " +
    "마지막에 관련 해시태그 3~5개를 붙이세요.";

  const userText =
    `아래 웹페이지를 캡처했습니다. 첨부한 스크린샷과 페이지 정보를 참고해 블로그 글을 작성해 주세요.\n\n` +
    `- 언어: ${language}\n` +
    `- 톤: ${tone}\n` +
    `- 분량: ${length}\n\n` +
    `[페이지 제목] ${page.title}\n` +
    `[URL] ${page.url}\n` +
    (page.description ? `[설명] ${page.description}\n` : "") +
    (page.headings?.length ? `[주요 헤딩]\n- ${page.headings.join("\n- ")}\n` : "") +
    (page.text ? `\n[본문 발췌]\n${page.text}\n` : "");

  const body = {
    model,
    max_tokens: 4096,
    system,
    messages: [
      {
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: "image/png", data: base64 } },
          { type: "text", text: userText },
        ],
      },
    ],
  };

  const resp = await fetch(ANTHROPIC_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      // 확장 프로그램(브라우저)에서 직접 호출하기 위한 헤더
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify(body),
  });

  if (!resp.ok) {
    let detail = "";
    try {
      const e = await resp.json();
      detail = e?.error?.message || JSON.stringify(e);
    } catch {
      detail = await resp.text();
    }
    if (resp.status === 401) throw new Error("API 키가 유효하지 않습니다 (401). 옵션에서 키를 확인하세요.");
    if (resp.status === 429) throw new Error("요청이 너무 많습니다 (429). 잠시 후 다시 시도하세요.");
    throw new Error(`API 오류 ${resp.status}: ${detail}`);
  }

  const data = await resp.json();
  const text = (data.content || [])
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("\n")
    .trim();
  if (!text) throw new Error("응답이 비어 있습니다. 다시 시도해 주세요.");
  return text;
}
