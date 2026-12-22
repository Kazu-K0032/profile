import { Inter } from "next/font/google";
import type { NavigationTab, ThemeMode } from "@/types/globals.types";

export const SITE_TITLE = "Kuji's Portfolio";
export const SITE_DESCRIPTION = "Kuji's Portfolio";
export const SITE_FAVICON = "/favicon.ico";

export const INTER_FONT = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
  preload: true,
  fallback: ["system-ui", "arial"],
});

// ダークモード/ライトモード
export const THEME_MODES: Record<Uppercase<ThemeMode>, ThemeMode> = {
  DARK: "dark",
  LIGHT: "light",
};

/**
 * ナビゲーションタブの設定
 */
export const NAVIGATION_TABS: NavigationTab[] = [
  {
    key: "About",
    title: "About",
    subtitle: "私について",
    description: "自己紹介や経歴について",
    href: "/?tab=About",
  },
  {
    key: "Production",
    title: "Production",
    subtitle: "制作物",
    description: "開発したプロジェクトや作品",
    href: "/?tab=Production",
  },
  {
    key: "Notes",
    title: "Notes",
    subtitle: "技術記事一覧",
    description: "技術記事やブログ記事",
    href: "/?tab=Notes",
  },
];

/**
 * セッションストレージ
 */
// 目的: 公開済みの記事だけを返す修正（Issue#84）より前に保存した控えを、使わないようにする
// 理由: 控えは 1 時間残り、修正前の控えには限定共有など公開済みでない記事が入っている
// 対応: 保存のキー名に版を付けて変える。古いキーの控えは読まれず、タブを閉じると消える
// 控えの形を変えたときも、同じように版を上げる
export const STORAGE_KEY = "qiitaArticles:v2";
