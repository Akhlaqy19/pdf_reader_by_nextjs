"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { convertEnglishToArabic } from "@/utils/numberConverter";

import ticedBookPart from "@/public/images/tic_book_part_img.webp";

export default function BookParts({ partsCount = 0, parts = [], activePartId }) {
    const list =
        Array.isArray(parts) && parts.length > 0
            ? parts
            : Array.from({ length: Number(partsCount) || 0 }, (_, index) => ({
                id: null,
                part: String(index + 1),
            }));

    if (list.length === 0) return null;

    return (
        <div className="scrollbar scrollbar-thin mx-auto mb-8 mt-15 flex w-full flex-row flex-nowrap items-center gap-x-2 overflow-x-auto">
            {list.map((part, index) => {
                const partNumber = part?.part ?? index + 1;
                const isActive = part?.id != null && Number(part.id) === Number(activePartId);
                const href = part?.id != null ? `/book/${part.id}` : "#";

                return (
                    <div
                        key={part?.id ?? index}
                        className="relative h-auto w-10 shrink-0"
                    >
                        <Image
                            src={ticedBookPart}
                            alt={`الجزء ${convertEnglishToArabic(partNumber)}`}
                        />
                        <Link
                            title={`الجزء ${convertEnglishToArabic(partNumber)}`}
                            className={`absolute -left-6.5 top-9 flex h-4 w-24 -rotate-90 flex-wrap items-center justify-center overflow-hidden ps-4 text-right font-extrabold lg:h-10 ${
                                isActive
                                    ? "text-blue-700 dark:text-blue-400"
                                    : "text-gray-800 dark:text-gray-200"
                            }`}
                            href={href}
                            onClick={(e) => {
                                if (!part?.id || isActive) e.preventDefault();
                            }}
                        >
                            الجزء
                            {convertEnglishToArabic(partNumber)}
                        </Link>
                    </div>
                );
            })}
        </div>
    );
}
