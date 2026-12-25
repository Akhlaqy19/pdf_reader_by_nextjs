"use client";

import React, { useContext } from "react";
import Image from "next/image";
import Link from "next/link";

import Writer from "@/public/icons/book-info-icons/writer.svg";
import Category from "@/public/icons/book-info-icons/category.svg";
import Publisher from "@/public/icons/book-info-icons/publisher.svg";
import Page from "@/public/icons/book-info-icons/page.svg";

import DocWordIcon from "@/public/icons/file-format-icons/doc-word.svg";
import PdfImageIcon from "@/public/icons/file-format-icons/pdf-image.svg";
import PdfTextIcon from "@/public/icons/file-format-icons/pdf-text.svg";

import EmailIcon from "@/public/icons/platforms-icons/email.svg";
import FacebookIcon from "@/public/icons/platforms-icons/facebook.svg";
import TelegramIcon from "@/public/icons/platforms-icons/telegram.svg";
import WhatsappIcon from "@/public/icons/platforms-icons/whatsapp.svg";
import TwitterIcon from "@/public/icons/platforms-icons/x-twitter.svg";

import DefaultBookCover from "@/public/images/default.png";
import BookParts from "../BookParts";
import { PageContext } from "@/contexts/main";

export default function InfoPanelContent({ bookData }) {
    const { currentPage = 1 } = useContext(PageContext) || {};

    const bookId = bookData?.id || 0;
    const partsNumber = Number(bookData?.part) || 0;
    const parts = Array.isArray(bookData?.parts) ? bookData.parts : [];
    const title = bookData?.title || "";
    const image = bookData?.image || DefaultBookCover.src;
    const authorTitle = bookData?.author?.title || "";
    const categoryTitle = bookData?.category?.title || "";
    const publisherTitle = bookData?.publisher?.title || "";
    const pagesCount = bookData?.pages || 0;
    const downloadedTypes = bookData?.download_types || {};

    const baseURL = "https://lib.rafed.net/Books";
    const shareUrl = `https://books.rafed.net/view/${bookId}/page/${currentPage}`;

    return (
        <>
            {/* book info */}
            <div className="flex items-center gap-x-8">
                <div className="book-cover-container relative shrink-0 overflow-hidden rounded-md drop-shadow-book-cover">
                    <Image
                        src={image}
                        alt={`جلد کتاب ${title}`}
                        fill
                        sizes="(max-width: 394px) 100px, 137px"
                        className="object-cover"
                        unoptimized
                    />
                </div>
                <div className="flex max-w-48 flex-col justify-start gap-3 max-md:h-35.5 md:h-36.5">
                    <h1 className="font-inter text-base font-semibold text-black dark:text-white">
                        {title}
                    </h1>
                    <ul className="flex flex-col space-y-3 text-xs text-gray-700 dark:text-gray-300 *:flex *:items-center *:gap-x-2 *:*:last:text-blue-700 dark:*:*:last:text-blue-400">
                        {authorTitle && (
                            <li>
                                <Writer />:<span>{authorTitle}</span>
                            </li>
                        )}

                        {categoryTitle && (
                            <li>
                                <Category />:<span>{categoryTitle}</span>
                            </li>
                        )}

                        {publisherTitle && (
                            <li>
                                <Publisher />:<span>{publisherTitle}</span>
                            </li>
                        )}

                        {pagesCount > 0 && (
                            <li>
                                <Page />:<span>{pagesCount}</span>
                            </li>
                        )}
                    </ul>
                </div>
            </div>

            <BookParts
                partsCount={partsNumber}
                parts={parts}
                activePartId={bookId}
            />

            <div className="border-b border-t border-gray-200 py-10 dark:border-gray-700">
                <ul className="space-y-3">
                    {downloadedTypes.doc && (
                        <li className="flex h-9 w-full items-center justify-between rounded-tr-xlg rounded-br-xlg rounded-tl-xs rounded-tb-xs bg-gray-100 pr-3 dark:bg-gray-800">
                            <Link
                                href={`${baseURL}/${downloadedTypes.doc}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-inter text-blue-600 dark:text-blue-400"
                            >
                                تنزیل علی Word
                            </Link>
                            <DocWordIcon className="h-9 w-7.5" />
                        </li>
                    )}
                    {downloadedTypes.pdfimg && (
                        <li className="flex h-9 w-full items-center justify-between rounded-tr-xlg rounded-br-xlg rounded-tl-xs rounded-tb-xs bg-gray-100 pr-3 dark:bg-gray-800">
                            <Link
                                href={`${baseURL}/${downloadedTypes.pdfimg}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-inter text-blue-600 dark:text-blue-400"
                            >
                                تنزیل الصور PDF
                            </Link>
                            <PdfImageIcon className="h-9 w-7.5" />
                        </li>
                    )}
                    {downloadedTypes.pdf && (
                        <li className="flex h-9 w-full items-center justify-between rounded-tr-xlg rounded-br-xlg rounded-tl-xs rounded-tb-xs bg-gray-100 pr-3 dark:bg-gray-800">
                            <Link
                                href={`${baseURL}/${downloadedTypes.pdf}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-inter text-blue-600 dark:text-blue-400"
                            >
                                تنزیل الملف PDF
                            </Link>
                            <PdfTextIcon className="h-9 w-7.5" />
                        </li>
                    )}
                </ul>
            </div>

            <div className="flex flex-col gap-y-6 pt-8 text-gray-600 dark:text-gray-400">
                <h4 className="font-inter font-semibold text-gray-900 dark:text-white">الشارک</h4>
                <div className="flex items-center justify-between px-3">
                    <Link
                        href={`https://api.whatsapp.com/send?text=${encodeURIComponent(shareUrl)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="اشتراک‌گذاری در واتساپ"
                    >
                        <WhatsappIcon />
                    </Link>
                    <Link
                        href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(shareUrl)}`}
                        aria-label="اشتراک‌گذاری با ایمیل"
                    >
                        <EmailIcon />
                    </Link>
                    <Link
                        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="اشتراک‌گذاری در فیسبوک"
                    >
                        <FacebookIcon />
                    </Link>
                    <Link
                        href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="اشتراک‌گذاری در تلگرام"
                    >
                        <TelegramIcon />
                    </Link>
                    <Link
                        href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="اشتراک‌گذاری در توییتر"
                    >
                        <TwitterIcon />
                    </Link>
                </div>
            </div>
        </>
    );
}
