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
});
