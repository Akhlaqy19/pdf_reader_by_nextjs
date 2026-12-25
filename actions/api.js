// REST API helpers for the Rafed book service.
// https://core.rafed.net/api/rest/v1/book/[bookId]
// https://core.rafed.net/api/rest/v1/book/pages/[bookId]/[startPage]/[limitPage]

import axios from "axios";

const BASE_URL = "https://core.rafed.net/api/rest/v1";

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: { Accept: "application/json" },
});

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// The public API occasionally resets connections or responds slowly.
// Retry idempotent GET requests once on network errors / 5xx responses.
const requestWithRetry = async (config, retries = 1) => {
  let lastError;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await api.request(config);
    } catch (error) {
      lastError = error;
      const status = error?.response?.status;
      const retryable = !status || status >= 500 || status === 429;
      if (attempt === retries || !retryable) break;
      // eslint-disable-next-line no-await-in-loop
      await sleep(700 * (attempt + 1));
    }
  }

  throw lastError;
};

// دریافت اطلاعات کتاب
export const getBookInfo = async (bookId) => {
  try {
    const response = await requestWithRetry({
      method: "get",
      url: `/book/${encodeURIComponent(bookId)}`,
    });
    return response.data;
  } catch (error) {
    throw new Error(`خطا در دریافت اطلاعات کتاب: ${error.message}`);
  }
};

// دریافت صفحات کتاب با pagination
export const getBookPages = async (bookId, startPage = 1, limitPage = 20) => {
  try {
    const response = await requestWithRetry({
      method: "get",
      url: `/book/pages/${encodeURIComponent(bookId)}/${encodeURIComponent(
        startPage
      )}/${encodeURIComponent(limitPage)}`,
    });
    return response.data;
  } catch (error) {
    throw new Error(`خطا در دریافت صفحات کتاب: ${error.message}`);
  }
};

// دانلود کتاب
export const downloadBook = async (bookId, type = "pdf") => {
  try {
    const response = await requestWithRetry({
      method: "get",
      url: `/book/${encodeURIComponent(bookId)}/download?type=${encodeURIComponent(
        type
      )}`,
      responseType: "blob",
    });
    return response.data;
  } catch (error) {
    throw new Error(`خطا در دانلود کتاب: ${error.message}`);
  }
};

// ترکیب اطلاعات کتاب و صفحات
export const getCompleteBookData = async (
  bookId,
  startPage = 1,
  limitPage = 10
) => {
  try {
    const [bookInfo, bookPages] = await Promise.all([
      getBookInfo(bookId),
      getBookPages(bookId, startPage, limitPage),
    ]);

    return {
      info: bookInfo,
      pages: bookPages,
      currentPage: startPage,
      totalPages: bookInfo?.data?.pages || 0,
    };
  } catch (error) {
    throw new Error(`خطا در دریافت اطلاعات کامل کتاب: ${error.message}`);
  }
};
