"use client";

import React, { useContext, useEffect, useState } from "react";
import { PageContext } from "@/contexts/main";
import {
  convertArabicToEnglish,
  convertEnglishToArabic,
  MIN_ZOOM,
  MAX_ZOOM,
} from "@/utils/numberConverter";

export default function ZoomInput({ className = "" }) {
  const { zoom, setZoom } = useContext(PageContext);
  const [value, setValue] = useState(() => convertEnglishToArabic(zoom));

  useEffect(() => {
    setValue(convertEnglishToArabic(zoom));
  }, [zoom]);

  const handleChange = (e) => {
    const raw = e.target.value.replace(/[%٪]/g, "");
    setValue(raw);

    const numeric = parseInt(convertArabicToEnglish(raw), 10);
    if (!Number.isNaN(numeric) && numeric >= MIN_ZOOM && numeric <= MAX_ZOOM) {
      setZoom(numeric);
    }
  };

  const commit = () => {
    const numeric = parseInt(
      convertArabicToEnglish(String(value).replace(/[%٪]/g, "")),
      10
    );

    if (Number.isNaN(numeric)) {
      setValue(convertEnglishToArabic(zoom));
      return;
    }

    const clamped = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, numeric));
    setZoom(clamped);
    setValue(convertEnglishToArabic(clamped));
  };

  return (
    <input
      type="text"
      inputMode="numeric"
      aria-label="درصد بزرگنمایی"
      value={`${value}%`}
      onChange={handleChange}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
      }}
      className={className}
    />
  );
}
