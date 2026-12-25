"use client";

import React, {
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import PageContent from "@/components/PageContent";
import { useParams } from "next/navigation";
import { PageContext } from "@/contexts/main";
import { getBookPages } from "@/actions/api";
import { convertArabicToEnglish } from "@/utils/numberConverter";

const RANGE_SIZE = 20;
const MAX_RANGES = 3;
const BASE_PAGE_WIDTH = 880; // 55rem
const HEADER_OFFSET = 80; // fixed toolbar (64px) + breathing room

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const rangeStartForPage = (page) =>
  Math.floor((Math.max(1, page) - 1) / RANGE_SIZE) * RANGE_SIZE + 1;

const rangeKeyForStart = (start) => `${start}-${start + RANGE_SIZE - 1}`;
const rangeKeyForPage = (page) => rangeKeyForStart(rangeStartForPage(page));

const cleanPageData = (raw) =>
  String(raw || "")
    .replace(/<!DOCTYPE[^>]*>/gi, "")
    .replace(/<\/?(html|body|head)[^>]*>/gi, "")
    .trim();

/**
 * Page renderer.
 *
 * Zoom is implemented with the CSS `zoom` property instead of a transform +
 * manual body-height hack. This keeps the document height, scrollbars and
 * scroll position correct at every zoom level.
 */
export default function PageWrapper({ totalPages = 0 }) {
  const { currentPage, setCurrentPage, zoom, isShowAllPages } =
    useContext(PageContext);

  const params = useParams();
  const bookId = params?.id;

  const [renderPages, setRenderPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const pageRefs = useRef({});
  const rangeCacheRef = useRef(new Map());
  const pagesMapRef = useRef(new Map());
  const currentRangeKeyRef = useRef(null);
  const renderPagesRef = useRef([]);
  const initializedBookRef = useRef(null);
  const currentPageRef = useRef(currentPage);
  const isShowAllPagesRef = useRef(isShowAllPages);
  const totalPagesRef = useRef(totalPages);
  const skipPageEffectRef = useRef(null);
  const scrollDrivenPageRef = useRef(null);
  const suppressScrollSyncUntilRef = useRef(0);
  const navigationTokenRef = useRef(0);
  const containerRef = useRef(null);
  const layoutAnchorRef = useRef(null);

  const [containerWidth, setContainerWidth] = useState(0);

  useEffect(() => {
    currentPageRef.current = currentPage;
  }, [currentPage]);

  useEffect(() => {
    isShowAllPagesRef.current = isShowAllPages;
  }, [isShowAllPages]);

  useEffect(() => {
    totalPagesRef.current = totalPages;
  }, [totalPages]);

  const clampPage = useCallback((page) => {
    const max = Number(totalPagesRef.current) || 0;
    let p = parseInt(convertArabicToEnglish(page), 10);
    if (!Number.isFinite(p) || p < 1) p = 1;
    if (max > 0) p = Math.min(max, p);
    return p;
  }, []);

  const applyRenderPages = useCallback((pages) => {
    renderPagesRef.current = pages;
    setRenderPages(pages);
  }, []);

  const fetchRange = useCallback(
    async (startPage) => {
      setLoading(true);
      try {
        const response = await getBookPages(bookId, startPage, RANGE_SIZE);
        const pages = Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response)
            ? response
            : [];

        pages.forEach((page) => {
          if (page && page.page_number !== undefined) {
            pagesMapRef.current.set(Number(page.page_number), page);
          }
        });

        return pages;
      } finally {
        setLoading(false);
      }
    },
    [bookId]
  );

  const ensureRange = useCallback(
    async (page) => {
      const key = rangeKeyForPage(page);
      const start = rangeStartForPage(page);
      const cache = rangeCacheRef.current;

      if (cache.has(key)) {
        const entry = cache.get(key);
        entry.lastUsed = Date.now();
        return entry.pages;
      }

      const pages = await fetchRange(start);
      cache.set(key, { pages, lastUsed: Date.now() });

      while (cache.size > MAX_RANGES) {
        let lruKey = null;
        let lruTime = Infinity;
        for (const [k, v] of cache.entries()) {
          if (v.lastUsed < lruTime) {
            lruTime = v.lastUsed;
            lruKey = k;
          }
        }
        if (lruKey && lruKey !== key) cache.delete(lruKey);
        else break;
      }

      return pages;
    },
    [fetchRange]
  );

  const renderForPage = useCallback(
    async (page) => {
      const pages = await ensureRange(page);
      const pageNumber = Number(page);

      if (isShowAllPagesRef.current) {
        const key = rangeKeyForPage(pageNumber);
        if (
          currentRangeKeyRef.current !== key ||
          renderPagesRef.current.length === 0
        ) {
          // Drop references to the previously rendered mode/range so that
          // callers waiting for a page element (scrollWhenReady) wait for
          // the new DOM instead of measuring a stale element that is about
          // to be unmounted.
          pageRefs.current = {};
          currentRangeKeyRef.current = key;
          applyRenderPages(pages);
        }
      } else {
        if (currentRangeKeyRef.current !== null) {
          pageRefs.current = {};
        }
        currentRangeKeyRef.current = null;
        const single = pagesMapRef.current.get(pageNumber);
        applyRenderPages(single ? [single] : []);
      }

      return pages;
    },
    [ensureRange, applyRenderPages]
  );

  const scrollWhenReady = useCallback(async (page, { smooth, token } = {}) => {
    suppressScrollSyncUntilRef.current = Date.now() + (smooth ? 900 : 150);

    const startedAt = Date.now();
    let el = null;
    while (Date.now() - startedAt < 2500) {
      if (token !== undefined && navigationTokenRef.current !== token) {
        return false;
      }
      el = pageRefs.current[page];
      if (el) break;
      // eslint-disable-next-line no-await-in-loop
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }

    if (!el) return false;

    const top =
      el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
    const targetTop = Math.max(0, top);
    const distance = Math.abs(targetTop - window.scrollY);
    const useSmooth = Boolean(smooth) && distance <= window.innerHeight * 2.5;
    const suppressMs = useSmooth ? 1000 : 150;

    suppressScrollSyncUntilRef.current = Date.now() + suppressMs;

    window.scrollTo({
      top: targetTop,
      behavior: useSmooth ? "smooth" : "auto",
    });

    if (useSmooth) await delay(320);
    return true;
  }, []);

  const navigateToPage = useCallback(
    async (page, { smooth = true, updateContext = true, token } = {}) => {
      if (!bookId || initializedBookRef.current !== bookId) return;

      const target = clampPage(page);
      const myToken = token ?? ++navigationTokenRef.current;

      try {
        await renderForPage(target);
        if (myToken !== navigationTokenRef.current) return;

        setError(null);

        if (updateContext && currentPageRef.current !== target) {
          skipPageEffectRef.current = target;
          currentPageRef.current = target;
          setCurrentPage(target);
        }

        window.history.replaceState(
          null,
          "",
          `/book/${bookId}?page=${target}`
        );

        if (isShowAllPagesRef.current) {
          await scrollWhenReady(target, { smooth, token: myToken });
        } else {
          suppressScrollSyncUntilRef.current = Date.now() + 150;
          window.scrollTo({ top: 0, behavior: "auto" });
        }
      } catch (err) {
        console.error("Failed to load book pages:", err);
        if (myToken === navigationTokenRef.current) {
          setError("خطا در بارگذاری صفحات کتاب");
        }
      }
    },
    [bookId, clampPage, renderForPage, scrollWhenReady, setCurrentPage]
  );

  // Expose a small navigation API for toolbar/menu components.
  const goToRef = useRef(null);
  goToRef.current = async (page) => {
    await navigateToPage(page, { smooth: true, updateContext: true });
  };

  useEffect(() => {
    window.pdfNavigator = window.pdfNavigator || {};
    const handler = (page) => goToRef.current?.(page);
    window.pdfNavigator.goTo = handler;

    return () => {
      if (window.pdfNavigator?.goTo === handler) {
        delete window.pdfNavigator.goTo;
      }
    };
  }, []);

  // ---------- initialization when the book changes ----------
  useEffect(() => {
    if (!bookId) return;

    let cancelled = false;
    const token = ++navigationTokenRef.current;

    initializedBookRef.current = null;
    rangeCacheRef.current = new Map();
    pagesMapRef.current = new Map();
    pageRefs.current = {};
    currentRangeKeyRef.current = null;
    renderPagesRef.current = [];
    skipPageEffectRef.current = null;
    scrollDrivenPageRef.current = null;
    setRenderPages([]);
    setError(null);
    setLoading(true);

    const initialize = async () => {
      let initial = 1;
      try {
        const queryPage = new URLSearchParams(window.location.search).get(
          "page"
        );
        const parsed = parseInt(convertArabicToEnglish(queryPage ?? ""), 10);
        if (Number.isFinite(parsed) && parsed > 0) initial = parsed;
      } catch {
        // ignore malformed query string
      }

      initial = clampPage(initial);

      try {
        const pages = await ensureRange(initial);
        if (cancelled || navigationTokenRef.current !== token) return;

        if (isShowAllPagesRef.current) {
          currentRangeKeyRef.current = rangeKeyForPage(initial);
          applyRenderPages(pages);
        } else {
          currentRangeKeyRef.current = null;
          const single = pagesMapRef.current.get(initial);
          applyRenderPages(single ? [single] : []);
        }

        initializedBookRef.current = bookId;

        const previousPage = currentPageRef.current;
        currentPageRef.current = initial;
        if (previousPage !== initial) {
          skipPageEffectRef.current = initial;
          setCurrentPage(initial);
        } else {
          skipPageEffectRef.current = null;
        }

        window.history.replaceState(null, "", `/book/${bookId}?page=${initial}`);
        setLoading(false);

        if (isShowAllPagesRef.current) {
          await scrollWhenReady(initial, { smooth: false, token });
        } else {
          window.scrollTo({ top: 0, behavior: "auto" });
        }
      } catch (err) {
        console.error("Failed to initialize book pages:", err);
        if (!cancelled && navigationTokenRef.current === token) {
          setError("خطا در بارگذاری صفحات کتاب");
          setLoading(false);
        }
      }
    };

    initialize();

    return () => {
      cancelled = true;
    };
  }, [
    bookId,
    clampPage,
    ensureRange,
    applyRenderPages,
    scrollWhenReady,
    setCurrentPage,
  ]);

  // ---------- react to page / view-mode changes ----------
  useEffect(() => {
    if (!bookId || initializedBookRef.current !== bookId) return;

    if (skipPageEffectRef.current !== null) {
      const skippedPage = skipPageEffectRef.current;
      skipPageEffectRef.current = null;
      if (skippedPage === currentPage) return;
    }

    // Page changes caused by scrolling inside the all-pages view
    // must not trigger another scroll back to the page top.
    if (scrollDrivenPageRef.current === currentPage) {
      scrollDrivenPageRef.current = null;
      return;
    }

    navigateToPage(currentPage, { smooth: true, updateContext: false });
  }, [currentPage, isShowAllPages, bookId, navigateToPage]);

  // ---------- track the visible page while scrolling (all-pages view) ----------
  useEffect(() => {
    if (!isShowAllPages) return;

    let rafId = null;

    const onScroll = () => {
      if (Date.now() < suppressScrollSyncUntilRef.current) return;
      if (rafId) cancelAnimationFrame(rafId);

      rafId = requestAnimationFrame(() => {
        rafId = null;
        const pages = renderPagesRef.current;
        if (!pages.length) return;

        const viewportCenter = window.innerHeight / 2;
        let bestPage = null;
        let bestDistance = Infinity;

        for (const page of pages) {
          const el = pageRefs.current[page.page_number];
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          const distance = Math.abs(rect.top + rect.height / 2 - viewportCenter);
          if (distance < bestDistance) {
            bestDistance = distance;
            bestPage = page.page_number;
          }
        }

        const current = currentPageRef.current;
        if (bestPage && bestPage !== current) {
          scrollDrivenPageRef.current = bestPage;
          currentPageRef.current = bestPage;
          setCurrentPage(bestPage);
          if (bookId) {
            window.history.replaceState(
              null,
              "",
              `/book/${bookId}?page=${bestPage}`
            );
          }
        }
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isShowAllPages, bookId, setCurrentPage]);

  // ---------- measure available width for responsive zoom ----------
  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const measure = () => {
      const width = Math.floor(el.clientWidth);
      setContainerWidth((prev) => (prev !== width ? width : prev));
    };

    measure();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(measure);
      observer.observe(el);
      return () => observer.disconnect();
    }

    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // ---------- keep the current page anchored when zoom/width changes ----------
  useLayoutEffect(() => {
    const anchor = layoutAnchorRef.current;
    if (anchor) {
      const el = pageRefs.current[anchor.page];
      if (el) {
        const newTop = el.getBoundingClientRect().top;
        const delta = newTop - anchor.top;
        if (Math.abs(delta) > 0.5) {
          suppressScrollSyncUntilRef.current = Date.now() + 150;
          window.scrollBy(0, delta);
        }
      }
      layoutAnchorRef.current = null;
    }

    return () => {
      const page = currentPageRef.current;
      const el = pageRefs.current[page];
      if (el) {
        layoutAnchorRef.current = { page, top: el.getBoundingClientRect().top };
      }
    };
  }, [zoom, containerWidth, isShowAllPages, renderPages]);

  // ---------- cleanup on unmount ----------
  useEffect(() => {
    return () => {
      if (window.pdfNavigator && window.pdfNavigator.goTo) {
        delete window.pdfNavigator.goTo;
      }
    };
  }, []);

  const scale = clamp((Number(zoom) || 100) / 100, 0.5, 2);
  const measured = containerWidth > 0;
  // At 100% the page fits the available width. Zooming in enlarges the page
  // beyond the viewport (the reader scrolls horizontally), zooming out shrinks
  // it below the available width.
  const baseVisualWidth = measured
    ? Math.min(BASE_PAGE_WIDTH, containerWidth)
    : BASE_PAGE_WIDTH;

  const wrapperStyle = measured
    ? { zoom: scale, width: `${baseVisualWidth}px`, maxWidth: "none" }
    : { width: "100%", maxWidth: `${BASE_PAGE_WIDTH}px` };

  const singlePage =
    !isShowAllPages &&
    renderPages[0] &&
    Number(renderPages[0].page_number) === Number(currentPage)
      ? renderPages[0]
      : null;

  const LoadingState = () => (
    <div className="flex w-full justify-center py-20">
      <span className="text-lg text-gray-700 dark:text-gray-200">
        در حال بارگذاری...
      </span>
    </div>
  );

  const EmptyState = () => (
    <div className="flex w-full justify-center py-20">
      <span className="text-lg text-gray-700 dark:text-gray-200">
        صفحه‌ای برای نمایش یافت نشد
      </span>
    </div>
  );

  const ErrorState = () => (
    <div className="flex w-full flex-col items-center justify-center gap-4 py-20">
      <span className="text-lg text-red-600">{error}</span>
      <button
        type="button"
        onClick={() =>
          navigateToPage(currentPage, { smooth: false, updateContext: false })
        }
        className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
      >
        تلاش مجدد
      </button>
    </div>
  );

  let body;

  if (error) {
    body = <ErrorState />;
  } else if (isShowAllPages) {
    if (renderPages.length > 0) {
      body = renderPages.map((page) => {
        const pageNumber = Number(page.page_number);
        const content = cleanPageData(page.page_data || "");
        return (
          <div
            key={`${bookId}-${pageNumber}`}
            ref={(el) => {
              if (el) pageRefs.current[pageNumber] = el;
              else delete pageRefs.current[pageNumber];
            }}
            data-page={pageNumber}
            className="mb-10"
          >
            <PageContent content={content} image={page.page_image} />
          </div>
        );
      });
    } else {
      body = loading ? <LoadingState /> : <EmptyState />;
    }
  } else if (singlePage) {
    const pageNumber = Number(singlePage.page_number);
    body = (
      <div
        key={`${bookId}-${pageNumber}-single`}
        ref={(el) => {
          if (el) pageRefs.current[pageNumber] = el;
          else delete pageRefs.current[pageNumber];
        }}
        data-page={pageNumber}
      >
        <PageContent
          content={cleanPageData(singlePage.page_data || "")}
          image={singlePage.page_image}
        />
      </div>
    );
  } else {
    body = loading ? <LoadingState /> : <EmptyState />;
  }

  return (
    <div className="w-full px-3 pt-6 sm:px-6">
      <div
        ref={containerRef}
        className="mx-auto w-full overflow-x-auto scrollbar-thin"
      >
        <div id="wrapper" className="mx-auto origin-top" style={wrapperStyle}>
          {body}
        </div>
      </div>
    </div>
  );
}
