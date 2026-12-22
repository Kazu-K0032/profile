import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  cacheArticles,
  fetchQiitaArticles,
  getCachedArticles,
} from "@/lib/qiita";

// 読み込み元の定数はフォントの読み込みを含み、Next.js の外では動かないため、要る値だけに差し替える
vi.mock("@/constants/globals.constants", () => ({ STORAGE_KEY: "test-key" }));

/** 保存領域を止めているブラウザと同じように、読み書きのたびに例外を投げる */
const blockedStorage = {
  getItem: () => {
    throw new DOMException("blocked", "SecurityError");
  },
  setItem: () => {
    throw new DOMException("blocked", "SecurityError");
  },
};

describe("保存領域が使えないブラウザ", () => {
  beforeEach(() => {
    vi.stubGlobal("sessionStorage", blockedStorage);
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  it("キャッシュの読み出しは null を返す", () => {
    expect(getCachedArticles()).toBeNull();
  });

  it("キャッシュの保存は例外を投げない", () => {
    expect(() => cacheArticles([])).not.toThrow();
  });
});

describe("fetchQiitaArticles の打ち切り", () => {
  // サーバーの打ち切り（10 秒）より長くしないと、サーバーが返すエラーの内容を受け取れない
  it("/api/qiita を、15 秒で打ち切る指定で呼ぶ", async () => {
    const timeoutSpy = vi.spyOn(AbortSignal, "timeout");
    const fetchMock = vi.fn(async () => Response.json([]));
    vi.stubGlobal("fetch", fetchMock);

    await fetchQiitaArticles();

    expect(timeoutSpy).toHaveBeenCalledExactlyOnceWith(15_000);
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith("/api/qiita", {
      signal: timeoutSpy.mock.results[0].value,
    });
  });
});

describe("fetchQiitaArticles の失敗", () => {
  it("通信の失敗は、日本語の文言にする", async () => {
    vi.stubGlobal("fetch", () => Promise.reject(new TypeError("fetch failed")));

    await expect(fetchQiitaArticles()).rejects.toThrow(
      "記事の取得に失敗しました"
    );
  });

  it("JSON でない応答は、日本語の文言にする", async () => {
    vi.stubGlobal(
      "fetch",
      async () => new Response("<html></html>", { status: 504 })
    );

    await expect(fetchQiitaArticles()).rejects.toThrow(
      "記事の取得に失敗しました"
    );
  });

  it("サーバーが返したエラーの文言は、そのまま使う", async () => {
    vi.stubGlobal("fetch", async () =>
      Response.json(
        { error: "Qiita APIの呼び出しに失敗しました" },
        { status: 502 }
      )
    );

    await expect(fetchQiitaArticles()).rejects.toThrow(
      "Qiita APIの呼び出しに失敗しました"
    );
  });

  it.each([
    { name: "文字列でない", body: { error: { code: "timeout" } } },
    { name: "空の", body: { error: "" } },
    { name: "項目ごと無い", body: null },
  ])("エラーの文言が$nameときは、既定の文言にする", async ({ body }) => {
    vi.stubGlobal("fetch", async () => Response.json(body, { status: 502 }));

    await expect(fetchQiitaArticles()).rejects.toThrow(
      /^記事の取得に失敗しました$/
    );
  });
});

describe("検証を通った値だけを返す", () => {
  const article = {
    id: "abc123",
    created_at: "2025-01-01T00:00:00+09:00",
    url: "https://qiita.com/example/items/abc123",
    title: "テスト用の記事",
    likes_count: 3,
  };
  // スキーマに無い項目。検証を通っていないため、画面へ渡さない
  const received = { ...article, unknownField: "x" };

  it("取得した記事から、スキーマに無い項目を除く", async () => {
    vi.stubGlobal("fetch", async () => Response.json([received]));

    expect(await fetchQiitaArticles()).toEqual([article]);
  });

  it("保存した記事から、スキーマに無い項目を除く", () => {
    vi.stubGlobal("sessionStorage", {
      getItem: () =>
        JSON.stringify({ articles: [received], timestamp: Date.now() }),
    });

    expect(getCachedArticles()).toEqual([article]);
  });
});
