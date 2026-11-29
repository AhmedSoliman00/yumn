"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

export interface MapPinItem {
  id: string;
  lon: number;
  lat: number;
  label: string;
  subLabel?: string;
  kind?: "default" | "site" | "key";
  active?: boolean;
  onClick?: () => void;
}

interface RiyadhMapData {
  d: string[];
  labels: [number, number, number, number, string, string][];
  lon0: number;
  lat0: number;
}

interface MapViewState {
  cx: number;
  cy: number;
  k: number;
}

const ROAD_WIDTHS = [2.6, 1.6, 1.1, 0.7] as const;
const KY = 110540;
const MIN_ZOOM = 0.008;
const MAX_ZOOM = 0.4;

let cachedMapData: RiyadhMapData | null = null;
let inflightMapPromise: Promise<RiyadhMapData> | null = null;

function loadRiyadhMapData(): Promise<RiyadhMapData> {
  if (cachedMapData) return Promise.resolve(cachedMapData);
  if (!inflightMapPromise) {
    inflightMapPromise = fetch("/data/riyadh-map.json")
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Failed to fetch riyadh-map.json: ${res.status}`);
        }
        return res.json() as Promise<RiyadhMapData>;
      })
      .then((data) => {
        cachedMapData = data;
        return data;
      })
      .catch((err) => {
        inflightMapPromise = null;
        throw err;
      });
  }
  return inflightMapPromise;
}

export interface RiyadhVectorMapProps {
  theme?: "light" | "gold";
  pins: MapPinItem[];
  hint?: string;
  className?: string;
  pad?: number;
}

export function RiyadhVectorMap({
  theme = "light",
  pins,
  hint,
  className,
  pad = 150,
}: RiyadhVectorMapProps) {
  const locale = useLocale();
  const tMap = useTranslations("Listings.map");
  const containerRef = React.useRef<HTMLDivElement>(null);
  const dragRef = React.useRef<{
    x: number;
    y: number;
    cx: number;
    cy: number;
  } | null>(null);
  const [dragging, setDragging] = React.useState(false);

  const [mapData, setMapData] = React.useState<RiyadhMapData | null>(
    cachedMapData,
  );
  const [size, setSize] = React.useState<{ w: number; h: number }>({
    w: 0,
    h: 0,
  });
  const [manualView, setManualView] = React.useState<{
    key: string;
    view: MapViewState;
  } | null>(null);

  React.useEffect(() => {
    let active = true;
    if (!mapData) {
      loadRiyadhMapData()
        .then((data) => {
          if (active) setMapData(data);
        })
        .catch(() => {
          // Keep fallback background if map JSON fails to load
        });
    }
    return () => {
      active = false;
    };
  }, [mapData]);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      setSize({ w: el.clientWidth, h: el.clientHeight });
    };
    updateSize();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(updateSize);
      observer.observe(el);
      return () => observer.disconnect();
    }

    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  const kx = React.useMemo(() => {
    if (!mapData) return 0;
    return Math.cos((mapData.lat0 * Math.PI) / 180) * 111320;
  }, [mapData]);

  const projectedPins = React.useMemo(() => {
    if (!mapData) return [];
    return pins.map((pin) => ({
      ...pin,
      wx: (pin.lon - mapData.lon0) * kx,
      wy: -(pin.lat - mapData.lat0) * KY,
    }));
  }, [pins, mapData, kx]);

  const pinsSignature = React.useMemo(
    () => pins.map((p) => `${p.id}:${p.lon}:${p.lat}`).join("|"),
    [pins],
  );

  const viewKey = `${pinsSignature}:${pad}`;

  const autoView = React.useMemo<MapViewState | null>(() => {
    if (!mapData || size.w <= 0 || size.h <= 0) return null;

    if (projectedPins.length === 0) {
      return { cx: 0, cy: 0, k: 0.02 };
    }

    const xs = projectedPins.map((p) => p.wx);
    const ys = projectedPins.map((p) => p.wy);
    const x0 = Math.min(...xs);
    const x1 = Math.max(...xs);
    const y0 = Math.min(...ys);
    const y1 = Math.max(...ys);

    const k = Math.min(
      0.09,
      Math.max(
        MIN_ZOOM,
        Math.min(
          Math.max(size.w - pad, 120) / Math.max(x1 - x0, 2500),
          Math.max(size.h - pad, 120) / Math.max(y1 - y0, 2500),
        ),
      ),
    );

    return {
      cx: (x0 + x1) / 2,
      cy: (y0 + y1) / 2,
      k,
    };
  }, [mapData, size.w, size.h, projectedPins, pad]);

  const view =
    manualView && manualView.key === viewKey ? manualView.view : autoView;

  const updateView = React.useCallback(
    (updater: (prev: MapViewState) => MapViewState) => {
      setManualView((prevManual) => {
        const base =
          prevManual && prevManual.key === viewKey ? prevManual.view : autoView;
        if (!base) return prevManual;
        return { key: viewKey, view: updater(base) };
      });
    },
    [viewKey, autoView],
  );

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.2 : 0.83;
      updateView((prev) => ({
        ...prev,
        k: Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, prev.k * factor)),
      }));
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, [updateView]);

  const sortedLabels = React.useMemo(() => {
    if (!mapData) return [];
    return [...mapData.labels].sort((a, b) => a[3] - b[3]);
  }, [mapData]);

  const palette =
    theme === "gold"
      ? {
          bg: "#8c6a3c",
          line: "#b0915f",
          hw: "#6e4c1f",
          labelText: "#ffffff",
        }
      : {
          bg: "#eef0ed",
          line: "#bcc6bf",
          hw: "#2f4a3c",
          labelText: "#1f2a24",
        };

  const screenPins = React.useMemo(() => {
    if (!view || size.w <= 0) return [];
    return projectedPins.map((pin) => ({
      ...pin,
      sx: size.w / 2 + (pin.wx - view.cx) * view.k,
      sy: size.h / 2 + (pin.wy - view.cy) * view.k,
    }));
  }, [projectedPins, view, size.w, size.h]);

  const visibleLabels = React.useMemo(() => {
    if (!view || size.w <= 0 || size.h <= 0 || sortedLabels.length === 0) {
      return [];
    }

    const placed: [number, number, number, number][] = screenPins.map((p) => {
      const halfW = (p.kind === "key" ? 150 : 120) / 2 + 8;
      const halfH = (p.kind === "key" ? 48 : 38) / 2 + 8;
      return [p.sx - halfW, p.sy - halfH, p.sx + halfW, p.sy + halfH];
    });

    const used = new Set<string>();
    const results: {
      key: string;
      x: number;
      y: number;
      angle: number;
      name: string;
    }[] = [];

    for (let i = 0; i < sortedLabels.length && results.length < 14; i++) {
      const l = sortedLabels[i];
      if (l[3] === 1 && view.k < 0.03) continue;
      const name = locale === "ar" ? l[5] : l[4];
      if (!name || used.has(name)) continue;

      const x = size.w / 2 + (l[0] - view.cx) * view.k;
      const y = size.h / 2 + (l[1] - view.cy) * view.k;
      if (x < 70 || x > size.w - 70 || y < 30 || y > size.h - 40) continue;

      let angle = l[2];
      if (angle > 90) angle -= 180;
      if (angle < -90) angle += 180;

      const rad = (angle * Math.PI) / 180;
      const tw = name.length * 6.8 + 14;
      const thh = 18;
      const bw = Math.abs(tw * Math.cos(rad)) + Math.abs(thh * Math.sin(rad));
      const bh = Math.abs(tw * Math.sin(rad)) + Math.abs(thh * Math.cos(rad));
      const box: [number, number, number, number] = [
        x - bw / 2 - 10,
        y - bh / 2 - 10,
        x + bw / 2 + 10,
        y + bh / 2 + 10,
      ];

      const collides = placed.some(
        (q) => box[0] < q[2] && box[2] > q[0] && box[1] < q[3] && box[3] > q[1],
      );
      if (collides) continue;

      placed.push(box);
      used.add(name);
      results.push({ key: `${name}-${i}`, x, y, angle, name });
    }

    return results;
  }, [view, size.w, size.h, sortedLabels, screenPins, locale]);

  const zoomBy = (factor: number) => {
    updateView((prev) => ({
      ...prev,
      k: Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, prev.k * factor)),
    }));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!view) return;
    const target = e.target as HTMLElement;
    if (target.closest("[data-map-interactive], button, a")) return;
    dragRef.current = {
      x: e.clientX,
      y: e.clientY,
      cx: view.cx,
      cy: view.cy,
    };
    setDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore pointer capture errors
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || !view) return;
    updateView((prev) => ({
      ...prev,
      cx: drag.cx - (e.clientX - drag.x) / prev.k,
      cy: drag.cy - (e.clientY - drag.y) / prev.k,
    }));
  };

  const handlePointerEnd = () => {
    dragRef.current = null;
    setDragging(false);
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest("[data-map-interactive], button, a")) return;
    zoomBy(1.5);
  };

  const zoomFactor = view
    ? Math.max(0.7, Math.min(2.4, Math.pow(view.k / 0.025, 0.32)))
    : 1;

  return (
    <div
      ref={containerRef}
      dir="ltr"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onDoubleClick={handleDoubleClick}
      style={{ backgroundColor: palette.bg }}
      className={cn(
        "relative overflow-hidden rounded-[var(--r)] border border-line touch-none select-none",
        dragging ? "cursor-grabbing" : "cursor-grab",
        className,
      )}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Riyadh map"
        className="pointer-events-none absolute inset-0 block size-full"
      >
        <rect width="100%" height="100%" fill={palette.bg} />
        {mapData && view && size.w > 0 && (
          <g
            fill="none"
            strokeLinejoin="round"
            strokeLinecap="round"
            transform={`translate(${size.w / 2} ${size.h / 2}) scale(${view.k}) translate(${-view.cx} ${-view.cy})`}
          >
            {[3, 2, 1, 0].map((level) => {
              if (level === 3 && view.k < 0.022) return null;
              return (
                <path
                  key={level}
                  d={mapData.d[level]}
                  stroke={level === 0 ? palette.hw : palette.line}
                  strokeWidth={Number(
                    ((ROAD_WIDTHS[level] * zoomFactor) / view.k).toFixed(1),
                  )}
                />
              );
            })}
          </g>
        )}
        <g className="pointer-events-none">
          {visibleLabels.map((lbl) => (
            <text
              key={lbl.key}
              x={lbl.x.toFixed(1)}
              y={lbl.y.toFixed(1)}
              transform={`rotate(${lbl.angle} ${lbl.x.toFixed(1)} ${lbl.y.toFixed(1)})`}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={12}
              fontWeight={600}
              fill={palette.labelText}
              stroke={palette.bg}
              strokeWidth={4.5}
              strokeLinejoin="round"
              paintOrder="stroke"
            >
              {lbl.name}
            </text>
          ))}
        </g>
      </svg>

      {/* Pins Overlay */}
      <div className="pointer-events-none absolute inset-0">
        {screenPins.map((pin) => {
          const kind = pin.kind ?? "default";
          const posStyle: React.CSSProperties = {
            left: `${pin.sx.toFixed(1)}px`,
            top: `${pin.sy.toFixed(1)}px`,
            transform: "translate(-50%, -50%)",
          };

          if (kind === "site") {
            return (
              <div
                key={pin.id}
                style={posStyle}
                className="rmap-pin-site pointer-events-auto absolute z-3 p-2"
              >
                <span
                  dir="auto"
                  className="block whitespace-nowrap rounded-[18px] border-2 border-white bg-white px-3.5 py-2 text-[13px] font-semibold text-[#4a3414] shadow-[0_6px_18px_rgba(0,0,0,0.35)]"
                >
                  {pin.label}
                </span>
              </div>
            );
          }

          if (kind === "key") {
            return (
              <div
                key={pin.id}
                style={posStyle}
                className="group pointer-events-auto absolute z-2 p-2"
              >
                <span
                  dir="auto"
                  className="block w-max max-w-[170px] whitespace-normal rounded-[8px] border-2 border-[#f7efe0] bg-[#f7efe0] px-2.5 py-1.5 text-center text-[11.5px] font-medium leading-[1.35] text-[#4a3414] shadow-[0_4px_12px_rgba(0,0,0,0.12)] transition-all duration-200 group-hover:scale-105 group-hover:bg-white"
                >
                  {pin.subLabel && (
                    <span className="block text-[13px] font-bold">
                      {pin.subLabel}
                    </span>
                  )}
                  <span>{pin.label}</span>
                </span>
              </div>
            );
          }

          return (
            <button
              key={pin.id}
              type="button"
              data-map-interactive
              onClick={pin.onClick}
              aria-label={pin.label}
              aria-pressed={pin.active}
              style={posStyle}
              className={cn(
                "pointer-events-auto absolute p-2 transition-transform duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer",
                pin.active ? "z-4" : "z-2 hover:z-3",
              )}
            >
              <span
                dir="auto"
                className={cn(
                  "block whitespace-nowrap rounded-[18px] border-2 px-2.5 py-1 text-xs font-semibold shadow-[0_4px_12px_rgba(0,0,0,0.12)] transition-all duration-200",
                  pin.active
                    ? "scale-110 border-ink bg-ink text-white"
                    : "border-ink bg-white text-ink hover:scale-110 hover:bg-ink hover:text-white",
                )}
              >
                {pin.label}
                {pin.subLabel ? ` · ${pin.subLabel}` : ""}
              </span>
            </button>
          );
        })}
      </div>

      {/* Zoom Controls */}
      <div
        data-map-interactive
        className="absolute right-3 top-3 z-10 flex flex-col overflow-hidden rounded-[4px] shadow-[0_2px_8px_rgba(0,0,0,0.25)]"
      >
        <button
          type="button"
          onClick={() => zoomBy(1.5)}
          aria-label={tMap("zoomIn")}
          className="flex size-10 items-center justify-center bg-white text-xl text-[#111] transition-colors hover:bg-[#eee] cursor-pointer"
        >
          +
        </button>
        <button
          type="button"
          onClick={() => zoomBy(0.667)}
          aria-label={tMap("zoomOut")}
          className="flex size-10 items-center justify-center border-t border-[#ddd] bg-white text-xl text-[#111] transition-colors hover:bg-[#eee] cursor-pointer"
        >
          −
        </button>
      </div>

      {/* Hint */}
      {hint && (
        <div
          dir="auto"
          className="pointer-events-none absolute bottom-2.5 left-3 z-10 max-w-[60%] rounded-[3px] bg-white/90 px-2.5 py-1 text-[11px] text-[#333]"
        >
          {hint}
        </div>
      )}

      {/* OpenStreetMap Attribution */}
      <div className="pointer-events-none absolute bottom-1.5 right-2 z-10 rounded-[2px] bg-white/75 px-1.5 py-0.5 text-[10.5px] text-black/75">
        {tMap("credit")}
      </div>
    </div>
  );
}
