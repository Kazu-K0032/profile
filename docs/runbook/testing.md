# テストの実行

単体テストと結合テストを、ローカルで動かす手順と、置き場所・使い方。何をどこまでテストで確かめるか、いつ動かすか、テストデータの扱いは [テスト戦略](../strategies/test-strategy.md) に書く。ここは、動かし方だけを書く。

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

## 書くときの使い方

テストデータと環境の方針は、[テスト戦略](../strategies/test-strategy.md) の「テストデータと環境」に従う。ここには、このリポジトリでの使い方だけを書く。

- `fetch` は `vi.stubGlobal`、`QIITA_TOKEN` は `vi.stubEnv` で差し替える（例：`src/app/api/qiita/route.test.ts`）
- `.env.local` は、テストが読まない。値は、テストの中で渡す
- 環境変数とモックは、テストごとに元へ戻る（`vitest.config.ts` の `unstubEnvs`・`restoreMocks`）。前のテストの設定が次へ残らない

## CI で動くもの

PR の CI では、`.github/workflows/ci.yml` の `unit-test` ジョブが `pnpm run test` を実行する。動かすタイミングは、[テスト戦略](../strategies/test-strategy.md) の「いつ動かすか」に従う。

## `test:workflows` との違い

`pnpm run test:workflows` は、CI のコマンド（Lint・型検査・ビルドなど）を手元でまとめて動かして確かめる道具で、単体・結合のテストではない（`scripts/test-commands.js`）。テストを動かすのは `pnpm test`。

## Node の版

テストは Node 20.19 以上で動く。Vitest 本体の `engines` は Node 20 以上だが、`pnpm-lock.yaml` で解決される Vite の `engines`（`^20.19.0 || >=22.12.0`）が、20.19 以上を求めるため。Vitest の版を選んだ理由は [ADR](../adr/2026-12-21-test-tool.md) に書く。
