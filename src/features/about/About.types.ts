/**
 * プロフィール情報
 */
export interface ProfileInfo {
  name: string;
  description: string;
  icon: string; // アイコン画像のパス
  iconAlt: string; // アイコン画像の代替テキスト
}

/**
 * 受験資格
 */
export interface Qualification {
  name: string;
  icon: string;
}

/**
 * 活動
 */
export interface Activity {
  name: string;
  icon: string;
  url: string;
  iconClassName?: string;
}

/**
 * 趣味
 */
export interface Hobby {
  name: string;
  icon: string;
  /** ダークモードだけ別の画像にするときのパス。無ければ icon を使う */
  darkIcon?: string;
}

/**
 * スキル
 */
export interface Skill {
  name: string;
  icon: string;
  category: "professional" | "product" | "hobby";
}

/**
 * 経歴
 */
export interface Career {
  year: string;
  description: string;
}
