"use client";
import React, { useContext, useEffect } from "react";
import { BookData, SelectedPanel } from "@/contexts/main";
import InfoPanelContent from "./panelContents/InfoPanelContent";
import SearchPanelContent from "./panelContents/SearchPanelContent";
import SettingPanelContent from "./panelContents/SettingPanelContent";
import MenuPanelContent from "./panelContents/MenuPanelContent";
import CloseIcon from "@/public/icons/panel-controler-icons/close.svg";

export default function PanelTemplate({ bookData: bookDataProp }) {
  const { bookData, setBookData } = useContext(BookData);

  useEffect(() => {
    setBookData(bookDataProp);
  }, [bookDataProp, setBookData]);

  const { panels, isMobileSidebarOpen, setIsMobileSidebarOpen } =
    useContext(SelectedPanel);

  return (
    <>
      {/* Mobile backdrop */}
      <div
        aria-hidden="true"
        onClick={() => setIsMobileSidebarOpen(false)}
        className={`fixed inset-0 top-16 z-30 bg-black/40 transition-opacity duration-200 md:hidden ${
          isMobileSidebarOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        aria-label="پنل‌های کتاب"
        className={`fixed left-0 top-16 z-40 h-[calc(100vh-64px)] w-[min(88vw,var(--aside-width))] bg-white shadow-xl transition-transform duration-200 ease-out dark:bg-gray-900 md:w-[var(--aside-width)] md:translate-x-0 md:shadow-none ${
          isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <button
          type="button"
          aria-label="بستن پنل"
          onClick={() => setIsMobileSidebarOpen(false)}
          className="absolute left-2 top-2 rounded-lg p-2 text-gray-600 dark:text-gray-300 md:hidden"
          style={{ zIndex: 9999 }}
        >
          <CloseIcon className="min-h-4 min-w-4" />
        </button>

        {panels.map((panel) => (
          <div
            key={panel.id}
            aria-hidden={!panel.isOpened}
            className={`absolute left-0 top-0 h-full w-full bg-white dark:bg-gray-900 ${
              panel.isOpened
                ? "pointer-events-auto opacity-100"
                : "pointer-events-none opacity-0"
            }`}
            style={{ zIndex: panel.zIndex }}
          >
            {panel.id === "menubar" && (
              <div className="h-full overflow-hidden pt-11">
                <MenuPanelContent />
              </div>
            )}
            {panel.id === "info" && (
              <div className="scrollbar-thin h-full overflow-y-auto px-7 pb-4 pt-8">
                <InfoPanelContent bookData={bookData} />
              </div>
            )}
            {panel.id === "search" && (
              <div className="scrollbar-thin h-full overflow-y-auto px-0 pt-12">
                <SearchPanelContent />
              </div>
            )}
            {panel.id === "setting" && (
              <div className="scrollbar-thin h-full overflow-y-auto p-4">
                <SettingPanelContent />
              </div>
            )}
          </div>
        ))}
      </aside>
    </>
  );
}
