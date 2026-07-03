const apiKeyEl = document.getElementById("apiKey");
const modelEl = document.getElementById("model");
const savedEl = document.getElementById("saved");

// 저장된 값 불러오기
chrome.storage.local.get(["apiKey", "model"]).then(({ apiKey, model }) => {
  if (apiKey) apiKeyEl.value = apiKey;
  if (model) modelEl.value = model;
});

document.getElementById("save").addEventListener("click", async () => {
  await chrome.storage.local.set({
    apiKey: apiKeyEl.value.trim(),
    model: modelEl.value,
  });
  savedEl.classList.remove("hidden");
  setTimeout(() => savedEl.classList.add("hidden"), 1500);
});
