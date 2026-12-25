"use client";

import {createContext, useState} from "react";

export const BookData = createContext(null);

const initBookData = {
    id: 0,
    title: "",
    link: "",
    slug: "",
    correction: 0,
    year: 0,
    saved: false,
    part: 0,
    single: 0,
    pages: 0,
    hits: 0,
    downloads: 0,
    author: {
        id: 0,
        title: "",
        link: "",
    },
    publisher: {
        id: 0,
        title: "",
        link: "",
    },
    download_types: {
        doc: "",
    },
    parts: [],
    indexes: [],
    category: {
        id: 0,
        title: "",
        link: "",
    },
    created_at: "",
    introduction: null,
    image: "",
    breadcrumb: [],
};

export const SelectedPanel = createContext(null);

const initialPanels = [
    {id: "search", isOpened: false, zIndex: 0},
    {id: "setting", isOpened: false, zIndex: 0},
    {id: "menubar", isOpened: true, isPermanent: true, zIndex: 1}, // همیشه باز
    {id: "info", isOpened: false, zIndex: 0},
];

export const PageContext = createContext(null);

export function DataProviders({children}) {
    const [panels, setPanels] = useState(initialPanels);
    const [bookData, setBookData] = useState(initBookData);
    const [currentPage, setCurrentPage] = useState(1);
    const [zoom, setZoom] = useState(100);
    const [isShowAllPages, setIsShowAllPages] = useState(false);
    const [isInputFocused, setIsInputFocused] = useState(false);
    const [pagesCache, setPagesCache] = useState({});
    const [searchHighlight, setSearchHighlight] = useState('');
    const [fullBookContent, setFullBookContent] = useState([]);
    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
    const [applyZoom, setApplyZoom] = useState(() => () => {
    });

    // Single source of truth for opening/closing sidebar panels.
    // The menu panel is permanent (always at least visible underneath),
    // other panels open on top of it, one at a time.
    const togglePanel = (panelId) => {
        setPanels((prev) => {
            const target = prev.find((p) => p.id === panelId);
            if (!target) return prev;

            const maxZ = Math.max(0, ...prev.map((p) => Number(p.zIndex) || 0));

            if (target.isPermanent) {
                const alreadyOnTop =
                    target.isOpened &&
                    prev.every((p) => p.id === panelId || !p.isOpened);
                if (alreadyOnTop) return prev;

                return prev.map((p) => {
                    if (p.id === panelId) {
                        return { ...p, isOpened: true, zIndex: maxZ + 1 };
                    }
                    if (p.isPermanent) {
                        return { ...p, isOpened: true };
                    }
                    return { ...p, isOpened: false, zIndex: 0 };
                });
            }

            // Clicking the currently top-most open panel closes it,
            // revealing the permanent menu panel underneath.
            if (target.isOpened && (Number(target.zIndex) || 0) >= maxZ) {
                return prev.map((p) =>
                    p.id === panelId ? { ...p, isOpened: false, zIndex: 0 } : p
                );
            }

            return prev.map((p) => {
                if (p.id === panelId) {
                    return { ...p, isOpened: true, zIndex: maxZ + 1 };
                }
                if (p.isPermanent) {
                    return { ...p, isOpened: true };
                }
                return { ...p, isOpened: false, zIndex: 0 };
            });
        });
    };

    const closePanel = (panelId) => {
        setPanels((prev) =>
            prev.map((p) =>
                p.id === panelId ? { ...p, isOpened: false, zIndex: 0 } : p
            )
        );
    };

    return (
        <BookData.Provider value={{bookData, setBookData}}>
            <SelectedPanel.Provider
                value={{
                    panels,
                    setPanels,
                    togglePanel,
                    closePanel,
                    isMobileSidebarOpen,
                    setIsMobileSidebarOpen,
                }}
            >
                <PageContext.Provider
                    value={{
                        currentPage,
                        setCurrentPage,
                        zoom,
                        setZoom,
                        isShowAllPages,
                        setIsShowAllPages,
                        isInputFocused,
                        setIsInputFocused,
                        pagesCache,
                        setPagesCache,
                        searchHighlight,
                        setSearchHighlight,
                        fullBookContent,
                        setApplyZoom,
                        applyZoom,
                        setFullBookContent,
                    }}
                >
                    {children}
                </PageContext.Provider>
            </SelectedPanel.Provider>
        </BookData.Provider>
    );
}