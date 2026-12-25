import React from "react";
import Link from "next/link";
import PageWrapper from "@/components/PageWrapper";
import PanelTemplate from "@/components/PanelTemplate";
import ToolBar from "@/components/ToolBar";
import BottomTool from "@/components/BottomTool";
import RetryButton from "@/components/RetryButton";
import { getBookInfo } from "@/actions/api";

export default async function BookPage({ params }) {
    const { id } = await params;
    const safeId = String(id || "").trim();

    if (!/^\d+$/.test(safeId) || Number(safeId) < 1) {
        return (
            <div className="flex min-h-screen items-center justify-center px-4">
                <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-lg dark:border-gray-700 dark:bg-gray-800">
                    <h1 className="mb-3 text-2xl font-bold text-gray-900 dark:text-white">
                        شناسه کتاب نامعتبر است
                    </h1>
                    <p className="mb-6 text-sm text-gray-600 dark:text-gray-300">
                        شناسه کتاب باید یک عدد مثبت باشد.
                    </p>
                    <Link
                        href="/"
                        className="inline-block rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
                    >
                        بازگشت به صفحه اصلی
                    </Link>
                </div>
            </div>
        );
    }

    let response = null;
    let loadError = null;

    try {
        response = await getBookInfo(safeId);
    } catch (error) {
        console.error("Failed to load book page:", error);
        loadError = error;
    }

    const bookInfo = response?.data;
    const notFound = !loadError && (!bookInfo || response?.success === false);

    if (loadError || notFound) {
        return (
            <div className="flex min-h-screen items-center justify-center px-4">
                <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-lg dark:border-gray-700 dark:bg-gray-800">
                    <h1 className="mb-3 text-2xl font-bold text-red-600">
                        {notFound ? "کتاب پیدا نشد" : "خطا در بارگذاری کتاب"}
                    </h1>
                    <p className="mb-6 text-sm text-gray-600 dark:text-gray-300">
                        {notFound
                            ? `کتابی با شناسه ${safeId} در سرویس رافد یافت نشد.`
                            : "ارتباط با سرویس رافد برقرار نشد. لطفاً دوباره تلاش کنید."}
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3">
                        {!notFound && <RetryButton />}
                        <Link
                            href="/"
                            className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
                        >
                            بازگشت به صفحه اصلی
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const totalPages = Number(bookInfo.pages) || 0;

    return (
        <div className="relative min-h-screen w-full">
            <ToolBar />

            <PanelTemplate bookData={bookInfo} />

            <main className="min-h-screen w-full pt-16 md:pl-[var(--aside-width)]">
                <div className="w-full pb-28 md:pb-12">
                    <PageWrapper totalPages={totalPages} />
                </div>
            </main>

            <BottomTool />
        </div>
    );
}
