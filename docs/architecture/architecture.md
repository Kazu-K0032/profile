# アーキテクチャ概要

Next.js のアプリを Vercel で配信し、Qiita の記事だけをサーバー側の API ルート経由で取得する構成。データベースは持たず、外部との接続は Qiita API と Vercel が中心になる。

## 構成図

```mermaid
flowchart LR
  browser["ブラウザ"]
  github["GitHub<br/>（main・PR）"]
  qiita["Qiita API v2"]
  slides["Google スライド<br/>（制作物の資料）"]

  subgraph vercel["Vercel"]
    pages["Next.js アプリ<br/>ページ（/）"]
    api["API ルート<br/>/api/qiita"]
  end

  browser -->|ページの取得| pages
  browser -->|記事の取得| api
  api -->|"認証トークン（QIITA_TOKEN）付きで取得"| qiita
  browser -->|"iframe で表示"| slides
  github -->|"main へのマージ・PR で配信"| vercel
```

採用した理由は、ADR（`docs/adr/`）に書き、ここには書かない。

## 外部との接続

| 接続先                                                              | 接続する側                               | 用途                                                                                                                  |
| ------------------------------------------------------------------- | ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Qiita API v2（`https://qiita.com/api/v2/authenticated_user/items`） | サーバー（`src/app/api/qiita/route.ts`） | 自分の記事の一覧を取る。認証トークン `QIITA_TOKEN` をサーバーだけが持つ                                               |
| Vercel                                                              | GitHub                                   | `main` へのマージで本番へ、PR でプレビューへ配信する                                                                  |
| Google スライド（iframe）                                           | ブラウザ                                 | 制作物のモーダルで、`embedUrl` を指定した資料を表示する。経緯は [ADR](../adr/2026-10-11-production-material-embed.md) |

- Google Fonts の Inter は、`next/font/google` でビルド時に取得し、同じドメインから配信する。ブラウザは Google へ接続しない（[Next.js の Fonts](https://nextjs.org/docs/app/getting-started/fonts)）
- 制作物・プロフィールのリンク（GitHub・Qiita・デモのサイトなど）は、利用者が開くリンクで、アプリが接続するものではない

## 構成要素

| レイヤー           | サービス                                                                                                                                                                                                                                                                                         |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ホスティング・配信 | Vercel（公開先は <https://kuji-server.com/>）                                                                                                                                                                                                                                                    |
| アプリケーション   | Next.js（App Router）・React・TypeScript・Tailwind CSS v4                                                                                                                                                                                                                                        |
| 外部 API           | Qiita API v2（記事の一覧）                                                                                                                                                                                                                                                                       |
| 入力の検証         | zod（Qiita API の応答・環境変数・ブラウザのキャッシュ）。スキーマは `src/schemas/`                                                                                                                                                                                                               |
| データベース       | なし                                                                                                                                                                                                                                                                                             |
| 秘匿情報           | 環境変数 `QIITA_TOKEN`。ローカルは `.env.local` から読み、検証は `src/schemas/env.schemas.ts`                                                                                                                                                                                                    |
| CI/CD              | GitHub Actions（Lint・型検査・単体・結合テスト・ビルド・依存の監査・シークレットスキャン・スペルチェック・ワークフローの検査・ラベル同期・PR のタイトルからのラベル付け）。ラベル付けを除く検査は、ドラフトの PR では動かさず、解除したときと、その後のコミットで動かす。依存の更新は Dependabot |

## 環境ごとの違い

検証（STG）の環境は置いていない。PR ごとの Vercel プレビューで、変更の動作を確かめる。

| 項目           | 本番                       | PR のプレビュー         |
| -------------- | -------------------------- | ----------------------- |
| 配信のきっかけ | `main` へのマージ          | PR の作成・更新         |
| 公開先         | <https://kuji-server.com/> | PR ごとの Vercel の URL |

## リクエストの経路

| パス           | 処理                                     | 用途                                                                  |
| -------------- | ---------------------------------------- | --------------------------------------------------------------------- |
| `/`            | Next.js のページ（リクエストごとに生成） | プロフィール・制作物・記事の表示                                      |
| `/api/qiita`   | API ルート。Qiita API へ中継する         | 記事の一覧を返す。取得に失敗したときは 502、想定外の失敗は 500 を返す |
| 存在しないパス | Next.js の 404 ページ（静的）            | 404 ページの表示                                                      |

- ブラウザは、取得した記事を `sessionStorage` に 1 時間キャッシュする。再読み込みのたびに `/api/qiita` を呼ばないため
- `svg`・`png`・`ico` の静的ファイルは、`Cache-Control: public, max-age=31536000, immutable`（1 年）で配信する。設定は `next.config.ts`

## デプロイの経路

- `main` へのマージで、Vercel が本番へ配信する
- PR を作ると、Vercel がプレビューを作る
- インフラのコード化（Terraform など）はしていない。配信の設定は Vercel 側にある
