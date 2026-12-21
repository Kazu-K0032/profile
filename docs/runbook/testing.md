# テストの実行

単体テストと結合テストを、ローカルで動かす手順と、書くときの決まり。何をどこまでテストで確かめるかは [テスト戦略](../strategies/test-strategy.md) に書く。ここは、動かし方だけを書く。

## 実行する

```bash
pnpm test
```

`package.json` の `test`（`vitest run`）が動き、全てのテストを 1 回だけ実行して終わる。ツールは [Vitest](https://vitest.dev/) で、版は `package.json` を正とする。選んだ理由は [ADR](../adr/2026-12-21-test-tool.md) に書く。

編集のたびに自動で再実行したいときは、次を使う。

```bash
pnpm exec vitest
```

特定のファイルだけを動かすときは、パスの一部を渡す。

```bash
pnpm test src/app/api/qiita
```

## どこにあるか

テストは、対象の隣の `*.test.ts` に置く。命名は [`.claude/rules/directory.md`](../../.claude/rules/directory.md) に従う。設定は [`vitest.config.ts`](../../vitest.config.ts) にあり、`src/**/*.test.ts` だけを探す。

| 層   | 対象                                                                            | テストのファイル                  |
| ---- | ------------------------------------------------------------------------------- | --------------------------------- |
| 単体 | `src/utils/`（`cn`・`date`・`env`）                                             | `src/utils/*.utils.test.ts`       |
| 単体 | `src/schemas/`（`env`・`qiita`）                                                | `src/schemas/*.schemas.test.ts`   |
| 結合 | `/api/qiita`（`src/app/api/qiita/route.ts`）。成功・502・500 の返し方を確かめる | `src/app/api/qiita/route.test.ts` |

## 書くときの決まり

- ネットワークに出ない。`/api/qiita` のテストは、`fetch` をテストの中の固定のデータに差し替えて呼ぶ
- `QIITA_TOKEN` は、`vi.stubEnv` で渡すダミーの値を使う。本物のトークンは、テストにも CI のシークレットにも置かない。`.env.local` は、テストが読まない
- 環境変数とモックは、テストごとに元へ戻る（`vitest.config.ts` の `unstubEnvs`・`restoreMocks`）。前のテストの設定が次へ残らない
- 落ちたテストを通すために、テストのほうを書き換えるときは、理由を PR に書く（[テスト戦略](../strategies/test-strategy.md) の「AI が書いたテストの扱い」）

## CI で動くもの

PR の CI（`.github/workflows/ci.yml`）の `unit-test` ジョブが、`basic-quality`（Lint・prettier・型検査）の後に `pnpm run test` を実行する。落ちたときは、PR のチェックが失敗する。ドラフトの PR では動かず、解除したときと、その後のコミットで動く。

## `test:workflows` との違い

`pnpm run test:workflows` は、CI のコマンド（Lint・型検査・ビルドなど）を手元でまとめて動かして確かめる道具で、単体・結合のテストではない（`scripts/test-commands.js`）。テストを動かすのは `pnpm test`。

## Node の版

テストは Node 20 以上で動く。ローカルと CI のどちらでも、Node の版は変えていない。最新の Vitest は Node 22.12 以上を要求するため使っていない（理由は [ADR](../adr/2026-12-21-test-tool.md)）。
