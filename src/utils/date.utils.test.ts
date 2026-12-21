import { describe, expect, it } from "vitest";
import { formatDate } from "@/utils/date.utils";

describe("formatDate", () => {
  it("JST のオフセット付きの日時を yyyy/MM/dd にする", () => {
    expect(formatDate("2025-01-01T00:00:00+09:00")).toBe("2025/01/01");
  });

  it("UTC の日時は、JST に直してから日付にする（日付をまたぐ場合）", () => {
    // UTC の 12/31 15:00 は、JST では翌日の 00:00 になる
    expect(formatDate("2024-12-31T15:00:00Z")).toBe("2025/01/01");
  });

  it("JST 以外のオフセットも、JST に直してから日付にする", () => {
    // 米国東部（-05:00）の 12/31 10:00 は、JST では 01/01 00:00
    expect(formatDate("2024-12-31T10:00:00-05:00")).toBe("2025/01/01");
  });

  it("月・日が 1 桁のときは 0 で埋める", () => {
    expect(formatDate("2025-03-05T12:00:00+09:00")).toBe("2025/03/05");
  });

  it("日付として読めない文字列は「無効な日付」を返す", () => {
    expect(formatDate("not-a-date")).toBe("無効な日付");
    expect(formatDate("")).toBe("無効な日付");
  });
});
