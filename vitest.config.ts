import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      // tsconfig.json の paths（@/* → ./src/*）と同じ読み替えを、テストでも使えるようにする。
      // Vite の版（6〜8）によらず動くよう、resolve.tsconfigPaths ではなく別名を直接書く
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    // 画面のテストはスコープ外のため、ブラウザの代わりの環境（jsdom）は入れない
    environment: "node",
    // テストは対象の隣の *.test.ts に置く（置き場所の決まりは .claude/rules/directory.md）
    include: ["src/**/*.test.ts"],
    // テストごとに環境変数とモックを元へ戻し、前のテストの設定が次のテストへ残らないようにする
    unstubEnvs: true,
    restoreMocks: true,
  },
});
