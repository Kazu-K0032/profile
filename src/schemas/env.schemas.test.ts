import { describe, expect, it } from "vitest";
import { environmentVariablesSchema } from "@/schemas/env.schemas";

describe("environmentVariablesSchema", () => {
  it("QIITA_TOKEN が非空の文字列なら成功する", () => {
    const result = environmentVariablesSchema.safeParse({
      QIITA_TOKEN: "dummy-qiita-token",
    });

    expect(result.success).toBe(true);
  });

  it("QIITA_TOKEN が空文字なら失敗する", () => {
    const result = environmentVariablesSchema.safeParse({ QIITA_TOKEN: "" });

    expect(result.success).toBe(false);
  });

  it("QIITA_TOKEN が無ければ失敗し、問題の場所を QIITA_TOKEN と示す", () => {
    const result = environmentVariablesSchema.safeParse({});

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.map((issue) => issue.path.join("."))).toEqual([
        "QIITA_TOKEN",
      ]);
    }
  });

  it("QIITA_TOKEN が文字列でなければ失敗する", () => {
    const result = environmentVariablesSchema.safeParse({ QIITA_TOKEN: 123 });

    expect(result.success).toBe(false);
  });
});
