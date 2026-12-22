import { useEffect, useState, useCallback, useMemo } from "react";
import { NAVIGATION_TABS } from "@/constants/globals.constants";
import {
  fetchQiitaArticles,
  getCachedArticles,
  cacheArticles,
} from "@/lib/qiita";
import type { QiitaArticle } from "@/schemas/qiita.schemas";
import { PAGINATION_CONSTANTS } from "./Notes.constants";
import type { SortOption } from "./Notes.types";
import {
  sortArticles,
  getCurrentPageArticles,
  calculateTotalPages,
  getNextLoadingText,
  getErrorMessage,
} from "./Notes.utils";

export const useNotes = () => {
  // Qiita記事
  const [articles, setArticles] = useState<QiitaArticle[]>([]);
  // ロード状態。取得する前に「0 件」と表示しないため、読み込み中から始める
  const [isLoading, setIsLoading] = useState(true);
  // ロードテキスト
  const [loadingText, setLoadingText] = useState(".");
  // 現在のページ
  const [currentPage, setCurrentPage] = useState(1);
  // エラー
  const [error, setError] = useState<string | null>(null);
  // ソートオプション
  const [sortOption, setSortOption] = useState<SortOption>("likes_count");

  /**
   * Qiita記事を取得する
   */
  const fetchQiitaData = useCallback(async () => {
    try {
      setError(null);
      const data = await fetchQiitaArticles();
      setArticles(data);
      cacheArticles(data);
    } catch (error) {
      console.error(error);
      setError(getErrorMessage(error));
      setArticles([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Qiita記事をキャッシュから取得する
   */
  useEffect(() => {
    const cachedArticles = getCachedArticles();
    if (cachedArticles) {
      // sessionStorage キャッシュからの初期復元
      // SSR では sessionStorage が無く useState 初期値で扱えないため effect 内で同期
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setArticles(cachedArticles);
      setIsLoading(false);
      return;
    }

    fetchQiitaData();
  }, [fetchQiitaData]);

  /**
   * ロードテキストを更新する
   */
  useEffect(() => {
    let intervalId: NodeJS.Timeout;

    if (isLoading) {
      intervalId = setInterval(() => {
        setLoadingText((prev) => getNextLoadingText(prev));
      }, PAGINATION_CONSTANTS.LOADING_INTERVAL);
    }

    return () => {
      clearInterval(intervalId);
    };
  }, [isLoading]);

  // ソートされた記事を取得
  const sortedArticles = useMemo(() => {
    return sortArticles(articles, sortOption);
  }, [articles, sortOption]);

  const articlesPerPage = PAGINATION_CONSTANTS.ARTICLES_PER_PAGE;
  const totalPages = calculateTotalPages(
    sortedArticles.length,
    articlesPerPage
  );
  const currentArticles = getCurrentPageArticles(
    sortedArticles,
    currentPage,
    articlesPerPage
  );

  /**
   * 取得に失敗した後に、もう一度取得する
   */
  const handleRetry = () => {
    setIsLoading(true);
    fetchQiitaData();
  };

  /**
   * 並び順を変える。新しい並びを先頭から見せるため、1 ページ目に戻す
   * @param {SortOption} option - 選ばれた並び順
   */
  const handleSortChange = (option: SortOption) => {
    setSortOption(option);
    setCurrentPage(1);
  };

  /**
   * 前のページに移動する
   */
  const handlePrevPage = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  };

  /**
   * 次のページに移動する
   */
  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  };

  const notesTab = NAVIGATION_TABS.find((tab) => tab.key === "Notes");
  const mainTitle = notesTab?.title || "Notes";
  const subTitle = notesTab?.subtitle || "技術記事一覧";

  return {
    mainTitle,
    subTitle,
    articles,
    isLoading,
    loadingText,
    currentPage,
    error,
    currentArticles,
    totalPages,
    sortOption,
    handleSortChange,
    handlePrevPage,
    handleNextPage,
    handleRetry,
  };
};
