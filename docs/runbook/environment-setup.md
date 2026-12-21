# 環境構築

ローカルで開発サーバーを起動するまでの手順。パッケージマネージャは pnpm を使う。

## リポジトリのクローン

```bash
git clone https://github.com/Kazu-K0032/profile.git
cd profile
```

## 依存関係のインストール

```bash
pnpm install
```

`package.json` の `prepare`（`lefthook install`）が動き、Git のフック（コミット前の `lint-staged`・コミットのメッセージの型検査）が `.git/hooks` に入る。定義は [`lefthook.yml`](../../lefthook.yml)。

## Claude Code を使う場合の前提

`.claude/hooks/` のフックは `bash` と `jq` で動く。どちらかが無いと、フックは次のようになる。

- `jq` が無いとき：破壊的コマンドのガードは、当たったコマンドを承認に回す。編集後の Lint・整形は動かない
- `bash` が無いとき：フックが起動できない。Windows では Git for Windows（Git Bash）を入れる

編集後の Lint・整形は、`pnpm install` で入る `lefthook`（`node_modules/.bin/lefthook`）を使う。定義は [`lefthook.yml`](../../lefthook.yml) の `claude-edit`。

## 環境変数の設定

`env.example` を `.env.local` にコピーし、値を入れる。変数の一覧と説明は `env.example` を見る。

```bash
cp env.example .env.local
```

## サーバーの起動

```bash
pnpm dev
```

ブラウザで `http://localhost:3000` を開いて確認する。
