"use client";

import React from "react";

export default function ErrorRootPage({ error, reset }) {
    return (
        <div className="fixed inset-0 z-50 flex h-full w-full items-center justify-center bg-white p-6 dark:bg-gray-900">
            <div className="max-w-md text-center">
                <h1 className="mb-3 text-xl font-bold text-red-600">
                    خطایی در اجرای برنامه رخ داد
                </h1>
                <p className="mb-5 text-sm text-gray-600 dark:text-gray-300">
                    {error?.message || "لطفاً دوباره تلاش کنید."}
                </p>
                <button
                    type="button"
                    onClick={() => reset?.()}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                >
                    تلاش مجدد
                </button>
            </div>
        </div>
    );
}
