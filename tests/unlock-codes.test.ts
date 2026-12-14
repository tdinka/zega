import { describe, expect, it } from "vitest";
import { cleanCode, newCode } from "@/lib/server";

describe("unlock codes", () => {
  it("look like ZEGA-XXXX-XXXX with no easily confused letters", () => {
    for (let i = 0; i < 500; i++) {
      const c = newCode();
      expect(c).toMatch(/^ZEGA-[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$/);
      expect(c).not.toMatch(/[01OIL]/);
    }
  });

  it("are effectively never repeated", () => {
    const seen = new Set(Array.from({ length: 5000 }, newCode));
    expect(seen.size).toBe(5000);
  });

  it("accept what buyers actually type", () => {
    expect(cleanCode("zega-ab23-cd45")).toBe("ZEGA-AB23-CD45");
    expect(cleanCode("  ZEGA AB23 CD45 ")).toBe("ZEGA-AB23-CD45");
    expect(cleanCode("ab23cd45")).toBe("ZEGA-AB23-CD45");
  });

  it("reject codes of the wrong length", () => {
    expect(cleanCode("")).toBe("");
    expect(cleanCode("ZEGA-AB23-CD4")).toBe("");
    expect(cleanCode("ZEGA-AB23-CD456")).toBe("");
  });
});
