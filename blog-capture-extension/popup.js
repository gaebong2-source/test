const $ = (id) => document.getElementById(id);

const els = {
  noKey: $("noKey"),
  goOptions: $("goOptions"),
  openOptions: $("openOptions"),
  tone: $("tone"),
  length: $("length"),
  generate: $("generate"),
  status: $("status"),
  result: $("result"),
  shot: $("shot"),
  blog: $("blog"),
  copy: $("copy"),
  download: $("download"),
  regen: $("regen"),
};

// 초기화: API 키 여부 확인 + 이전 결과 복원
init();

async function init() {
  const { apiKey, lastResult } = await chrome.storage.local.get(["apiKey", "lastResult"]);
  els.noKey.classList.toggle("hidden", !!apiKey);
  if (lastResult) showResult(lastResult);
}

els.openOptions.addEventListener("click", () => chrome.runtime.openOptionsPage());
els.goOptions.addEventListener("click", (e) => {
  e.preventDefault();
  chrome.runtime.openOptionsPage();
});

els.generate.addEventListener("click", run);
els.regen.addEventListener("click", run);

async function run() {
  setLoading(true);
  setStatus("loading", "캡처하고 블로그를 작성하는 중… (최대 30초)");
  try {
    const res = await chrome.runtime.sendMessage({
      type: "GENERATE_BLOG",
      options: { tone: els.tone.value, length: els.length.value },
    });
    if (!res || !res.ok) throw new Error(res?.error || "알 수 없는 오류");
    hideStatus();
    showResult(res);
  } catch (err) {
    setStatus("error", "⚠️ " + (err.message || err));
  } finally {
    setLoading(false);
  }
}

function showResult({ screenshot, blog }) {
  els.shot.src = screenshot;
  els.blog.value = blog;
  els.result.classList.remove("hidden");
}

els.copy.addEventListener("click", async () => {
  await navigator.clipboard.writeText(els.blog.value);
  flash(els.copy, "복사됨!");
});

els.download.addEventListener("click", () => {
  const blob = new Blob([els.blog.value], { type: "text/markdown" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `blog-${new Date().toISOString().slice(0, 10)}.md`;
  a.click();
  URL.revokeObjectURL(url);
});

function setLoading(on) {
  els.generate.disabled = on;
  els.regen.disabled = on;
  els.generate.textContent = on ? "작성 중…" : "캡처 & 블로그 작성";
}
function setStatus(kind, text) {
  els.status.className = "status " + kind;
  els.status.textContent = text;
  els.status.classList.remove("hidden");
}
function hideStatus() {
  els.status.classList.add("hidden");
}
function flash(btn, text) {
  const old = btn.textContent;
  btn.textContent = text;
  setTimeout(() => (btn.textContent = old), 1200);
}
