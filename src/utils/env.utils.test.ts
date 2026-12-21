import { describe, expect, it, vi } from "vitest";
import { validateEnvironment } from "@/utils/env.utils";

// 本物のトークンは使わない。値は検証を通すためだけのダミー
const DUMMY_TOKEN = "dummy-qiita-token";

describe("validateEnvironment", () => {
  it("QIITA_TOKEN があれば、検証済みの値を返す", () => {
    vi.stubEnv("QIITA_TOKEN", DUMMY_TOKEN);

    expect(validateEnvironment().QIITA_TOKEN).toBe(DUMMY_TOKEN);
  });

  it("QIITA_TOKEN が未設定なら、変数名だけを含む Error を投げる", () => {
    vi.stubEnv("QIITA_TOKEN", undefined);

    expect(() => validateEnvironment()).toThrow(
      "Required environment variables are missing or invalid: QIITA_TOKEN"
    );
  });

  it("QIITA_TOKEN が空文字でも、Error を投げる", () => {
    vi.stubEnv("QIITA_TOKEN", "");

    expect(() => validateEnvironment()).toThrow(
      "Required environment variables are missing or invalid: QIITA_TOKEN"
    );
  });

  it("Error の文言に、ZodError の詳細（期待する型など）を含めない", () => {
    vi.stubEnv("QIITA_TOKEN", undefined);

    // 内部の ZodError をそのまま投げると、期待する型などがレスポンスへ漏れるため、
    // 固定の文言に詰め替えた Error になっていることを確かめる
    const error = (() => {
      try {
        validateEnvironment();
      } catch (e) {
        return e;
      }
    })();

    expect(error).toBeInstanceOf(Error);
    expect((error as Error).name).toBe("Error");
    expect((error as Error).message).not.toMatch(/expected|invalid_type/i);
  });
});
