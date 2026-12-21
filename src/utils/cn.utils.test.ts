import { describe, expect, it } from "vitest";
import { cn } from "@/utils/cn.utils";

describe("cn", () => {
  it("複数のクラス名を空白でつなぐ", () => {
    expect(cn("flex", "items-center")).toBe("flex items-center");
  });

  it("偽の値（false・null・undefined・空文字）を取り除く", () => {
    expect(cn("flex", false, null, undefined, "", "gap-2")).toBe("flex gap-2");
  });

  it("条件付きのクラス（オブジェクト・配列）を展開する", () => {
    expect(cn({ hidden: true, block: false }, ["p-2", "m-2"])).toBe(
      "hidden p-2 m-2"
    );
  });

  it("Tailwind で競合するクラスは、後ろのものを残す", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
    expect(cn("text-red-500", "text-blue-500")).toBe("text-blue-500");
  });

  it("引数が無いときは空文字を返す", () => {
    expect(cn()).toBe("");
  });
});
