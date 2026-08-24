import "./styles.css";
import { unformat } from "./unformat.ts";

const input = document.querySelector<HTMLTextAreaElement>("#input")!;
const output = document.querySelector<HTMLDivElement>("#output")!;
const unformatButton = document.querySelector<HTMLButtonElement>("#unformat-button")!;
const copyButton = document.querySelector<HTMLButtonElement>("#copy-button")!;
const exampleButton = document.querySelector<HTMLButtonElement>("#example-button")!;
const singleParagraph = document.querySelector<HTMLInputElement>("#single-paragraph")!;
const resultMeta = document.querySelector<HTMLDivElement>("#result-meta")!;
const lineCount = document.querySelector<HTMLSpanElement>("#line-count")!;
const formatCount = document.querySelector<HTMLSpanElement>("#format-count")!;

let latestOutput = "";

const example = `Certainly! Here's a polished overview:

## Why Plain GPT?

ChatGPT has a formatting habit:

- Every sentence becomes a bullet
- Every thought becomes a heading
- Every answer becomes a Notion page

## What it does

It removes **unnecessary formatting** while preserving your actual meaning.

I hope this helps!`;

function render(): void {
  const result = unformat(input.value, { singleParagraph: singleParagraph.checked });
  latestOutput = result.text;

  if (!result.text) {
    output.innerHTML = '<p class="empty-state">Paste some formatted text first.</p>';
    copyButton.disabled = true;
    resultMeta.hidden = true;
    return;
  }

  output.textContent = result.text;
  copyButton.disabled = false;
  resultMeta.hidden = false;
  lineCount.textContent = `${result.stats.lineBreaksRemoved} line break${result.stats.lineBreaksRemoved === 1 ? "" : "s"} removed`;
  const totalFormatting = result.stats.formatMarksRemoved + result.stats.fillerPhrasesRemoved;
  formatCount.textContent = `${totalFormatting} format mark${totalFormatting === 1 ? "" : "s"} removed`;
  output.classList.remove("flash");
  requestAnimationFrame(() => output.classList.add("flash"));
}

unformatButton.addEventListener("click", render);
singleParagraph.addEventListener("change", () => {
  if (input.value.trim()) render();
});
exampleButton.addEventListener("click", () => {
  input.value = example;
  input.focus();
  render();
});
copyButton.addEventListener("click", async () => {
  await navigator.clipboard.writeText(latestOutput);
  copyButton.textContent = "Copied";
  window.setTimeout(() => { copyButton.textContent = "Copy"; }, 1400);
});

input.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key === "Enter") render();
});
