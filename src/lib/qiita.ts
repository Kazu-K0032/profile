import { STORAGE_KEY } from "@/constants/globals.constants";
import { QIITA_CLIENT_TIMEOUT_MS } from "@/constants/qiita.constants";
import {
  qiitaArticleListSchema,
  qiitaErrorResponseSchema,
  type QiitaArticle,
} from "@/schemas/qiita.schemas";

const QIITA_ENDPOINT = "/api/qiita";
const FETCH_FAILED_MESSAGE = "記事の取得に失敗しました";

/**
 * Qiita APIから記事を取得する
 * @returns {Promise<QiitaArticle[]>} 投稿日の古い順に並べたQiita記事の配列。画面の並び順は、表示の前に useNotes が並べ直す
 * @throws {Error} API呼び出しに失敗した場合
 */
export const fetchQiitaArticles = async () => {
  let res: Response;
  let data: unknown;
  try {
    res = await fetch(QIITA_ENDPOINT, {
      signal: AbortSignal.timeout(QIITA_CLIENT_TIMEOUT_MS),
    });
    data = await res.json();
  } catch (error) {
    // 通信の失敗・時間切れ・JSON でない応答。画面に英語の内部の文言を出さないため、置き換える
    throw new Error(FETCH_FAILED_MESSAGE, { cause: error });
  }

  if (!res.ok) {
    // 途中の中継サーバーなどが、別の形のエラーを返すこともある。文言が無ければ、既定の文言を出す
    const errorResponse = qiitaErrorResponseSchema.safeParse(data);
    throw new Error(
      errorResponse.success ? errorResponse.data.error : FETCH_FAILED_MESSAGE
    );
  }

  // 内部APIだが中間者改竄や不整合への防御として外部入力扱いでZod検証する
  const validation = qiitaArticleListSchema.safeParse(data);
  if (!validation.success) {
    throw new Error("データの形式が不正です");
  }

  // 元の data ではなく検証の結果を使う。スキーマに無い項目は、検証を通っていないため
  return validation.data.sort(
    (a, b) =>
      new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  );
};

/**
 * セッションストレージからキャッシュされた記事を取得する
 * sessionStorageは外部入力扱い（DevTools・拡張機能等で書き換え可能）のため、
 * 取り出した値はZodスキーマで形状検証する
 * @returns {QiitaArticle[] | null} キャッシュされた記事の配列、キャッシュが無効または存在しない場合はnull
 */
export const getCachedArticles = (): QiitaArticle[] | null => {
  try {
    // サイトのデータの保存を止めているブラウザは、読むだけでも例外を投げる
    const cachedData = sessionStorage.getItem(STORAGE_KEY);
    if (!cachedData) return null;

    const parsed = JSON.parse(cachedData);

    if (typeof parsed?.timestamp !== "number") return null;

    // 1時間
    const oneHour = 3600000;
    // 1時間以内の場合はキャッシュされた記事を返す
    if (Date.now() - parsed.timestamp >= oneHour) return null;

    const validation = qiitaArticleListSchema.safeParse(parsed.articles);
    if (!validation.success) return null;

    return validation.data;
  } catch {
    return null;
  }
};

/**
 * 記事をセッションストレージにキャッシュする
 * @param {QiitaArticle[]} articles - キャッシュする記事の配列
 * @returns {void}
 */
export const cacheArticles = (articles: QiitaArticle[]) => {
  try {
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        articles,
        timestamp: Date.now(),
      })
    );
  } catch (error) {
    // 保存できなくても、取得した記事は表示する
    console.warn("記事を保存できませんでした:", error);
  }
};
