"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Logo from "@/public/icons/logo.svg";
import {
  convertArabicToEnglish,
  convertEnglishToArabic,
} from "@/utils/numberConverter";

const SAMPLE_BOOKS = [
  { id: 292, label: "وسائل الشیعة - جلد ۴" },
  { id: 280, label: "وسائل الشیعة - جلد ۱" },
  { id: 283, label: "وسائل الشیعة - جلد ۲" },
  { id: 291, label: "وسائل الشیعة - جلد ۳" },
];

export default function Home() {
  const router = useRouter();
  const [bookId, setBookId] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanId = convertArabicToEnglish(bookId).trim();

    if (!/^\d+$/.test(cleanId) || Number(cleanId) < 1) {
      setError("شناسه کتاب باید یک عدد مثبت باشد.");
      return;
    }

    setError("");
    router.push(`/book/${cleanId}`);
  };

  return (
    <main className="flex min-h-screen w-full items-center justify-center px-4 py-10">
      <div className="w-full max-w-xl rounded-3xl border border-gray-200 bg-white/95 p-8 shadow-xl backdrop-blur dark:border-gray-700 dark:bg-gray-800/95">
        <div className="mb-6 flex items-center gap-4">
          <Logo className="h-12 w-12 fill-[#484C52] dark:fill-gray-50" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              کتابخوان PDF رافد
            </h1>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
              متن یا تصویر صفحات کتاب را با قابلیت جستجو، تغییر بزرگنمایی و حالت مطالعه‌ی پیوسته بخوانید.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <label
            htmlFor="book-id"
            className="block text-sm font-medium text-gray-700 dark:text-gray-200"
          >
            شناسه کتاب
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="book-id"
              type="text"
              inputMode="numeric"
              value={bookId}
              onChange={(e) => setBookId(e.target.value)}
              placeholder="مثلاً ۲۹۲"
              className="h-11 flex-1 rounded-xl border border-gray-300 bg-white px-4 text-right text-gray-900 outline-none focus:border-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
            />
            <button
              type="submit"
              className="h-11 rounded-xl bg-blue-600 px-6 font-semibold text-white transition-colors hover:bg-blue-700"
            >
              باز کردن کتاب
            </button>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
        </form>

        <div className="mt-8 border-t border-gray-200 pt-5 dark:border-gray-700">
          <h2 className="mb-3 text-sm font-semibold text-gray-700 dark:text-gray-200">
            نمونه‌های آماده
          </h2>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {SAMPLE_BOOKS.map((book) => (
              <li key={book.id}>
                <Link
                  href={`/book/${book.id}`}
                  className="flex items-center justify-between rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-800 transition-colors hover:bg-blue-50 dark:bg-gray-700/60 dark:text-gray-100 dark:hover:bg-gray-700"
                >
                  <span>{book.label}</span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    #{convertEnglishToArabic(book.id)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  );
}
