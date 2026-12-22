import { unstable_cache } from "next/cache";
import { NextResponse } from "next/server";
import {
  QIITA_API_URL,
  QIITA_MAX_PAGE,
  QIITA_PER_PAGE,
  QIITA_REVALIDATE_SECONDS,
  QIITA_TIMEOUT_MS,
} from "@/constants/qiita.constants";
import { qiitaApiArticleListSchema } from "@/schemas/qiita.schemas";
import { validateEnvironment } from "@/utils/env.utils";

const REQUEST_FAILED_MESSAGE = "Qiita APIの呼び出しに失敗しました";
const INVALID_RESPONSE_MESSAGE = "Qiita APIからの応答が不正です";

/**
 * Qiita 側の失敗。想定外の失敗（500）と分けて 502 を返すために使う
 */
class QiitaUpstreamError extends Error {
  readonly responseMessage: string;

  constructor(
    message: string,
    responseMessage: string,
    options?: ErrorOptions
  ) {
    super(message, options);
    this.name = "QiitaUpstreamError";
    this.responseMessage = responseMessage;
  }
}

/**
 * Qiita API から記事を 1 ページ取得して検証する
 * @param {number} page - 取得するページ（1 始まり）
 * @param {string} token - 認証トークン
 * @param {AbortSignal} signal - 全ページの取得にかける時間の上限
 * @returns 検証を通った記事の配列
 * @throws {QiitaUpstreamError} Qiita に接続できないか、Qiita が失敗を返したか、応答が不正な場合
 */
const fetchArticlePage = async (
  page: number,
  token: string,
  signal: AbortSignal
) => {
  let res: Response;
  try {
    res = await fetch(
      `${QIITA_API_URL}?page=${page}&per_page=${QIITA_PER_PAGE}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        // 検証する前の応答は保存しない。検証を通った一覧だけを、下の unstable_cache で使い回す
        cache: "no-store",
        signal,
      }
    );
  } catch (error: unknown) {
    // 接続の失敗と時間切れ。このサイトの不具合（500）ではなく、Qiita から取得できなかったものとして扱うため
    throw new QiitaUpstreamError(
      "Qiita API could not be reached",
      REQUEST_FAILED_MESSAGE,
      { cause: error }
    );
  }

  if (!res.ok) {
    throw new QiitaUpstreamError(
      `Qiita API HTTP error: status=${res.status}`,
      REQUEST_FAILED_MESSAGE
    );
  }

  let raw: unknown;
  try {
    raw = await res.json();
  } catch (error: unknown) {
    // 本文の受信中にも、時間切れや切断が起きる。形式の誤りと分けないと、原因を取り違えるため
    const isInvalidJson = error instanceof SyntaxError;
    throw new QiitaUpstreamError(
      isInvalidJson
        ? "Qiita API returned a non-JSON body"
        : "Qiita API body could not be received",
      isInvalidJson ? INVALID_RESPONSE_MESSAGE : REQUEST_FAILED_MESSAGE,
      { cause: error }
    );
  }
  const parsed = qiitaApiArticleListSchema.safeParse(raw);

  if (!parsed.success) {
    throw new QiitaUpstreamError(
      `Qiita API schema validation error: ${JSON.stringify(parsed.error.issues)}`,
      INVALID_RESPONSE_MESSAGE
    );
  }

  return parsed.data;
};

/**
 * 全ての記事を取得し、公開済みの記事だけを返す
 * @returns 公開済みの記事の配列
 * @throws {QiitaUpstreamError} Qiita に接続できないか、Qiita が失敗を返したか、応答が不正な場合
 */
const fetchPublishedArticles = async () => {
  // 環境変数の検証と取得
  const { QIITA_TOKEN } = validateEnvironment();
  const signal = AbortSignal.timeout(QIITA_TIMEOUT_MS);
  const articles = [];

  // Qiita は 1 回に返す件数が限られるため、件数が上限に満たないページが来るまで取得する
  for (let page = 1; page <= QIITA_MAX_PAGE; page++) {
    const items = await fetchArticlePage(page, QIITA_TOKEN, signal);
    articles.push(...items);
    if (items.length < QIITA_PER_PAGE) break;
  }

  // 公開済みの記事だけを返す。private が true の記事（限定共有など）は一覧に出さない。
  // private はブラウザに不要なため、返す記事から取り除く
  return articles
    .filter((item) => !item.private)
    .map(({ private: _private, ...item }) => ({ ...item, site: "Qiita" }));
};

// 目的: アクセスのたびに Qiita を呼ばない（利用枠を使い切らないため）
// 理由: fetch のキャッシュは検証の前の 200 の応答を保存し、取り直しの失敗もログに残さない。
//       use cache は cacheComponents の有効化が要り、アプリ全体の描画が変わるため使わない
// 対応: 関数の結果を保存する。例外を投げた結果は保存されない。
//       期限切れの後の取り直しに失敗すると、Next.js がログに残して前の一覧を返す
// 注意: 引数にトークンを渡さない。引数はキャッシュのキーになり、取り直しの失敗のログにキーが出るため
const getPublishedArticles = unstable_cache(
  fetchPublishedArticles,
  ["qiita-published-articles"],
  { revalidate: QIITA_REVALIDATE_SECONDS }
);

export async function GET() {
  try {
    return NextResponse.json(await getPublishedArticles());
  } catch (error: unknown) {
    console.error("Qiita API Error:", error);

    if (error instanceof QiitaUpstreamError) {
      return NextResponse.json(
        { error: error.responseMessage },
        { status: 502 }
      );
    }

    return NextResponse.json(
      { error: REQUEST_FAILED_MESSAGE },
      { status: 500 }
    );
  }
}
