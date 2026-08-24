import { describe, expect, it } from "vitest";
import { unformat } from "./unformat.ts";

describe("unformat", () => {
  it("flattens headings, bullets, markdown, and filler into natural paragraphs", () => {
    const input = `Certainly! Here's a polished overview:

## Why it matters

- Every sentence becomes a **bullet**
- Every thought becomes a heading

Hope this helps!`;

    expect(unformat(input).text).toBe(
      "Why it matters: Every sentence becomes a bullet. Every thought becomes a heading."
    );
  });

  it("joins forced line breaks inside a paragraph", () => {
    expect(unformat("This is one sentence.\nThis is still the same paragraph.").text).toBe(
      "This is one sentence. This is still the same paragraph."
    );
  });

  it("can force all prose into one paragraph", () => {
    const result = unformat("First paragraph.\n\nSecond paragraph.", { singleParagraph: true });
    expect(result.text).toBe("First paragraph. Second paragraph.");
  });

  it("preserves fenced code blocks exactly", () => {
    const code = "```ts\nconst a = 1;\nconst b = 2;\n```";
    const result = unformat(`## Example\n\n${code}\n\nThat is it.`);
    expect(result.text).toContain(code);
    expect(result.text).toContain("Example.");
    expect(result.text).toContain("That is it.");
  });

  it("handles Chinese filler and bullets", () => {
    const input = "当然可以！以下是整理后的内容：\n\n## 核心能力\n\n- 删除标题\n- 合并换行\n\n希望以上内容对你有帮助。";
    expect(unformat(input).text).toBe("核心能力: 删除标题. 合并换行.");
  });
});
