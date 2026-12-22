import * as z from "zod";

/**
 * Qiita APIのレスポンス
 * 記事1つのスキーマ
 * @see https://qiita.com/api/v2/docs#%E6%8A%95%E7%A8%BF
 */
export const qiitaArticleSchema = z
  .object({
    id: z.string().describe("Qiita記事のID"),
    created_at: z.iso
      .datetime({ offset: true })
      .describe("ISO 8601形式の作成日時"),
    url: z
      .url({ protocol: /^https?$/ })
      .describe("Qiita記事のURL（http(s)のみ）"),
    title: z.string().describe("Qiita記事のタイトル"),
    likes_count: z.number().optional().describe("いいね数"),
  })
  .describe("Qiita記事");

export const qiitaArticleListSchema = z
  .array(qiitaArticleSchema)
  .describe("Qiita記事の配列");

/**
 * Qiita API から受け取る記事1つのスキーマ（サーバー専用）
 * 公開済みの記事だけを返すために、非公開かどうかを表す private を必須にする。
 * private が無い応答は公開済みと見なさず、検証で弾く（非公開の記事を出さないため）。
 * ブラウザへ返す記事には private を含めないため、ブラウザ側の検証は qiitaArticleSchema を使う。
 * @see https://qiita.com/api/v2/docs
 */
export const qiitaApiArticleSchema = qiitaArticleSchema
  .extend({
    private: z
      .boolean()
      .describe("非公開かどうか。true は公開済みでない記事（限定共有など）"),
  })
  .describe("Qiita API が返す記事");

export const qiitaApiArticleListSchema = z
  .array(qiitaApiArticleSchema)
  .describe("Qiita API が返す記事の配列");

/**
 * /api/qiita が失敗したときの応答のスキーマ
 * error は画面にそのまま出すため、文字列であることを確かめる
 */
export const qiitaErrorResponseSchema = z
  .object({
    error: z.string().min(1).describe("画面に出すエラーの文言"),
  })
  .describe("/api/qiita のエラーの応答");

export type QiitaArticle = z.infer<typeof qiitaArticleSchema>;
