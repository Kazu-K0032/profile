/**
 * ナビゲーションタブのキー型
 */
export type NavigationTabKey = "About" | "Production" | "Notes";

/**
 * ナビゲーションタブの定義
 */
export interface NavigationTab {
  key: NavigationTabKey;
  title: string;
  subtitle: string;
  description?: string;
  // タブの判定は key との完全一致のため、href の大文字・小文字も key にそろえる
  href: `/?tab=${NavigationTabKey}`;
}

/**
 * テーマモードの型
 */
export type ThemeMode = "dark" | "light";
