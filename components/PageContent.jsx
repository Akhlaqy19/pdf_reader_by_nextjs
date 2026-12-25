"use client";

import React, { useContext, useMemo, useState } from "react";
import Image from "next/image";
import clsx from "clsx";
import { PageContext } from "@/contexts/main";
import { buildArabicSearchRegex } from "@/utils/numberConverter";
import { GrDocumentText } from "react-icons/gr";
import ConvertToImgIcon from "@/public/icons/convert-to-img.svg";

/**
 * Highlight matches in text nodes only. Splitting by tags first prevents
 * the query from corrupting HTML attributes or tag names (e.g. searching
 * for "div" or "class").
 */
const highlightContent = (html, query) => {
  const regex = buildArabicSearchRegex(query, "gi");
  if (!regex) return html;

  return String(html)
    .split(/(<[^>]*>)/g)
    .map((part) => {
      if (!part || part.startsWith("<")) return part;
      return part.replace(
        regex,
        '<mark style="background-color: #fef08a; color: #111827; padding: 1px 2px; border-radius: 3px;">$&</mark>'
      );
    })
    .join("");
};

export default function PageContent({ image, content }) {
  const [pdfMode, setPdfMode] = useState("text");
  const { searchHighlight } = useContext(PageContext);

  const specialStyles = clsx(
    { "left-0 rounded-r-xxl": pdfMode === "text" },
    { "right-0 rounded-l-xxl": pdfMode === "image" }
  );

  const textOnly = useMemo(
    () =>
      String(content || "")
        .replace(/<[^>]*>/g, " ")
        .replace(/&nbsp;/gi, " ")
        .replace(/\s+/g, " ")
        .trim(),
    [content]
  );

  const hasVisualContent = /<(img|svg|table|hr)\b/i.test(String(content || ""));
  const hasContent = textOnly.length > 0 || hasVisualContent;

  const highlightedHtml = useMemo(
    () => highlightContent(content || "", searchHighlight),
    [content, searchHighlight]
  );

  return (
    <div className="relative mx-auto w-full">
      <div className="zoom-wrapper flex w-full justify-center">
        <div
          className={`page-content book_page relative w-full max-w-[55rem] border border-gray-200 bg-white text-dark shadow-[0px_0px_20px_#e9e9e9] dark:border-gray-600 dark:bg-gray-900 dark:text-[#f9faf8] dark:shadow-[0px_0px_20px_#181818] ${
            pdfMode === "text" ? "pb-6" : ""
          }`}
        >
          {/* Toggle between text and page-image mode */}
          <button
            type="button"
            aria-label={
              pdfMode === "text"
                ? "نمایش تصویر صفحه"
                : "نمایش متن صفحه"
            }
            title={pdfMode === "text" ? "نمایش تصویر صفحه" : "نمایش متن صفحه"}
            className={`absolute top-3 z-10 flex h-10 w-14 cursor-pointer items-center justify-center bg-light-blue dark:bg-gray-700 ${specialStyles}`}
            onClick={() =>
              setPdfMode((mode) => (mode === "text" ? "image" : "text"))
            }
          >
            {pdfMode === "text" ? (
              <ConvertToImgIcon className="h-6 w-6 dark:invert" />
            ) : (
              <GrDocumentText size={26} className="text-black dark:text-white" />
            )}
          </button>

          {pdfMode === "text" ? (
            <div className="book-page flex min-h-120 w-full flex-col p-6 pb-16 text-2xl leading-[50px]">
              {hasContent ? (
                <div
                  className="flex h-full flex-1 flex-col justify-between"
                  dangerouslySetInnerHTML={{ __html: highlightedHtml }}
                />
              ) : (
                <div className="flex flex-1 items-center justify-center text-center text-2xl leading-[50px] dark:text-white">
                  هذه الصفحة في الكتاب لا تحتوي على نص
                </div>
              )}
            </div>
          ) : image ? (
            <div className="flex w-full items-center justify-center">
              <Image
                src={image}
                alt={`تصویر صفحه`}
                width={800}
                height={1266}
                sizes="(max-width: 768px) 100vw, 880px"
                className="block h-auto w-full"
                unoptimized
              />
            </div>
          ) : (
            <div className="flex min-h-40 items-center justify-center">
              <span className="text-gray-600 dark:text-gray-400">
                تصویر موجود نیست
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
