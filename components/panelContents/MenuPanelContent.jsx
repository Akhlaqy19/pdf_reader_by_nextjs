"use client";

import React, { useContext, useEffect, useState } from "react";

import { BookData, PageContext, SelectedPanel } from "@/contexts/main";
import { convertArabicToEnglish, convertEnglishToArabic } from "@/utils/numberConverter";

export default function MenuPanelContent() {
    const [selectedPartIndex, setSelectedPartIndex] = useState(-1);
    const { bookData } = useContext(BookData);
    const { setCurrentPage } = useContext(PageContext);
    const { setIsMobileSidebarOpen } = useContext(SelectedPanel);

    const bookTopics = Array.isArray(bookData?.indexes) ? bookData.indexes : [];
    const totalPages = Number(bookData?.pages) || 0;

    useEffect(() => {
        setSelectedPartIndex(-1);
    }, [bookData?.id]);

    const goToTopic = (topic, index) => {
        const rawPage = convertArabicToEnglish(topic?.page ?? "").trim();
        let page = parseInt(rawPage, 10);
        if (!Number.isFinite(page) || page < 1) return;
        if (totalPages > 0) page = Math.min(page, totalPages);

        setSelectedPartIndex(index);
        setCurrentPage(page);
        if (typeof window !== "undefined" && window.innerWidth < 768) {
            setIsMobileSidebarOpen(false);
        }
    };

    return (
        <div className="space-y-3">
            <div className="h-8">
                <h2 className="pr-4.5 text-xl font-bold leading-8 text-gray-900 dark:text-white">
                    قائمه الکتاب
                </h2>
            </div>

            <div className="panel-list scrollbar-thin h-[calc(100vh-140px)] w-full overflow-y-auto">
                {bookTopics.length === 0 ? (
                    <p className="px-4.5 py-6 text-sm text-gray-500 dark:text-gray-400">
                        فهرستی برای این کتاب ثبت نشده است.
                    </p>
                ) : (
                    <ul className="flex flex-col divide-y divide-gray-200 dark:divide-gray-700">
                        {bookTopics.map((part, i) => {
                            const isSelected = selectedPartIndex === i;
                            return (
                                <li
                                    key={`${part.page}-${i}`}
                                    role="button"
                                    tabIndex={0}
                                    onClick={() => goToTopic(part, i)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter" || e.key === " ") {
                                            e.preventDefault();
                                            goToTopic(part, i);
                                        }
                                    }}
                                    className={`flex h-12 cursor-pointer items-center justify-between pl-7 pr-4.5 transition-colors duration-200 hover:bg-light-blue dark:hover:bg-[#1e2533] ${
                                        isSelected
                                            ? "bg-light-blue dark:bg-[#1e2533]"
                                            : "bg-white dark:bg-gray-800"
                                    }`}
                                    title={String(part.title || "").replace(/<[^>]*>/g, "")}
                                >
                                    <span
                                        className="truncate text-lg font-light text-gray-900 dark:text-white"
                                        dangerouslySetInnerHTML={{
                                            __html: part.title || "",
                                        }}
                                    />
                                    <span className="shrink-0 pr-2 text-gray-600 dark:text-gray-400">
                                        {convertEnglishToArabic(part.page)}
                                    </span>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
        </div>
    );
}
