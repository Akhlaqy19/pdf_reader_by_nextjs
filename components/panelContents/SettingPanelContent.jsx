"use client";

import React, { useContext } from "react";
import { styled } from "@mui/material/styles";
import Switch from "@mui/material/Switch";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormGroup from "@mui/material/FormGroup";
import InfoBox from "@/components/InfoBox";
import ZoomRange from "@/components/ZoomRange";
import ThemeSwitch from "@/components/ThemeSwitch";
import { PageContext, SelectedPanel } from "@/contexts/main";
import CloseIcon from "@/public/icons/panel-controler-icons/close.svg";

const StyledSwitch = styled(Switch)(({ theme }) => {
    const onePageIcon = "/icons/pdf-mode/one-page.svg";
    const allPagesIcon = "/icons/pdf-mode/all-pages.svg";
    const thumbSize = 20;
    const trackWidth = 48;
    const trackHeight = 28;
    const travelDistance = trackWidth - thumbSize - 8; // 4px padding on each side

    return {
        width: trackWidth,
        height: trackHeight,
        padding: 0,

        "& .MuiSwitch-switchBase": {
            padding: 4,
            transitionDuration: "150ms",

            "&.Mui-checked": {
                transform: `translateX(${travelDistance}px)`,

                "& + .MuiSwitch-track": {
                    backgroundColor: "#007cff",
                    opacity: 1,
                },

                "& .MuiSwitch-thumb": {
                    backgroundColor: "#fff",
                    maskImage: `url(${allPagesIcon})`,
                    WebkitMaskImage: `url(${allPagesIcon})`,
                },
            },
        },

        "& .MuiSwitch-thumb": {
            backgroundColor: "#fff",
            width: thumbSize,
            height: thumbSize,
            maskImage: `url(${onePageIcon})`,
            WebkitMaskImage: `url(${onePageIcon})`,
            maskRepeat: "no-repeat",
            WebkitMaskRepeat: "no-repeat",
            maskPosition: "center",
            WebkitMaskPosition: "center",
            maskSize: "90%",
            WebkitMaskSize: "90%",
        },

        "& .MuiSwitch-track": {
            borderRadius: trackHeight / 2,
            backgroundColor: "#007cff",
            opacity: 1,
            height: trackHeight,
            transition: theme.transitions.create(["background-color"], {
                duration: 150,
            }),
        },
    };
});

const playToggleSound = () => {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const audioContext = new AudioCtx();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.setValueAtTime(500, audioContext.currentTime);
        oscillator.type = "sine";

        gainNode.gain.setValueAtTime(0.05, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
        oscillator.onended = () => {
            audioContext.close?.().catch(() => {});
        };
    } catch {
        // Sound is a nice-to-have; ignore audio errors.
    }
};

export default function SettingPanelContent() {
    const { isShowAllPages, setIsShowAllPages } = useContext(PageContext);
    const { closePanel } = useContext(SelectedPanel);

    return (
        <>
            <div className="mb-6 flex items-center justify-between border-b border-gray-200 pb-4 dark:border-gray-700">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">تنظیمات</h3>
                <button
                    type="button"
                    aria-label="بستن تنظیمات"
                    className="cursor-pointer text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white"
                    onClick={() => closePanel("setting")}
                >
                    <CloseIcon className="min-h-5 min-w-5" />
                </button>
            </div>

            <div className="flex flex-col gap-y-3">
                <h3 className="mt-6 ps-5 text-lg font-normal text-gray-500 dark:text-gray-300">
                    إضاءة الخلفية
                </h3>
                <InfoBox>
                    <div className="flex h-full w-full items-center justify-between">
                        <h3 className="text-lg font-normal text-gray-900 dark:text-white">
                            إضاءة الخلفية
                        </h3>
                        <ThemeSwitch />
                    </div>
                </InfoBox>
            </div>

            <div className="flex flex-col gap-y-3">
                <h3 className="mt-6 ps-5 text-lg font-normal text-gray-500 dark:text-gray-300">
                    حجم الخط
                </h3>

                <div className="book_info-box w-full rounded-lg bg-white p-1 text-sm shadow-sm dark:bg-gray-800">
                    <ZoomRange />
                </div>
            </div>

            <div className="flex flex-col gap-y-3">
                <h3 className="mt-6 ps-5 text-lg font-normal text-gray-500 dark:text-gray-300">
                    عرض الکتاب
                </h3>

                <div className="book_info-box flex w-full items-center justify-between rounded-lg bg-white p-4 text-sm shadow-sm dark:bg-gray-800">
                    <span className="text-xs text-[#111827] dark:text-white">
                        {isShowAllPages ? "(جميع الکتاب)" : "(صفحة واحدة)"}
                    </span>
                    <FormGroup>
                        <FormControlLabel
                            control={
                                <StyledSwitch
                                    sx={{ m: 1 }}
                                    checked={isShowAllPages}
                                    onChange={(event) => {
                                        setIsShowAllPages(event.target.checked);
                                        playToggleSound();
                                    }}
                                />
                            }
                            label=""
                        />
                    </FormGroup>
                </div>
            </div>
        </>
    );
}
