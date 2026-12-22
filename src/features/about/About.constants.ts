import {
  ProfileInfo,
  Qualification,
  Activity,
  Hobby,
  Skill,
  Career,
} from "./About.types";

export const PROFILE_INFO: ProfileInfo = {
  name: "Kazu",
  // jpeg は、1 年キャッシュの対象（svg・png・ico。next.config.ts）に入っていない。
  // 画像は next/image が最適化して配信し、その保存期間に従う。
  // ただし、同名のまま差し替えると以前の版がブラウザに残るおそれがあるため、差し替えるときは別名にする
  icon: "/profile/icon.jpeg",
  iconAlt: "Kazuのアイコン（白黒のぬいぐるみ）",
  description:
    "想像したものを形にするのが好きで、学生時代はYouTubeに様々なジャンルの動画を投稿していました。就職活動では動画編集を仕事にするか悩んでいたのですが、職業を調べる中で「プログラマー」の仕事を知りました。デジタルなツールを使ってゼロから何かを作る工程が動画編集と似ており、休学期間を経てプログラマーとして働くことを決めました。仕事では1つ1つの業務に責任と専門性を意識しながら、エンジニアとして必要なスキルを日々学び続けています。直近ではClaude Codeを活用したAI駆動開発を実務に取り入れ、設計から実装までを担当するとともに、得た知見をチームへ共有しています。2026年10月からはチームリーダーとして、実装と並行して進捗管理も担当しています。決まったことはすぐ文章に残し、チームの認識をそろえることを大切にしています。今後は、AIを使いこなして品質を担保する実装力を深めたうえで、技術を手放さずにビジネスの課題にも踏み込めるエンジニアとして、プロダクトの成長に貢献していきたいと考えています。",
};

export const QUALIFICATIONS: Qualification[] = [
  {
    name: "PHP8 技術者認定初級試験",
    icon: "/skills/php.svg",
    alt: "skill_php",
  },
  {
    name: "Python3 エンジニア認定基礎試験",
    icon: "/skills/python.svg",
    alt: "skill_python",
  },
];

export const ACTIVITIES: Activity[] = [
  {
    name: "GitHub",
    icon: "/icon/icon_github.svg",
    alt: "GitHub",
    url: "https://github.com/Kazu-K0032",
    // ロゴが黒一色のため、ダークモードでは反転して見えるようにする
    iconClassName: "dark:invert",
  },
  {
    name: "Qiita",
    icon: "/icon/icon_qiita.svg",
    alt: "Qiita",
    url: "https://qiita.com/Kazu-K0032",
  },
];

export const HOBBIES: Hobby[] = [
  {
    name: "プログラミング",
    icon: "/icon/icon_studying.svg",
    alt: "studying",
  },
  {
    name: "歌うこと",
    icon: "/icon/icon_microphone.svg",
    alt: "microphone",
  },
  {
    name: "音楽鑑賞",
    icon: "/icon/icon_listening.svg",
    alt: "listening",
  },
  {
    name: "アニメ鑑賞",
    icon: "/icon/icon_watching.svg",
    alt: "watching",
  },
  {
    name: "映画鑑賞",
    icon: "/icon/icon_movie.svg",
    alt: "movie",
  },
  {
    name: "友人と遊ぶ",
    icon: "/icon/icon_friend.svg",
    alt: "play",
  },
];

export const SKILLS: Skill[] = [
  // 実務経験あり - フロントエンド
  {
    name: "HTML/CSS(SCSS)",
    icon: "/skills/html.svg",
    alt: "HTML/CSS(SCSS)",
    category: "professional",
  },
  {
    name: "JavaScript(jQuery)",
    icon: "/skills/javascript.svg",
    alt: "JavaScript(jQuery)",
    category: "professional",
  },
  {
    name: "TypeScript",
    icon: "/skills/typescript.svg",
    alt: "TypeScript",
    category: "professional",
  },
  {
    name: "Next.js",
    icon: "/skills/nextjs.svg",
    alt: "Next.js",
    category: "professional",
  },
  {
    name: "Tailwind CSS",
    icon: "/skills/tailwind.svg",
    alt: "Tailwind CSS",
    category: "professional",
  },
  // 実務経験あり - バックエンド
  {
    name: "PHP(WordPress)",
    icon: "/skills/wordpress.svg",
    alt: "PHP(WordPress)",
    category: "professional",
  },
  {
    name: "Google Apps Script",
    icon: "/skills/javascript.svg",
    alt: "Google Apps Script",
    category: "professional",
  },
  {
    name: "Prisma",
    icon: "/skills/prisma.svg",
    alt: "Prisma",
    category: "professional",
  },
  // 実務経験あり - データベース
  {
    name: "MySQL",
    icon: "/skills/mysql.svg",
    alt: "MySQL",
    category: "professional",
  },
  {
    name: "PostgreSQL",
    icon: "/skills/postgresql.svg",
    alt: "PostgreSQL",
    category: "professional",
  },
  // 実務経験あり - インフラ・クラウド
  {
    name: "AWS",
    icon: "/skills/aws.svg",
    alt: "AWS",
    category: "professional",
  },
  {
    name: "Google Cloud Platform",
    icon: "/skills/gcp.svg",
    alt: "Google Cloud Platform",
    category: "professional",
  },
  {
    name: "Firebase",
    icon: "/skills/firebase.svg",
    alt: "Firebase",
    category: "professional",
  },
  {
    name: "Docker",
    icon: "/skills/docker.svg",
    alt: "Docker",
    category: "professional",
  },
  {
    name: "Terraform",
    icon: "/skills/terraform.svg",
    alt: "Terraform",
    category: "professional",
  },
  {
    name: "Linux",
    icon: "/skills/linux.svg",
    alt: "Linux",
    category: "professional",
  },
  // 実務経験あり - 開発ツール
  {
    name: "Git/GitHub",
    icon: "/skills/git.svg",
    alt: "Git/GitHub",
    category: "professional",
  },
  {
    name: "Figma",
    icon: "/skills/figma.svg",
    alt: "Figma",
    category: "professional",
  },
  {
    name: "Claude Code",
    icon: "/skills/claude.svg",
    alt: "Claude Code",
    category: "professional",
  },
  // プロダクト制作経験あり
  {
    name: "JavaScript(TypeScript, Vue.js, React, Next.js)",
    icon: "/skills/javascript.svg",
    alt: "JavaScript(TypeScript, Vue.js, React, Next.js)",
    category: "product",
  },
  {
    name: "Python",
    icon: "/skills/python.svg",
    alt: "Python",
    category: "product",
  },
  {
    name: "Google Apps Script",
    icon: "/skills/javascript.svg",
    alt: "Google Apps Script",
    category: "product",
  },
  {
    name: "Go",
    icon: "/skills/go.svg",
    alt: "Go",
    category: "product",
  },
  // 趣味
  {
    name: "Python(Django)",
    icon: "/skills/python.svg",
    alt: "Python(Django)",
    category: "hobby",
  },
  {
    name: "VBA",
    icon: "/skills/vba.svg",
    alt: "VBA",
    category: "hobby",
  },
];

export const CAREERS: Career[] = [
  {
    year: "2026年8月-現在",
    description:
      "社内向け技術ブログシステムの開発と、AI開発基盤の全社横断整備に向けた検証に参画。Claude Code等を用いた実装フローの検証と技術ガイドラインの策定、実装検証の結果や最新のAI技術トレンドのチーム内共有を担当。2026年10月からはチームリーダーとして、実装と並行して進捗を管理。AIの活用で、実装やレビューの事前調査・コード生成にかかる時間を短縮し、空いた時間を仕様の理解とテストの検証に充てている。",
  },
  {
    year: "2026年6月-2026年7月",
    description:
      "商品紹介サイトの新規構築支援。基本設計からインフラ構築までを単独で担当。要件に基づくアーキテクチャ設計とAWS・Terraformによるインフラ構築、技術選定（ライブラリ・テスト戦略・開発フロー）、デザインに基づくUI実装とWordPressへの組み込み、リリースおよびリリース後の保守・運用を実施。",
  },
  {
    year: "2025年12月-2026年5月",
    description:
      "技術記事投稿サイトの開発プロジェクトにおける、Claude Codeを活用したAI駆動開発の導入検証と開発基盤の整備。開発フロー（Issue作成〜実装プラン策定〜実装〜PR作成〜レビュー）へのAIの組み込み、プロンプト・権限・静的解析ツールとの連携整備、外部認証機能の技術調査と実装レビュー、最新AIニュースの共有と新規AIツールの検証を実施。",
  },
  {
    year: "2025年6月-2025年12月",
    description:
      "SNS運用システム新規開発に携わる。要件定義・設計支援・要件に沿った開発を担当。機能要件の整理、実現性調査、技術選定補助、基本設計書の作成補助、非機能要件/SLAの整理補助、ER図作成支援、開発ディレクトリ構成の設計、フロントエンド・バックエンド開発（TikTok APIを用いた予約投稿機能、YouTube APIを用いたトレンド可視化機能の実装など）、バッチ処理の設定を実施。Prismaのマルチファイルスキーマ構成を提案・導入。要望が出た機能はAIエージェントで動く試作を作って共有し、関係者の認識のずれを防いだ。",
  },
  {
    year: "2024年6月-2025年6月",
    description:
      "自社の複数案件で、Webサイト・システムの制作・開発・保守を担当。企業サイトのNext.jsによるリニューアル、WordPressを用いたイベントサイトの制作と宝飾品ECサイトの全面改修（VPSでのステージング環境構築・GitHub Actionsによるデプロイ連携・辞書攻撃対策などのセキュリティ調査とその内容のチーム共有を含む）、総合建設会社のWebサイトの保守・運用、スプレッドシートとGASによるメール送信の自動化システムの開発を実施。",
  },
  {
    year: "2024年4月-2024年5月",
    description:
      "自社研修に参加。各種研修（ビジネスマナー、フロントエンド・バックエンド基礎学習、データベース基礎学習、Webアプリケーション基礎知識、REST APIを用いた開発、Gitを用いた開発、SQLの学習・演習）と開発研修（個人開発演習：都道府県別の総人口推移グラフを表示するSPAの構築、グループ開発演習：複数の技術イベントサイトを統合するアプリの開発）を実施。PMとしてチーム全体のタスク管理およびミーティングにおける司会役を担当。",
  },
  {
    year: "2023年3月-2024年3月",
    description:
      "内定先企業の営業サポート業務。GASを使用した業務の効率化を中心に活動。エンドクライアント企業のリストアップ・営業アプローチ、エンジニア情報と案件情報の自動マッチングシステムの開発、複数の就職サイトからの情報収集システムの開発、スプレッドシートのセル更新による自動通知システム、新規エンジニアへの教育を実施。",
  },
  {
    year: "2022年8月-2023年3月",
    description:
      "プログラミングスクールのメンター業務。受講生へのオンライン授業、JavaScriptの基礎からフレームワークを使用した基礎アプリまでの授業の担当、受講生のチーム開発のサポート、受講生獲得のためのデータの作成およびイベントの主催を実施。HTML/CSS、JavaScript、Vue.js、Firebase、API、GitHub、VSCode、チーム開発の基礎を受講生に指導。",
  },
];
