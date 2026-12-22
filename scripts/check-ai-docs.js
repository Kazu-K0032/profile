#!/usr/bin/env node

/**
 * AI が読む文書（.claude/rules/ の規約と SKILL.md）の長さを確かめるツール
 *
 * 実行コマンド: pnpm run check:ai-docs
 *
 * ファイルを渡すと、その中の対象だけを確かめる（lefthook.yml の claude-edit が、編集したファイルを渡す）。
 * 渡さなければ、対象をすべて確かめる（pr-checks.yml が PR ごとに動かす）。
 * 上限を超えた文書があれば、終了コード 1 で終わる。
 */

import fs from "fs";
import path from "path";

// 上限の理由は .claude/rules/ai-docs.md に書く。変えるときは、両方を直す
const MAX_LENGTH = 5000;

// 依存パッケージ・ビルドの結果・下書きには、このリポジトリの文書でないものが入るため、探さない
const SKIP_DIRECTORIES = new Set([".git", ".next", "node_modules", "tmp"]);

/**
 * 確かめる対象の文書かどうかを返す
 * @param {string} filePath - リポジトリのルートからのパス
 * @returns {boolean} 対象なら true
 */
const isTargetDocument = (filePath) => {
  const normalized = filePath.split(path.sep).join("/");
  return (
    /^(\.\/)?\.claude\/rules\/.+\.md$/.test(normalized) ||
    /(^|\/)SKILL\.md$/.test(normalized)
  );
};

/**
 * フォルダの下のファイルをすべて集める
 * @param {string} directory - 探し始めるフォルダ
 * @returns {string[]} ファイルのパスの配列
 */
const getFiles = (directory) =>
  fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      return SKIP_DIRECTORIES.has(entry.name) ? [] : getFiles(entryPath);
    }
    return entry.isFile() ? [entryPath] : [];
  });

/**
 * 人が読む文字数を数える
 * 整形ツール（Prettier）は、表の桁をそろえるために空白と - を足す。読む量は変わらないため、続く空白は 1 文字、続く - は 3 文字と数える
 * @param {string} content - 文書の中身
 * @returns {number} 先頭の設定（frontmatter）を除いた文字数
 */
const getBodyLength = (content) => {
  const body = content
    .replace(/\r\n/g, "\n")
    .replace(/^---\n[\s\S]*?\n---\n/, "")
    .replace(/\s+/g, " ")
    .replace(/-{4,}/g, "---")
    .trim();
  return [...body].length;
};

const args = process.argv.slice(2);
const targets = (args.length > 0 ? args : getFiles("."))
  .filter(isTargetDocument)
  .filter((filePath) => fs.existsSync(filePath));

const tooLong = targets
  .map((filePath) => ({
    filePath,
    length: getBodyLength(fs.readFileSync(filePath, "utf8")),
  }))
  .filter(({ length }) => length > MAX_LENGTH);

tooLong.forEach(({ filePath, length }) => {
  console.log(
    `❌ ${filePath}: 本文が ${length} 文字で、上限の ${MAX_LENGTH} 文字を超えている。細部を別のファイルに分ける（.claude/rules/ai-docs.md）`
  );
});

if (tooLong.length > 0) {
  process.exitCode = 1;
} else if (args.length === 0) {
  console.log(`✅ ${targets.length} 件の文書は、上限の ${MAX_LENGTH} 文字以内`);
}
