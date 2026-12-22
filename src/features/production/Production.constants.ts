import type { ProductionItem } from "./Production.types";

/**
 * プロダクションアイテムの定数
 */
export const PRODUCTION_ITEMS: ProductionItem[] = [
  {
    id: "claude-plugins",
    title: "Claude Code マーケットプレイス",
    description:
      "Claude Code のスキルやルールを、複数のプロジェクト・複数のPCで使い回すためのプラグインマーケットプレイスです。",
    url: "https://github.com/Kazu-K0032/claude-plugins",
    publishedAt: "2026/08/04",
    // 画面（UI）を持たない制作物のため、使い方と収録内容を描いた図を用意した。
    // 静的ファイルは 1 年キャッシュされる（next.config.ts）ので、差し替えるときは別名にする
    thumbnailUrl: "/common/claude-plugins-cover-v2.svg",
    tags: ["Claude Code", "Markdown", "Shell Script", "Python"],
    features: [
      "ADR・Issue の着手から実装まで・コミット・PR 準備などの定型作業のスキル化（aidd）",
      "ユーザー全体の Claude Code 設定（ステータスライン・通知など）の導入（config）",
      "リポジトリ単位の規約・ドキュメントの骨組みの導入（project）",
      "版を付けたリリースと更新の取得",
    ],
    modal: {
      images: ["/common/claude-plugins-overview-v3.svg"],
      pages: [
        {
          title: "【プロジェクト概要・開発背景】",
          content: [
            "## 概要",
            "Claude Code のプラグインをまとめたマーケットプレイス（プラグインのカタログ）です。AIDD（AI駆動開発）× DocDD（ドキュメント駆動開発）の定型作業をまとめた aidd、ユーザー全体の設定を扱う config、リポジトリ単位の規約や足場を導入する project の3つのプラグインを収録しています。",
            "カタログを1回登録すれば、中のプラグインを個別にインストール・更新できます。",
            "## 背景",
            "実務でClaude Codeを使ったAI駆動開発を進める中で、プロジェクトごと・PCごとにスキルやルールを用意し直す手間がかかっていました。同じスキルをどこでも同じように使えるようにするため、マーケットプレイスとして公開しました。",
          ],
        },
        {
          title: "【使用技術・ツール】",
          content: [
            "### 言語/ツール",
            "Claude Code（Skills・Hooks・Plugins）, Markdown, Shell Script, Python, GitHub",
            "### 技術選定",
            "Claude Codeのプラグインの仕組みを使うと、スキル・エージェント・フックをまとめて配布でき、利用側はコマンド1つで導入・更新できます。社内外のどのリポジトリでも同じ手順で使えることを重視し、この仕組みを採用しました。",
          ],
        },
        {
          title: "【開発プロセス・自分の役割】",
          content: [
            "設計から実装・リリースまでを一人で担当しました。",
            "実務で繰り返している作業（Issueの着手・コミットメッセージの作成・PRの準備・ドキュメントの整合チェックなど）を洗い出し、手順と禁止事項をスキルとして書き起こしました。プラグインが何をして何をしないか（コミットしない・外部へ無断で書き込まない等）を設計の方針として文書にまとめ、それに沿ってスキルを作っています。",
          ],
        },
        {
          title: "【プロジェクトを通した学び】",
          content: [
            "AIに同じ作業を任せても結果がぶれないようにするには、手順・判断基準・禁止事項を明文化し、AIが読み違えない構成で書くことが重要だと学びました。",
            "また、自分のプロジェクトで使いながら不具合や改善点をIssueで集め、版を上げてリリースする運用を回すことで、スキルを継続的に改善できる仕組みを作ることができました。",
          ],
        },
        {
          title: "【ドキュメントおよび参考資料】",
          content: [
            "- [Claude Code 公式ドキュメント](https://code.claude.com/docs/)",
          ],
        },
      ],
      repoUrl: "https://github.com/Kazu-K0032/claude-plugins",
    },
  },
  {
    id: "anime-board-to-video",
    title: "掲示板アニメ動画自動生成システム",
    description:
      "アイデアから脚本・動画制作までを、AIが夜のバッチ処理で自動で進める「反応集」動画の制作システムです。人が行うのは4つの作業だけで、1本あたりにかける時間は5分ほどです。",
    url: "",
    publishedAt: "2025/12/14",
    // リポジトリが非公開でリンクを渡せないため、処理の流れと効果を描いた図で内容を伝える
    thumbnailUrl: "/common/anime-board-to-video-cover-v2.svg",
    tags: [
      "Python",
      "Claude Code",
      "Claude in Chrome",
      "agent-desktop",
      "Grok API",
    ],
    features: [
      "アイデアから脚本・動画制作までを、夜のバッチ処理でAIが自動で実行",
      "Grok APIでXからネタを探し、脚本づくりにも活用",
      "掲示板からのコメント・画像の取得と脚本の自動生成",
      "Claude Codeによる句読点・改行の自動挿入",
      "Claude in Chromeによる関連画像の収集（一部は手動で収集）",
      "YMM4 の起動・ボイス生成・字幕や画像の配置の自動化",
      "人が行うのは、アイデアの採用・一部の画像の収集・動画の確認とAIへの調整の依頼・YouTubeへのアップロードだけ",
      "自動化ワークフローの実装により、1本あたりにかける時間を約2.5〜3時間から5分ほどに短縮",
    ],
    modal: {
      images: ["/common/anime-board-to-video-overview-v2.svg"],
      pages: [
        {
          title: "【プロジェクト概要・開発背景】",
          content: [
            "## 概要",
            "掲示板サイトに投稿されたコメントと画像を元に、アイデアから脚本・動画制作までを一気通貫で自動化したシステムです。夜のバッチ処理でAIが進め、動画編集ツール「ゆっくりムービーメーカー4（YMM4）」の編集済みファイルまで作ります。",
            "人が行うのは、アイデアの採用・動画で使う一部の画像の収集・動画の確認とAIへの調整の依頼・YouTubeへのアップロードだけです。自動化ワークフローの実装により、1本あたりにかける時間は5分ほどになりました。",
            "※リポジトリは非公開のため、紹介スライドで内容を紹介しています。",
            "## 背景",
            "趣味で、ネット上のコメントを読み上げキャラクターが紹介する「反応集」動画を制作しています。1本作るのに約2.5〜3時間かかり、作業負担が大きく続けにくい状態でした。一方で反応集は構成がテンプレート化されており、プログラムで自動化できると考え開発を始めました。",
          ],
        },
        {
          title: "【使用技術・ツール】",
          content: [
            "### 言語/ツール",
            "Python, Claude Code（Skills）, Claude in Chrome, agent-desktop, Grok API, YMM4, Claude Desktop × FastMCP（MCPサーバーを自作・当初の構成）",
            "### 技術選定",
            "スクレイピングやファイル処理を短いコードで書けるPythonを中心に構成しました。当初の脚本の生成は、Claude DesktopからMCP経由で呼び出す形にし、AIがコメントを分析・整形した結果を編集用のファイル群として出力していました。",
            "その後、Claude CodeのSkills、Claude in Chrome、agent-desktopを使うことでより最適化できると感じました。現在はClaudeを中心にAIで自動化する形に移しています。",
            "Xからのネタ探しと脚本づくりには、Grok APIを使っています。",
          ],
        },
        {
          title: "【開発プロセス・自分の役割】",
          content: [
            "設計から実装までを一人で担当しました。",
            "まず自分の動画制作の流れ（アイデア収集・脚本と編集・サムネイル作成・YouTubeへのアップロード）を整理し、人が行う部分をアイデアの採用・一部の画像の収集・動画の確認・YouTubeへのアップロードに絞って、アイデアから動画制作までを自動化の対象に決めました。夜のバッチ処理でAIが進め、人は動画を確認して、直したい点をAIに依頼します。開発の途中からは、制約事項をまとめたプロンプトファイルの作成とGitHub Projectsによるスクラムに近い進め方を取り入れ、Claude Codeを使ったAI駆動開発で進めています。",
          ],
        },
        {
          title: "【プロジェクトを通した学び】",
          content: [
            "## 機械的な処理の限界",
            "掲示板のコメントをそのまま入れると、句読点が無いため字幕が1行に詰まり、コメントだけでは関連画像も選べませんでした。当初は、句読点・改行をOpenAI APIで入れ、関連画像をSauceNAO APIで探していましたが、今は次のように変えています。",
            "句読点・改行は、Claude Codeの近年のモデルの精度で検証し、問題ないことを確認できました。Claudeに任せるほうが精度が高く、コスト面からもよいため、OpenAI APIの採用をやめて、Claude Codeに任せています。関連画像は、SauceNAO APIを使わず、Claude in Chromeでの収集と、一部の手動での収集を行う方針にしました。",
            "## バイブコーディングの限界と解決",
            "機能が動くかだけを見て作っていた結果、少し期間を空けるとコードの中身が分からなくなり、2回ほど作り直しました。",
            "原因は、AIが決まりどおりに動くための土台（ハーネス）の整備が足りなかったことでした。今年から始めたAIチームとしての活動で得たAI駆動開発の知見と、形にしたマーケットプレイス（claude-plugins）を開発に取り入れ、ドキュメントの整備と、権限・フックの整備でハーネスの精度を上げることで解決しました。",
            "## 結果",
            "自動化ワークフローを実装したことで、1本あたりにかける時間を約2.5〜3時間から5分ほどに短縮できました。目標としていた30分未満を達成しています。",
          ],
        },
        {
          title: "【紹介スライド】",
          content: ["システムの紹介に使ったスライドです。"],
          embedUrl:
            "https://docs.google.com/presentation/d/1nDDDUYaGuYDrqcCUrzWPL2UAwcHHZxZpTy7QmTWN6lw/embed",
        },
      ],
    },
  },
  {
    id: "tiktok-api-features",
    title: "TikTok API Features",
    description:
      "TikTok API を使用してユーザープロフィール情報と投稿動画を取得・表示するアプリです。",
    url: "https://tiktok-api-features-hdklmok6p-kazus-projects-a444d27e.vercel.app/dashboard",
    publishedAt: "2025/08/05",
    thumbnailUrl: "/common/tiktok-api-features.png",
    tags: ["Python", "HTML/CSS", "TikTok API"],
    features: [
      "認証・ユーザー管理",
      "プロフィール・統計情報",
      "投稿動画一覧/詳細の取得・表示",
      "動画投稿機能",
    ],
    modal: {
      images: ["/common/tiktok-api-features.png"],
      pages: [
        {
          title: "【プロジェクト概要・開発背景】",
          content: [
            "## 概要",
            "TikTok API を使用してユーザープロフィール情報と投稿動画を取得・表示するアプリです。",
            "デプロイ先はモックデータを使っていますが、ローカルで開発する際は実際のTikTok APIを使用していました。モックデータは、私が学生の頃運用していたアカウントの実データを反映させたものになります。",
            "## 背景",
            "仕事のアサイン先で行われた要件定義でTikTok for DevelopersのAPIを使う可能性が出たため、要件と一致するか検証するべく作成しました。",
          ],
        },
        {
          title: "【使用技術・ツール】",
          content: [
            "### 言語/ツール",
            "Python, HTML/CSS, TikTok API",
            "### 技術選定",
            "Pythonを選定したのは、私が処理関連の検証を行う際に扱う事が多く知見があったためです。またPythonは処理が早くコードも少なく管理ができる扱いやすさがあることを経験上知っていたのもあり、Pythonを選定しました。",
          ],
        },
        {
          title: "【プロジェクトを通した学び】",
          content: [
            "TikTok for DevelopersはSandbox環境であっても事前認証さえ完了していればアカウントページに表示される情報はほとんど取得できることを学びました。投稿はプライベートモードでの投稿しかできなかったため、本番環境の申請をしないことにはシステムからのパブリック投稿はできないことも学びました。",
            "またGitHubで実データに合わせたモックデータを管理せずにデプロイ先で表示させる方法も学ぶことができました。",
          ],
        },
        {
          title: "【ドキュメントおよび参考資料】",
          content: [
            "- [TikTok for Developersサイト](https://developers.tiktok.com/)",
          ],
        },
      ],
      demoUrl: "https://tiktok-api-features.vercel.app/",
      repoUrl: "https://github.com/Kazu-K0032/tiktok-api-features",
    },
  },
  {
    id: "go-chat-app",
    title: "Goを使用した基本的なチャットアプリ",
    description:
      "認証・プロフィール・ユーザー検索・チャット機能を備えた基本的なチャットアプリです",
    url: "https://go-chat-app-240878580464.asia-northeast1.run.app/",
    publishedAt: "2025/04/19",
    thumbnailUrl: "/common/go-chat-app.png",
    tags: ["Go", "Firebase", "HTML", "SCSS", "JavaScript"],
    features: [
      "ユーザー認証（ログイン・サインアップ）",
      "プロフィール（ユーザー名・画像・パスワードなどの変更）",
      "検索機能（登録済みユーザーのフィルタリング）",
      "チャット機能（メッセージの送信・受信）",
    ],
    modal: {
      images: ["/common/go-chat-app.png"],
      pages: [
        {
          title: "【プロジェクト概要・開発背景】",
          content: [
            "## 概要",
            "本プロジェクトは、認証・プロフィール・ユーザー検索・チャット機能を備えた基本的なチャットアプリの開発を目的としています。",
            "※認証・チャット機能のセキュリティ実装は学習用途のため簡易的です。動作確認の際は、サブアドレス等のご利用を推奨します。",
            "## 背景",
            "社内でGo言語の理解を深めるべく、約1ヶ月（4,5週間）かけてGo言語を使ったチャットアプリを作成するイベントがあったため、開発を始めました。",
          ],
        },
        {
          title: "【使用技術・ツール】",
          content: [
            "### 言語/ツール",
            "Go, HTML/CSS(SCSS), JavaScript, Firebase（Firestore, Cloud Storage）, Cloud Run（Dockerfile）",
            "### 技術選定",
            "Go言語は未経験であったためフレームワークなどは使用せず、生の状態で進めました。アーキテクチャの選定は、Go言語でよく使用されている構成を調べたところクリーンアーキテクチャがヒットしたため、未経験でしたが学びのため取り入れました。FLOCSSは仕事のプロジェクトでFLOCSSを学ぶ機会があり、個人開発におけるアウトプットがしたいと思い、取り入れました。",
          ],
        },
        {
          title: "【開発プロセス・自分の役割】",
          content: [
            "Go言語は全くの初心者だったため、Udemyの講座を参考にしながら開発を行いました。 開発の中で大事にしていたのは、基本的なGoの機能を理解することと、誰よりもチャットアプリらしい機能を実装することでした。",
            "Udemyで基本機能と簡単なToDoアプリを作成するところまでを2週間で行い、残りの3週間で本アプリを作成しました。終盤はCursorのエージェント機能を活用して開発速度を上げましたが、AI主導で進めた箇所では実装意図の把握が浅くなる場面があり、生成コードを必ず読み解いて自分の理解に取り込む運用ルールの重要性を学びました。最終的に予定していた機能はすべて実装し、Linux学習のため契約していたXサーバーへの自動デプロイとドメイン付きリンクで発表することができました。",
          ],
        },
        {
          title: "【プロジェクトを通した学び】",
          content: [
            "本プロジェクトを通じて、Go言語の基本的な機能を理解することができました。",
            " 本アプリでは並行処理が使われておらずGo言語ならではの良さを発揮出来てはいませんでしたが、約1ヶ月間で計画していたUdemyの学習と実装したい機能を取り入れたチャットアプリの実現とドメイン付きデプロイサイトの作成を全て行うことができたのは、大きな財産になると思っています。",
          ],
        },
        {
          title: "【ドキュメントおよび参考資料】",
          content: [
            "- [【Go基礎入門】Golang基礎入門 + 各種ライブラリ + 簡単なTodoWebアプリケーション開発(Go言語)](https://www.udemy.com/course/golang-webgosql/?kw=%E3%80%90Go%E5%9F%BA%E7%A4%8E%E5%85%A5%E9%96%80%E3%80%91Golang%E5%9F%BA%E7%A4%8E%E5%85%A5%E9%96%80+%2B+%E5%90%84%E7%A8%AE%E3%83%A9%E3%82%A4%E3%83%96%E3%83%A9%E3%83%AA+%2B+%E7%B0%A1%E5%8D%98%E3%81%AATodoWeb%E3%82%A2%E3%83%97&src=sac&couponCode=25BBPMXINACTIVE)",
          ],
        },
      ],
      demoUrl: "https://go-chat-app-240878580464.asia-northeast1.run.app/",
      repoUrl: "https://github.com/Kazu-K0032/go-chat-app",
    },
  },
  {
    id: "population-trend-graph-app",
    title: "都道府県別の人口推移グラフ表示アプリ",
    description:
      "都道府県別の総人口推移をグラフで表示するアプリ。年少人口・生産年齢人口・老年人口の切り替え表示も可能です。",
    url: "https://population-trend-graph-app.vercel.app/",
    publishedAt: "2024/12/20",
    thumbnailUrl: "/common/population-trend-graph-app.svg",
    tags: ["React", "TypeScript", "Chart.js", "SCSS"],
    features: [
      "都道府県別の人口推移グラフ表示",
      "人口区分（総人口・年少人口・生産年齢人口・老年人口）の切り替え表示",
      "レスポンシブデザイン対応",
    ],
    modal: {
      images: ["/common/population-trend-graph-app.svg"],
      pages: [
        {
          title: "【プロジェクト概要・開発背景】",
          content: [
            "## 概要",
            "都道府県別の総人口推移をグラフで表示するアプリです。他に年少人口・生産年齢人口・老年人口の切り替え表示も可能です。",
            "## 背景",
            "学生時代のインターン先の研修課題として『フロントエンドフレームワーク（またはライブラリ）とRESASのAPIを活用し、都道府県別の総人口推移を可視化するSPAを作成する』という課題に取り組んだ経験がありました。その課題がフロントエンドを学習するうえで必要な基本機能と外部API連携を学ぶ機会になり、CRUDシステムと同じくらい学習として適切だと感じたため、今回はReactおよびTypeScriptの学習を目的として、個人開発を行いました。",
          ],
        },
        {
          title: "【使用技術・ツール】",
          content: [
            "### 言語/ツール",
            "HTML/CSS(SCSS), React, TypeScript",
            "### 技術選定",
            "ReactおよびTypeScriptの学習のため",
          ],
        },
        {
          title: "【開発プロセス・自分の役割】",
          content: [
            "本プロジェクトは、個人で開発を進めました。開発にあたり、特に以下の2点を意識しました。",
            "## 1. これまでの知見を活かすこと",
            "フロントエンドエンジニアとしての経験を活かし、GitHubのIssue管理・PRの運用や、HTML/CSSにおいてはレスポンシブデザインの実装およびFLOCSSに基づいたCSS設計を意識して開発を行いました。",
            "## 2. コーディング代行としてChatGPTを使用しないこと",
            "これまでChatGPTを活用しながら開発を進めることが多かったため、単なる知識習得だけでなく、コードの実装そのものを依存してしまう場面がありました。しかし、その結果として技術の理解が浅くなり、他のメンバーへの説明が難しくなることも課題として感じていました。",
            "そこで、本プロジェクトではChatGPTを補助ツールとしてではなく、自分の知識・スキルでコードを実装することを徹底しました。",
          ],
        },
        {
          title: "【プロジェクトを通した学び】",
          content: [
            "本プロジェクトを通じて、特に『型定義の重要性』に対する意識が大きく変わりました。",
            "以前は、型定義を行うことでコード量が増え、開発コストがかかると考えていました。しかし、実際にアプリを開発する中で、本来意図していない型のデータを扱おうとする場面が何度かあり、そのたびに型エラーが誤りを指摘してくれました。",
            "もしチーム開発でこのようなミスが頻発すると、レビューや修正の手間が増える可能性が高くなります。そうしたリスクを考えると、型定義は単なるコストではなく、長期的な視点で見たときに『投資』と捉えるべきだと学びました。",
          ],
        },
        {
          title: "【ドキュメントおよび参考資料】",
          content: ["- [Chart.js](https://www.chartjs.org/)"],
        },
      ],
      demoUrl: "https://population-trend-graph-app.vercel.app/",
      repoUrl: "https://github.com/Kazu-K0032/population-trend-graph-app",
    },
  },
  {
    id: "script-output-system",
    title: "【あにまんch】台本出力システム",
    description:
      "動画制作の自動化を目的に、掲示板サイト「あにまんch」のスレッドコメントを動画編集ツール「ゆっくりムービーメーカー(YMM)」用の台本形式に変換し、スプレッドシートへ出力するシステムを開発しました。",
    url: "https://docs.google.com/spreadsheets/d/1qQYZ1AvQwvACqRvZFx3LaFvfr0kbPzDPFwyqpP3SBAU/edit?gid=1609864189#gid=1609864189",
    publishedAt: "2024/07/01",
    thumbnailUrl: "/common/scriptOutputSystem.svg",
    tags: ["Google Apps Script", "JavaScript", "スプレッドシート"],
    features: [
      "スレッドコメントの自動取得",
      "YMM台本形式への変換",
      "スプレッドシートへの自動出力",
    ],
    otherSite: [
      {
        siteTtl: "GAS Stand",
        siteIconPath: "/icon/icon_gasStand.svg",
        siteUrl: "https://gas-stand.jp/mypage/products/149",
      },
    ],
    modal: {
      images: ["/common/scriptOutputSystem.svg"],
      pages: [
        {
          title: "【プロジェクト概要・開発背景】",
          content: [
            "本プロジェクトでは、掲示板サイト「あにまんch」のスレッドコメントを、動画編集ツール「ゆっくりムービーメーカー(YMM)」用の台本形式に変換し、スプレッドシートへ出力するシステムを開発しました。",
            "趣味でYouTubeの動画制作を行っており、制作プロセスの一部を自動化したいと考え開発に至りました。",
            "",
            "※あにまんch: アニメ・漫画の感想や意見を共有する掲示板サイト",
            "※ゆっくりムービーメーカー(YMM): 動画作成支援ツール",
          ],
        },
        {
          title: "【使用技術・ツール】",
          content: [
            "### 言語",
            "",
            "JavaScript",
            "",
            "### ツール",
            "",
            "スプレッドシート, Google Apps Script, Git/GitHub",
            "",
            "### 技術選定",
            "",
            "開発当初はGASを頻繁に使用しており、GASを使用したプロダクトを作りたいと思い、今回のプロジェクトでも採用しました。",
          ],
        },
        {
          title: "【開発プロセス・自分の役割】",
          content: [
            "本プロジェクトは、すべての開発工程を一人で担当しました。",
            "まず、動画制作の流れをリストアップし、その中でGASを活用できる工程を整理しました。その後、整理した工程に沿って GAS による自動化を進めました。",
          ],
        },
        {
          title: "【プロジェクトを通した学び】",
          content: [
            "本プロジェクトを通じて、コードの整理の重要性を実感しました。",
            "開発当初は、深く考えずにコードを書いていたため、機能追加のたびにコードが冗長化し、結果としてスパゲッティコードになってしまいました。そこで、一度コードを整理し、処理を役割ごとに分けて再構築することで、可読性や保守性の向上につなげることができました。",
          ],
        },
        {
          title: "【ドキュメントおよび参考資料】",
          content: [
            "- [Qiita, 「【Google App Script】Parserライブラリでwebスクレイピングする方法」](https://qiita.com/tk226/items/c806fc2fdff9115d4473)",
          ],
        },
      ],
      demoUrl:
        "https://docs.google.com/spreadsheets/d/1qQYZ1AvQwvACqRvZFx3LaFvfr0kbPzDPFwyqpP3SBAU/",
      repoUrl: "https://github.com/Kazu-K0032/script-output-system",
    },
  },
  {
    id: "administration-table",
    title: "タスク・ID/パスワード管理",
    description: "GoogleスプレッドシートとGASを使った管理表",
    url: "https://docs.google.com/spreadsheets/d/1Xq2VbfydK7L2SKshHiyCtijIy3IGlKcP0Mu20QN_Uyo/",
    publishedAt: "2023/10/01",
    thumbnailUrl: "/common/administrationTable.png",
    tags: ["Google Apps Script", "JavaScript", "スプレッドシート"],
    features: [
      "やることリスト管理",
      "未完了タスクの週次通知（LINE Messaging API）",
      "タスクの平均進捗率を自動計算",
      "月次タスクの進捗をリセット",
      "スプレッドシートの変更履歴を記録",
    ],
    modal: {
      images: ["/common/administrationTable.png"],
      pages: [
        {
          title: "【プロジェクト概要・開発背景】",
          content: [
            "Google Apps Scriptを使用した管理テーブル自動化プロジェクトです。",
            "スプレッドシートの「やることリスト」を管理し、LINE Messaging APIによる通知機能を提供します。",
          ],
        },
        {
          title: "【使用技術・ツール】",
          content: [
            "### 言語",
            "",
            "JavaScript",
            "",
            "### ツール",
            "",
            "スプレッドシート, Google Apps Script, Git/GitHub",
            "",
            "### 技術選定",
            "",
            "開発当初はGASを頻繁に使用していたのと、自分専用のパスワードとタスクの管理表が欲しいと思い採用しました。",
          ],
        },
        {
          title: "【開発プロセス・自分の役割】",
          content: [
            "本プロジェクトは、すべての開発工程を一人で担当しました。",
            "初期は最小機能で実装し、自身で利用しながら必要な機能を反復的に追加していくアプローチを取りました。",
          ],
        },
        {
          title: "【プロジェクトを通した学び】",
          content: [
            "自身の生活を支えるアプリはGASで十分に開発できると実感できた。",
            "今でもこのスプレッドシートは重宝しています。",
          ],
        },
      ],
      demoUrl:
        "https://docs.google.com/spreadsheets/d/1Xq2VbfydK7L2SKshHiyCtijIy3IGlKcP0Mu20QN_Uyo/",
      repoUrl: "https://github.com/Kazu-K0032/administration-table",
    },
  },
  {
    id: "gsread",
    title: "GSRead",
    description:
      "GeekSalonで得た知識を、コースの枠を超えて共有できるアプリ。\nVue.jsとFirebaseを使用して開発しました。",
    url: "https://team3-sky.web.app",
    publishedAt: "2022/06/30",
    thumbnailUrl: "/common/gsread.svg",
    tags: ["Vue.js", "Firebase", "SCSS", "JavaScript"],
    features: [
      "コース別の記事投稿・閲覧機能",
      "ユーザー認証機能",
      "レスポンシブデザイン対応",
    ],
    modal: {
      images: ["/common/gsread.svg"],
      pages: [
        {
          title: "【プロジェクト概要・開発背景】",
          content: [
            "[GeekSalon](https://geek-salon.com/)で得た知識を、コースの枠を超えて共有できるアプリを開発しました。",
            "",
            "当初はGeekSalonに参加しており、授業の一環として開発しました。プロダクトを通じ、自身の所属するコースの垣根を越えて知識の共有ができるようにしたいと考え、自身のコースで学習したVue.jsおよびFirebaseを使用して開発しました。",
          ],
        },
        {
          title: "【使用技術・ツール】",
          content: [
            "### 言語",
            "",
            "HTML/CSS(SCSS), JavaScript(Vue.js)",
            "",
            "### ツール",
            "",
            "Firebase, Git/GitHub",
            "",
            "### 技術選定",
            "",
            "GeekSalon受講時に学んだ言語およびツールを活用し、実践的な開発経験を積むことを目的としました。",
          ],
        },
        {
          title: "【開発プロセス・自分の役割】",
          content: [
            "開発は私を含めた3名のチームで進め、GeekSalonのメンター1名にサポートいただきました。",
            "開発期間は1ヶ月で、週2回のDiscordミーティングを通じて、Notionを活用しながら課題や機能要件を整理しました。",
            "",
            "私はチームリーダーとして、メンバーの稼働時間を管理し、タスクの振り分けを担当しました。",
            "",
            "チーム開発終了後には、サイトの改修作業を実施しました。",
            "改修の際には、SCSSの導入やIssue/PRを活用した開発を行い、エラーやバグの修正、UI/UXを考慮した機能の追加を行いました。",
          ],
        },
        {
          title: "【プロジェクトを通した学び】",
          content: [
            "要件定義から開発、デプロイまでの一連の流れを経験することで、開発プロセス全体の理解を深めることができました。",
          ],
        },
        {
          title: "【ドキュメントおよび参考資料】",
          content: ["特になし"],
        },
      ],
      demoUrl: "https://team3-sky.web.app",
      repoUrl: "https://github.com/webex14-team-3/sky-app?tab=readme-ov-file",
    },
  },
];

/**
 * ページ先頭に表示されるプロダクト画像にpriorityを設定する数
 * @see https://nextjs-ja-translation-docs.vercel.app/docs/basic-features/image-optimization#priority
 */
export const TOP_PRIORITY_IMAGE_COUNT = 3;
