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
 * Qiita API の応答を、サーバーで使い回す秒数（1 時間）
 * アクセスのたびに呼ぶと、Qiita の利用枠（呼べる回数の上限）を使い切り、記事一覧を表示できなくなるため
 */
export const QIITA_REVALIDATE_SECONDS = 60 * 60;
