"use client";

import React, { useContext } from "react";
import ZoomTool from "./ZoomTool";
import ToolsOptions from "./ToolsOptions";

import { BookData, SelectedPanel } from "@/contexts/main";

import Logo from "@/public/icons/logo.svg";
import Info from "@/public/icons/tools-icons/info.svg";
import Backward from "@/public/icons/setting-tools-icons/backward.svg";

export default function ToolBar() {
  const { togglePanel, setIsMobileSidebarOpen } = useContext(SelectedPanel);
  const { bookData } = useContext(BookData);
  const title = bookData.title || "";

  return (
    <nav className="fixed top-0 left-0 z-50 flex h-16 w-full items-center justify-between gap-2 border-b border-[#E9E9E9] bg-white px-4 py-3 transition-none dark:border-gray-700 dark:bg-gray-800 xs:px-8.5">
      {/* Logo and Book name */}
      <div className="flex min-w-0 flex-1 items-center gap-3.5 xs:w-65">
        <div className="shrink-0">
          <Logo className="w-10 fill-[#484C52] dark:fill-gray-50" />
        </div>

        <h1
          className="truncate font-inter text-base font-bold tracking-widest text-gray-900 dark:text-white xs:max-w-100"
          title={title}
        >
          {title}
        </h1>

        <button
          type="button"
          aria-label="اطلاعات کتاب"
          title="اطلاعات کتاب"
          onClick={() => togglePanel("info")}
          className="shrink-0 cursor-pointer text-black dark:text-white"
        >
          <Info />
        </button>
      </div>

      <ZoomTool />
      <ToolsOptions />

      <button
        type="button"
        aria-label="باز کردن منوی کتاب"
        className="shrink-0 cursor-pointer text-black dark:text-white md:hidden"
        onClick={() => {
          togglePanel("menubar");
          setIsMobileSidebarOpen(true);
        }}
      >
        <Backward />
      </button>
    </nav>
  );
}
