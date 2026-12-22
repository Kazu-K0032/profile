import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/qiita/route";
import { QIITA_API_URL } from "@/constants/qiita.constants";

// unstable_cache は Next.js の実行環境が要るため、包まずに呼ぶ形へ差し替える。指定は呼び出しの記録で確かめる
const { unstableCacheMock } = vi.hoisted(() => ({
  unstableCacheMock: vi.fn(
    (callback: () => unknown, _keyParts: string[], _options: object) => callback
  ),
}));
vi.mock("next/cache", () => ({ unstable_cache: unstableCacheMock }));

// 本物のトークンは使わない。値は検証を通すためだけのダミー
const DUMMY_TOKEN = "dummy-qiita-token";

// Qiita API の応答を模した、テスト用の固定データ
const articles = [
  {
    id: "abc123",
    created_at: "2025-01-01T00:00:00+09:00",
    url: "https://qiita.com/example/items/abc123",
    title: "テスト用の記事 1",
    likes_count: 3,
    private: false,
  },
  {
    id: "def456",
    created_at: "2025-02-01T12:00:00+09:00",
    url: "https://qiita.com/example/items/def456",
    title: "テスト用の記事 2",
    private: false,
  },
];

// 限定共有など、公開済みでない記事。一覧に出してはいけない
const privateArticle = {
  id: "ghi789",
  created_at: "2025-03-01T00:00:00+09:00",
  url: "https://qiita.com/example/items/ghi789",
  title: "限定共有の記事",
  likes_count: 1,
  private: true,
};

/**
 * 複数ページにまたがる記事を作る
 * @param {number} count - 作る件数
 * @returns id だけが違う記事の配列
 */
const createArticles = (count: number) =>
  Array.from({ length: count }, (_, i) => ({ ...articles[0], id: `id${i}` }));

// 1 ページ目を呼ぶ URL
const FIRST_PAGE_URL = `${QIITA_API_URL}?page=1&per_page=100`;

/** fetch の代わりに使う、固定の応答を返すモック */
const fetchMock = vi.fn();

describe("GET /api/qiita", () => {
  beforeEach(() => {
    // 本物の fetch が呼ばれてネットワークに出ないよう、どのテストでも先に差し替える
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("QIITA_TOKEN", DUMMY_TOKEN);
    // 失敗の経路は console.error を出すため、テストの出力が埋まらないよう黙らせる
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    fetchMock.mockReset();
    vi.unstubAllGlobals();
  });

  it("正常な応答では、site: Qiita を付けた記事の一覧を 200 で返す", async () => {
    fetchMock.mockResolvedValue(Response.json(articles));

    const res = await GET();

    expect(res.status).toBe(200);
    // private はブラウザに返さない
    expect(await res.json()).toEqual(
      articles.map(({ private: _private, ...article }) => ({
        ...article,
        site: "Qiita",
      }))
    );
  });

  it("private が true の記事（限定共有など）は一覧に含めない", async () => {
    fetchMock.mockResolvedValue(
      Response.json([articles[0], privateArticle, articles[1]])
    );

    const res = await GET();
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.map((article: { id: string }) => article.id)).toEqual([
      "abc123",
      "def456",
    ]);
  });

  it("全ての記事が private のときは、空の配列を 200 で返す", async () => {
    fetchMock.mockResolvedValue(Response.json([privateArticle]));

    const res = await GET();

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual([]);
  });

  it("private が無い記事を含む応答は、公開済みと見なさず 502 を返す", async () => {
    const { private: _private, ...withoutPrivate } = articles[0];
    fetchMock.mockResolvedValue(Response.json([withoutPrivate]));

    const res = await GET();

    expect(res.status).toBe(502);
  });

  it("Qiita API を、認証トークン付きで呼ぶ", async () => {
    fetchMock.mockResolvedValue(Response.json(articles));

    await GET();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      FIRST_PAGE_URL,
      expect.objectContaining({
        headers: { Authorization: `Bearer ${DUMMY_TOKEN}` },
      })
    );
  });

  // 指定が外れると、アクセスのたびに Qiita を呼び、利用枠を使い切るおそれがある
  it("検証を通った一覧を、サーバーで 1 時間使い回す指定にする", () => {
    expect(unstableCacheMock).toHaveBeenCalledWith(
      expect.any(Function),
      ["qiita-published-articles"],
      { revalidate: 3600 }
    );
  });

  // 検証の前の応答を保存すると、壊れた応答が 1 時間残る
  it("Qiita の応答そのものは、キャッシュしない指定で呼ぶ", async () => {
    fetchMock.mockResolvedValue(Response.json(articles));

    await GET();

    expect(fetchMock).toHaveBeenCalledWith(
      FIRST_PAGE_URL,
      expect.objectContaining({ cache: "no-store" })
    );
  });

  it.each([
    { count: 101, pages: 2 },
    { count: 201, pages: 3 },
  ])(
    "1 ページの上限を超える記事（$count 件）は、$pages ページ目まで取得して全て返す",
    async ({ count, pages }) => {
      const manyArticles = createArticles(count);
      // 応答の本文は 1 回しか読めないため、呼ばれるたびに作る
      fetchMock.mockImplementation(async (url: string) => {
        const page = Number(new URL(url).searchParams.get("page"));
        return Response.json(manyArticles.slice((page - 1) * 100, page * 100));
      });

      const res = await GET();
      const body = await res.json();

      expect(body.map((article: { id: string }) => article.id)).toEqual(
        manyArticles.map((article) => article.id)
      );
      expect(fetchMock).toHaveBeenCalledTimes(pages);
    }
  );

  // 取れたページだけを返すと、記事の欠けた一覧が 1 時間使い回される
  it("2 ページ目の取得に失敗したときは、1 ページ目だけを返さず 502 を返す", async () => {
    fetchMock
      .mockResolvedValueOnce(Response.json(createArticles(100)))
      .mockResolvedValueOnce(Response.json({}, { status: 500 }));

    const res = await GET();

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({
      error: "Qiita APIの呼び出しに失敗しました",
    });
  });

  // 指定が外れると、Qiita が応答しないときに待ち続ける
  it("Qiita API を、10 秒で打ち切る指定で呼ぶ", async () => {
    const timeoutSpy = vi.spyOn(AbortSignal, "timeout");
    fetchMock.mockResolvedValue(Response.json(articles));

    await GET();

    expect(timeoutSpy).toHaveBeenCalledExactlyOnceWith(10_000);
    expect(fetchMock.mock.calls[0][1].signal).toBe(
      timeoutSpy.mock.results[0].value
    );
  });

  it("Qiita の応答が時間内に返らないときは 502 を返す", async () => {
    fetchMock.mockRejectedValue(new DOMException("timeout", "TimeoutError"));

    const res = await GET();

    expect(res.status).toBe(502);
  });

  it.each([
    { name: "時間切れ", cause: new DOMException("timeout", "TimeoutError") },
    { name: "切断", cause: new TypeError("terminated") },
  ])(
    "本文の受信中の$nameは、応答の不正ではなく取得の失敗として 502 を返す",
    async ({ cause }) => {
      const brokenBody = new ReadableStream({
        start: (controller) => controller.error(cause),
      });
      fetchMock.mockResolvedValue(new Response(brokenBody));

      const res = await GET();

      expect(res.status).toBe(502);
      expect(await res.json()).toEqual({
        error: "Qiita APIの呼び出しに失敗しました",
      });
      // 原因を調べられるよう、元のエラーもログに残す
      expect(console.error).toHaveBeenCalledWith(
        "Qiita API Error:",
        expect.objectContaining({ cause })
      );
    }
  );

  it("応答が JSON でないときは 502 を返す", async () => {
    fetchMock.mockResolvedValue(new Response("<html></html>"));

    const res = await GET();

    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({
      error: "Qiita APIからの応答が不正です",
    });
  });

  it("Qiita API が失敗したとき（res.ok が偽）は 502 を返す", async () => {
    fetchMock.mockResolvedValue(
      Response.json({ message: "Unauthorized" }, { status: 401 })
    );

    const res = await GET();

    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({
      error: "Qiita APIの呼び出しに失敗しました",
    });
  });

  it("応答がスキーマに合わないときは 502 を返す", async () => {
    // url が http(s) でない記事は、スキーマの検証で弾かれる
    fetchMock.mockResolvedValue(
      Response.json([{ ...articles[0], url: "javascript:alert(1)" }])
    );

    const res = await GET();

    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({
      error: "Qiita APIからの応答が不正です",
    });
  });

  it("応答が配列でないときも 502 を返す", async () => {
    fetchMock.mockResolvedValue(Response.json({ items: articles }));

    const res = await GET();

    expect(res.status).toBe(502);
  });

  it("想定外の失敗（QIITA_TOKEN が未設定）のときは 500 を返し、Qiita API を呼ばない", async () => {
    vi.stubEnv("QIITA_TOKEN", undefined);

    const res = await GET();

    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({
      error: "Qiita APIの呼び出しに失敗しました",
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("Qiita に接続できないときは 502 を返し、元のエラーをログに残す", async () => {
    const cause = new TypeError("fetch failed");
    fetchMock.mockRejectedValue(cause);

    const res = await GET();

    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({
      error: "Qiita APIの呼び出しに失敗しました",
    });
    expect(console.error).toHaveBeenCalledWith(
      "Qiita API Error:",
      expect.objectContaining({ cause })
    );
  });

  it("エラーのレスポンスに、トークンや内部の詳細を含めない", async () => {
    fetchMock.mockRejectedValue(new Error(`token=${DUMMY_TOKEN} は無効`));

    const res = await GET();

    expect(JSON.stringify(await res.json())).not.toContain(DUMMY_TOKEN);
  });
});
