import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/qiita/route";
import { QIITA_API_URL } from "@/constants/qiita.constants";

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
      QIITA_API_URL,
      expect.objectContaining({
        headers: { Authorization: `Bearer ${DUMMY_TOKEN}` },
      })
    );
  });

  // 指定が外れると、アクセスのたびに Qiita を呼び、利用枠を使い切るおそれがある
  it("Qiita API の応答を、サーバーで 1 時間使い回す指定で呼ぶ", async () => {
    fetchMock.mockResolvedValue(Response.json(articles));

    await GET();

    expect(fetchMock).toHaveBeenCalledWith(
      QIITA_API_URL,
      expect.objectContaining({ next: { revalidate: 3600 } })
    );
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

  it("fetch が例外を投げたときも 500 を返す", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));

    const res = await GET();

    expect(res.status).toBe(500);
  });

  it("エラーのレスポンスに、トークンや内部の詳細を含めない", async () => {
    fetchMock.mockRejectedValue(new Error(`token=${DUMMY_TOKEN} は無効`));

    const res = await GET();

    expect(JSON.stringify(await res.json())).not.toContain(DUMMY_TOKEN);
  });
});
