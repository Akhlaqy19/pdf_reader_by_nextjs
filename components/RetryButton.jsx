"use client";

import React, { useTransition } from "react";
import { useRouter } from "next/navigation";

export default function RetryButton({
  children = "تلاش مجدد",
  className = "rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-60",
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      className={className}
      onClick={() => startTransition(() => router.refresh())}
    >
      {isPending ? "در حال تلاش..." : children}
    </button>
  );
}
