# Plain GPT

Plain GPT turns over-formatted ChatGPT output into natural paragraphs. It removes decorative headings, bullet markers, forced line breaks, common filler phrases, and inline Markdown while preserving the actual words and fenced code blocks.

![GPT Output to Plain Text](assets/plain-gpt-x-preview.png)

## Run locally

```bash
npm install
npm run dev
```

## Core API

```ts
import { unformat } from "./src/unformat";

const result = unformat(gptOutput, {
  singleParagraph: false,
  removeFiller: true,
  preserveCodeBlocks: true,
});

console.log(result.text);
console.log(result.stats);
```

Everything runs locally in the browser; text is not uploaded anywhere.
