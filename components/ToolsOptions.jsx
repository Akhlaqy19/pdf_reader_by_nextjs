"use client";

import React, { useContext } from "react";
import Menubar from "@/public/icons/tools-icons/menubar.svg";
import SearchIcon from "@/public/icons/tools-icons/search.svg";
import SettingIcon from "@/public/icons/tools-icons/setting.svg";
import { SelectedPanel } from "@/contexts/main";

export default function ToolsOptions() {
  const { panels, togglePanel } = useContext(SelectedPanel);

  // The panel with the highest zIndex among opened panels is the visible one.
  const topPanel = panels
    .filter((p) => p.isOpened)
    .sort((a, b) => (b.zIndex || 0) - (a.zIndex || 0))[0];
  const selectedItemId = topPanel ? topPanel.id : "menubar";

  const items = [
    { id: "menubar", label: "فهرست کتاب", Icon: Menubar },
    { id: "search", label: "جستجو", Icon: SearchIcon },
    { id: "setting", label: "تنظیمات", Icon: SettingIcon },
  ];

  return (
    <div className="items-center justify-between gap-x-8 md:flex max-md:hidden">
      {items.map(({ id, label, Icon }) => {
        const isActive = selectedItemId === id;
        return (
          <button
            key={id}
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={isActive}
            onClick={() => togglePanel(id)}
            className={`flex h-11.5 w-11.5 cursor-pointer items-center justify-center rounded-xl ${
              isActive ? "bg-light-blue dark:bg-gray-900" : ""
            }`}
          >
            <Icon className="text-black dark:text-white" />
          </button>
        );
      })}
    </div>
  );
}
