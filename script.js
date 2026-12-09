const inputText = document.getElementById("input-text");
const inputCount = document.getElementById("input-count");
const lengthSelect = document.getElementById("length");
const summarizeBtn = document.getElementById("summarize-btn");
const clearBtn = document.getElementById("clear-btn");
const copyBtn = document.getElementById("copy-btn");
const output = document.getElementById("output");
const loader = document.getElementById("loader");
const errorBox = document.getElementById("error");
const stats = document.getElementById("stats");
const origWords = document.getElementById("orig-words");
const sumWords = document.getElementById("sum-words");
const reduction = document.getElementById("reduction");

const PLACEHOLDER = "Your summary will appear here.";

function countWords(text) {
  const t = text.trim();
  return t ? t.split(/\s+/).length : 0;
}

function showError(message) {
  errorBox.textContent = message;
  errorBox.hidden = false;
}

function clearError() {
  errorBox.hidden = true;
}

// Live word count for the input
inputText.addEventListener("input", () => {
  inputCount.textContent = `${countWords(inputText.value)} words`;
});

// Summarize
summarizeBtn.addEventListener("click", async () => {
  clearError();
  const text = inputText.value;

  if (!text.trim()) {
    showError("Please enter some text first.");
    return;
  }
  if (countWords(text) < 30) {
    showError("Text is too short. Please enter at least 30 words.");
    return;
  }

  summarizeBtn.disabled = true;
  loader.hidden = false;
  output.textContent = "";

  try {
    const res = await fetch("/summarize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, length: lengthSelect.value })
    });
    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || "Something went wrong.");
    }

    output.textContent = data.summary;
    output.classList.add("filled");
    copyBtn.disabled = false;

    const o = countWords(text);
    const s = countWords(data.summary);
    origWords.textContent = o;
    sumWords.textContent = s;
    reduction.textContent = o ? Math.round(((o - s) / o) * 100) + "%" : "0%";
    stats.hidden = false;
  } catch (err) {
    output.textContent = PLACEHOLDER;
    output.classList.remove("filled");
    showError(err.message === "Failed to fetch"
      ? "Cannot reach the server. Make sure it is running (node server.js)."
      : err.message);
  } finally {
    loader.hidden = true;
    summarizeBtn.disabled = false;
  }
});

// Copy
copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(output.textContent);
    const old = copyBtn.textContent;
    copyBtn.textContent = "Copied!";
    setTimeout(() => (copyBtn.textContent = old), 1500);
  } catch {
    showError("Could not copy. Please select the text and copy manually.");
  }
});

// Clear
clearBtn.addEventListener("click", () => {
  inputText.value = "";
  inputCount.textContent = "0 words";
  output.textContent = PLACEHOLDER;
  output.classList.remove("filled");
  stats.hidden = true;
  copyBtn.disabled = true;
  clearError();
});
