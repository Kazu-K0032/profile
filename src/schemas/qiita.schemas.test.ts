import { describe, expect, it } from "vitest";
import {
  qiitaApiArticleListSchema,
  qiitaApiArticleSchema,
  qiitaArticleListSchema,
  qiitaArticleSchema,
  qiitaErrorResponseSchema,
} from "@/schemas/qiita.schemas";

// Qiita API の応答を模した、テスト用の固定データ
const validArticle = {
  id: "abc123",
  created_at: "2025-01-01T00:00:00+09:00",
  url: "https://qiita.com/example/items/abc123",
  title: "テスト用の記事",
  likes_count: 3,
};

/** 固定データから、指定した項目だけを取り除いたコピーを返す */
const omit = (key: keyof typeof validArticle) =>
  Object.fromEntries(
    Object.entries(validArticle).filter(([name]) => name !== key)
  );

describe("qiitaArticleSchema", () => {
  it("正常な記事は成功する", () => {
    expect(qiitaArticleSchema.safeParse(validArticle).success).toBe(true);
  });

  it("likes_count は省略できる", () => {
    expect(qiitaArticleSchema.safeParse(omit("likes_count")).success).toBe(
      true
    );
  });

  it("スキーマに無い項目は取り除いて返す", () => {
    const result = qiitaArticleSchema.safeParse({
      ...validArticle,
      body: "本文",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).not.toHaveProperty("body");
    }
  });

  it("http の URL も成功する", () => {
    const result = qiitaArticleSchema.safeParse({
      ...validArticle,
      url: "http://qiita.com/example/items/abc123",
    });

    expect(result.success).toBe(true);
  });

  it("http(s) 以外の URL は失敗する（javascript: などを通さないため）", () => {
    for (const url of ["javascript:alert(1)", "ftp://example.com/a", "abc"]) {
      expect(
        qiitaArticleSchema.safeParse({ ...validArticle, url }).success
      ).toBe(false);
    }
  });

  it("オフセットの無い created_at は失敗する", () => {
    const result = qiitaArticleSchema.safeParse({
      ...validArticle,
      created_at: "2025-01-01T00:00:00",
    });

    expect(result.success).toBe(false);
  });

  it("日時でない created_at は失敗する", () => {
    const result = qiitaArticleSchema.safeParse({
      ...validArticle,
      created_at: "昨日",
    });

    expect(result.success).toBe(false);
  });

  it("必須の項目（id・title）が無ければ失敗する", () => {
    expect(qiitaArticleSchema.safeParse(omit("id")).success).toBe(false);
    expect(qiitaArticleSchema.safeParse(omit("title")).success).toBe(false);
  });

  it("likes_count が数値でなければ失敗する", () => {
    const result = qiitaArticleSchema.safeParse({
      ...validArticle,
      likes_count: "3",
    });

    expect(result.success).toBe(false);
  });
});

describe("qiitaArticleListSchema", () => {
  it("記事の配列は成功する。空の配列も成功する", () => {
    expect(qiitaArticleListSchema.safeParse([validArticle]).success).toBe(true);
    expect(qiitaArticleListSchema.safeParse([]).success).toBe(true);
  });

  it("配列でない入力は失敗する", () => {
    expect(qiitaArticleListSchema.safeParse(validArticle).success).toBe(false);
    expect(qiitaArticleListSchema.safeParse(null).success).toBe(false);
  });

  it("1 件でも不正な記事が混ざれば失敗する", () => {
    const result = qiitaArticleListSchema.safeParse([
      validArticle,
      { ...validArticle, url: "javascript:alert(1)" },
    ]);

    expect(result.success).toBe(false);
  });
});

describe("qiitaApiArticleSchema", () => {
  const apiArticle = { ...validArticle, private: false };

  it("private が boolean の記事は成功する", () => {
    expect(qiitaApiArticleSchema.safeParse(apiArticle).success).toBe(true);
    expect(
      qiitaApiArticleSchema.safeParse({ ...apiArticle, private: true }).success
    ).toBe(true);
  });

  it("private が無い記事は失敗する（非公開の記事を出さないため）", () => {
    expect(qiitaApiArticleSchema.safeParse(validArticle).success).toBe(false);
  });

  it("private が boolean でなければ失敗する", () => {
    expect(
      qiitaApiArticleSchema.safeParse({ ...apiArticle, private: "false" })
        .success
    ).toBe(false);
  });

  it("配列では、1 件でも private が無ければ失敗する", () => {
    expect(
      qiitaApiArticleListSchema.safeParse([apiArticle, validArticle]).success
    ).toBe(false);
  });
});

describe("qiitaErrorResponseSchema", () => {
  it("error が文字列の応答は成功する", () => {
    const body = { error: "記事の取得に失敗しました" };

    expect(qiitaErrorResponseSchema.safeParse(body)).toEqual({
      success: true,
      data: body,
    });
  });

  it("error が空なら失敗する（画面に何も書かれていないエラーを出さないため）", () => {
    expect(qiitaErrorResponseSchema.safeParse({ error: "" }).success).toBe(
      false
    );
  });

  it("error が無い・文字列でない応答は失敗する", () => {
    for (const body of [
      {},
      { message: "Not Found" },
      { error: null },
      { error: { code: "timeout" } },
      "Bad Gateway",
      null,
    ]) {
      expect(qiitaErrorResponseSchema.safeParse(body).success).toBe(false);
    }
  });
});
