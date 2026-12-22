/**
 * Qiitaアイコンパス
 */
export const QIITA_ICON_PATH = "/icon/icon_qiita.svg";

/**
 * Qiita API v2 認証ユーザーの記事一覧エンドポイント
 * @see https://qiita.com/api/v2/docs#get-apiv2authenticated_useritems
 */
export const QIITA_API_URL =
  "https://qiita.com/api/v2/authenticated_user/items";

/**
 * Qiita API に 1 回で頼む記事の件数（API が受け付ける最大値）
 * @see https://qiita.com/api/v2/docs#%E3%83%9A%E3%83%BC%E3%82%B8%E3%83%8D%E3%83%BC%E3%82%B7%E3%83%A7%E3%83%B3
 */
export const QIITA_PER_PAGE = 100;

/**
 * Qiita API で指定できる最後のページ
 */
export const QIITA_MAX_PAGE = 100;

/**
 * Qiita API の全ページの取得を打ち切るまでの時間（ミリ秒）
 */
export const QIITA_TIMEOUT_MS = 10_000;

/**
 * ブラウザが /api/qiita の応答を待つ時間（ミリ秒）
 * サーバーがエラーの内容を返せるよう、QIITA_TIMEOUT_MS より長くする
 */
export const QIITA_CLIENT_TIMEOUT_MS = 15_000;

/**
 * Qiita API の応答を、サーバーで使い回す秒数（1 時間）
 * アクセスのたびに呼ぶと、Qiita の利用枠（呼べる回数の上限）を使い切り、記事一覧を表示できなくなるため
 */
export const QIITA_REVALIDATE_SECONDS = 60 * 60;
