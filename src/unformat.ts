export interface UnformatOptions {
  singleParagraph?: boolean;
  removeFiller?: boolean;
  preserveCodeBlocks?: boolean;
}

export interface UnformatStats {
  lineBreaksRemoved: number;
  formatMarksRemoved: number;
  fillerPhrasesRemoved: number;
}

export interface UnformatResult {
  text: string;
  stats: UnformatStats;
}

const DEFAULTS: Required<UnformatOptions> = {
  singleParagraph: false,
  removeFiller: true,
  preserveCodeBlocks: true,
};

const OPENING_FILLER = [
  /^(?:certainly|absolutely|of course|sure)[!,.:;\s-]*/i,
  /^(?:great|good|excellent|interesting) question[!,.:;\s-]*/i,
  /^(?:i(?:'d| would) be happy to help)[!,.:;\s-]*/i,
  /^(?:here(?:'s| is) (?:a|the|an) [^.!?]{0,70}(?:[.!?:]|$))\s*/i,
  /^(?:let(?:'s| us) (?:dive|jump|get) (?:in|into it|started))[!,.:;\s-]*/i,
  /^(?:当然(?:可以)?|没问题|好的)[！!，,。：:\s-]*/,
  /^(?:下面|以下)(?:是|为)[^。！？!?]{0,40}[：:]\s*/,
];

const CLOSING_FILLER = [
  /\s*(?:i hope (?:this|that) helps|hope this helps)[!.\s]*$/i,
  /\s*(?:let me know if you (?:have|need|want)[^.!?]*[.!?]?)\s*$/i,
  /\s*(?:feel free to (?:ask|reach out)[^.!?]*[.!?]?)\s*$/i,
  /\s*(?:希望(?:以上|这些)?(?:内容)?对你有帮助)[！!。\s]*$/,
  /\s*(?:如果你(?:还有|有)任何问题[^。！？]*[。！？]?)\s*$/,
];

const CODE_TOKEN = /\uE000CODE_(\d+)\uE001/g;

function extractCodeBlocks(text: string): { text: string; blocks: string[] } {
  const blocks: string[] = [];
  const replaced = text.replace(/```[\s\S]*?```/g, (block) => {
    const token = `\uE000CODE_${blocks.length}\uE001`;
    blocks.push(block.trim());
    return `\n\n${token}\n\n`;
  });
  return { text: replaced, blocks };
}

function restoreCodeBlocks(text: string, blocks: string[]): string {
  return text.replace(CODE_TOKEN, (_, index: string) => blocks[Number(index)] ?? "");
}

function removeFiller(text: string): { text: string; removed: number } {
  let result = text.trim();
  let removed = 0;

  for (const pattern of OPENING_FILLER) {
    const next = result.replace(pattern, "");
    if (next !== result) removed += 1;
    result = next.trimStart();
  }
  for (const pattern of CLOSING_FILLER) {
    const next = result.replace(pattern, "");
    if (next !== result) removed += 1;
    result = next.trimEnd();
  }

  return { text: result, removed };
}

function cleanInlineMarkdown(line: string): { text: string; marks: number } {
  let marks = 0;
  let result = line;

  const replaceAndCount = (pattern: RegExp, replacement: string | ((...args: string[]) => string)) => {
    result = result.replace(pattern, (...args) => {
      marks += 1;
      return typeof replacement === "string" ? replacement : replacement(...(args as string[]));
    });
  };

  replaceAndCount(/!\[([^\]]*)\]\(([^)]+)\)/g, (_match, alt) => alt);
  replaceAndCount(/\[([^\]]+)\]\(([^)]+)\)/g, (_match, label) => label);
  replaceAndCount(/(\*\*|__)(.*?)\1/g, (_match, _marker, content) => content);
  replaceAndCount(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, (_match, content) => content);
  replaceAndCount(/(?<!_)_([^_\n]+)_(?!_)/g, (_match, content) => content);
  replaceAndCount(/~~(.*?)~~/g, (_match, content) => content);
  replaceAndCount(/`([^`]+)`/g, (_match, content) => content);

  return { text: result, marks };
}

function ensureSentenceEnding(text: string): string {
  if (!text || /[.!?。！？:：;；”’\])}]$/.test(text)) return text;
  return `${text}.`;
}

function flattenFormatting(text: string): { text: string; marks: number } {
  const lines = text.split("\n");
  const paragraphs: string[] = [];
  let current: string[] = [];
  let marks = 0;
  let pendingHeading = "";

  const flush = () => {
    if (!current.length && !pendingHeading) return;
    const body = current.join(" ").replace(/\s+/g, " ").trim();
    const paragraph = pendingHeading
      ? body ? `${pendingHeading.replace(/[.:：]$/, "")}: ${body}` : ensureSentenceEnding(pendingHeading)
      : body;
    if (paragraph) paragraphs.push(paragraph);
    current = [];
    pendingHeading = "";
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();

    if (!trimmed) {
      // Markdown normally inserts a blank line between a heading and its body.
      // Keep that pair together so the heading can become a natural lead-in.
      if (pendingHeading && current.length === 0) continue;
      flush();
      continue;
    }
    if (/^(?:-{3,}|_{3,}|\*{3,})$/.test(trimmed)) {
      marks += 1;
      flush();
      continue;
    }
    if (/^\uE000CODE_\d+\uE001$/.test(trimmed)) {
      flush();
      paragraphs.push(trimmed);
      continue;
    }

    const heading = trimmed.match(/^#{1,6}\s+(.+)$/);
    if (heading) {
      flush();
      pendingHeading = cleanInlineMarkdown(heading[1]).text.trim();
      marks += 1;
      continue;
    }

    const bullet = trimmed.match(/^(?:[-+*•‣◦]|\d+[.)])\s+(.+)$/);
    const quote = trimmed.match(/^>\s?(.*)$/);
    let content = bullet?.[1] ?? quote?.[1] ?? trimmed;
    if (bullet || quote) marks += 1;

    const checkbox = content.match(/^\[[ xX]\]\s*(.*)$/);
    if (checkbox) {
      content = checkbox[1];
      marks += 1;
    }

    const inline = cleanInlineMarkdown(content);
    marks += inline.marks;
    content = inline.text.trim();

    if (bullet) content = ensureSentenceEnding(content);
    if (content) current.push(content);
  }

  flush();
  return { text: paragraphs.join("\n\n"), marks };
}

export function unformat(input: string, options: UnformatOptions = {}): UnformatResult {
  const config = { ...DEFAULTS, ...options };
  const normalized = input.replace(/\r\n?/g, "\n").trim();

  if (!normalized) {
    return { text: "", stats: { lineBreaksRemoved: 0, formatMarksRemoved: 0, fillerPhrasesRemoved: 0 } };
  }

  const originalBreaks = (normalized.match(/\n/g) ?? []).length;
  const extracted = config.preserveCodeBlocks ? extractCodeBlocks(normalized) : { text: normalized, blocks: [] };
  const filler = config.removeFiller ? removeFiller(extracted.text) : { text: extracted.text, removed: 0 };
  const flattened = flattenFormatting(filler.text);
  let output = flattened.text;

  if (config.singleParagraph) {
    output = output.replace(/\n{2,}/g, " ");
  }
  if (config.preserveCodeBlocks) {
    output = restoreCodeBlocks(output, extracted.blocks);
  }
  output = output.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();

  const outputBreaks = (output.match(/\n/g) ?? []).length;
  return {
    text: output,
    stats: {
      lineBreaksRemoved: Math.max(0, originalBreaks - outputBreaks),
      formatMarksRemoved: flattened.marks,
      fillerPhrasesRemoved: filler.removed,
    },
  };
}
