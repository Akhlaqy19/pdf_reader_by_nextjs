"use client";

import React, { useContext, useEffect } from "react";
import Box from "@mui/material/Box";
import Slider from "@mui/material/Slider";
import Typography from "@mui/material/Typography";
import ZoomOutIcon from "@/public/icons/setting-tools-icons/zoom-out.svg";
import ZoomInIcon from "@/public/icons/setting-tools-icons/zoom-in.svg";
import { PageContext } from "@/contexts/main";
import { MAX_ZOOM, MIN_ZOOM, stepZoom } from "@/utils/numberConverter";

export default function ZoomRange() {
  const { zoom, setZoom } = useContext(PageContext);
  const val = Number(zoom) || 100;

  useEffect(() => {
    const handleWheel = (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      setZoom((current) => stepZoom(current, e.deltaY > 0 ? -1 : 1));
    };

    document.addEventListener("wheel", handleWheel, { passive: false });
    return () => document.removeEventListener("wheel", handleWheel);
  }, [setZoom]);

  return (
    <div className="mx-auto flex items-center gap-x-4 p-4">
      <button
        type="button"
        aria-label="افزایش بزرگنمایی"
        onClick={() => setZoom((current) => stepZoom(current, 1))}
      >
        <ZoomInIcon className="h-6 w-6 cursor-pointer" />
      </button>

      <Box
        sx={{
          width: 250,
          marginX: "auto",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
          <Typography
            onClick={() => setZoom(MAX_ZOOM)}
            sx={{ cursor: "pointer", fontSize: 16, color: "#9CA3AF" }}
          >
            %{MAX_ZOOM}
          </Typography>

          <Typography sx={{ fontSize: 16, color: "#9CA3AF" }}>
            %{val}
          </Typography>

          <Typography
            onClick={() => setZoom(MIN_ZOOM)}
            sx={{ cursor: "pointer", fontSize: 16, color: "#9CA3AF" }}
          >
            %{MIN_ZOOM}
          </Typography>
        </Box>

        <Slider
          step={10}
          value={val}
          valueLabelDisplay="auto"
          min={MIN_ZOOM}
          max={MAX_ZOOM}
          sx={{
            "& .MuiSlider-thumb": {
              width: 24,
              height: 24,
              "&:hover": {
                cursor: "grab",
              },
            },
            "& .MuiSlider-track": {
              backgroundColor: "#007cf1",
              height: 4,
              cursor: "pointer",
            },
            "& .MuiSlider-rail": {
              backgroundColor: "#f3f4f6",
              height: 4,
            },
          }}
          onChange={(_, newValue) => setZoom(newValue)}
        />
      </Box>

      <button
        type="button"
        aria-label="کاهش بزرگنمایی"
        onClick={() => setZoom((current) => stepZoom(current, -1))}
      >
        <ZoomOutIcon className="h-6 w-6 cursor-pointer" />
      </button>
    </div>
  );
}
