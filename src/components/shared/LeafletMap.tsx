"use client";

import * as React from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useTranslations } from "next-intl";
import type { MapPinItem } from "@/components/shared/RiyadhVectorMap";
import { cn } from "@/lib/utils";

export interface LeafletMapProps {
  pins: MapPinItem[];
  hint?: string;
  className?: string;
}

const RIYADH_CENTER: [number, number] = [24.756, 46.695];
const DEFAULT_ZOOM = 12;

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function buildMarkerHtml(pin: MapPinItem): string {
  const active = Boolean(pin.active);
  const bg = active ? "#0d0d0d" : "#ffffff";
  const fg = active ? "#ffffff" : "#0d0d0d";
  const border = active ? "#0d0d0d" : "rgba(13,13,13,0.18)";
  const subColor = active ? "#cfe3d6" : "#223a2e";
  const shadow = active
    ? "0 10px 26px rgba(13,13,13,0.34)"
    : "0 6px 18px rgba(13,13,13,0.16)";

  const subHtml = pin.subLabel
    ? `<span style="color:${subColor};font-weight:700;white-space:nowrap;">${escapeHtml(pin.subLabel)}</span>`
    : "";

  return `
    <div style="
      display:inline-flex;
      align-items:center;
      gap:6px;
      background:${bg};
      color:${fg};
      border:1px solid ${border};
      border-radius:9999px;
      padding:6px 11px;
      font-family:var(--font-alexandria),system-ui,sans-serif;
      font-size:12px;
      font-weight:500;
      line-height:1.2;
      white-space:nowrap;
      box-shadow:${shadow};
      transform:translate(-50%,-50%);
      cursor:pointer;
      transition:transform 0.15s ease, background-color 0.15s ease;
    ">
      <span>${escapeHtml(pin.label)}</span>
      ${subHtml}
    </div>
  `;
}

/**
 * Free interactive OpenStreetMap street map powered by Leaflet (zero API key required).
 */
export function LeafletMap({ pins, hint, className }: LeafletMapProps) {
  const t = useTranslations("Common.map");
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const mapRef = React.useRef<L.Map | null>(null);
  const markersLayerRef = React.useRef<L.LayerGroup | null>(null);
  const lastPinIdsKeyRef = React.useRef<string>("");

  // Initialize Leaflet map once on mount
  React.useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: RIYADH_CENTER,
      zoom: DEFAULT_ZOOM,
      zoomControl: false,
      attributionControl: false,
    });

    L.control.attribution({ prefix: false, position: "bottomright" }).addTo(map);

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    const markersLayer = L.layerGroup().addTo(map);

    mapRef.current = map;
    markersLayerRef.current = markersLayer;

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      lastPinIdsKeyRef.current = "";
    };
  }, []);

  // Sync markers and map bounds/focus whenever pins update
  React.useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    pins.forEach((pin) => {
      const icon = L.divIcon({
        className: "!bg-transparent !border-0",
        html: buildMarkerHtml(pin),
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const marker = L.marker([pin.lat, pin.lon], {
        icon,
        zIndexOffset: pin.active ? 1000 : 0,
        keyboard: true,
        title: pin.label,
      });

      if (pin.onClick) {
        marker.on("click", () => pin.onClick?.());
      }

      marker.addTo(layer);
    });

    const pinIdsKey = pins.map((p) => p.id).join("|");
    if (pins.length > 0 && pinIdsKey !== lastPinIdsKeyRef.current) {
      lastPinIdsKeyRef.current = pinIdsKey;
      if (pins.length === 1) {
        map.setView([pins[0].lat, pins[0].lon], 14, { animate: true });
      } else {
        const bounds = L.latLngBounds(
          pins.map((p) => [p.lat, p.lon] as [number, number]),
        );
        map.fitBounds(bounds, { padding: [56, 56], maxZoom: 14, animate: true });
      }
      return;
    }

    const activePin = pins.find((p) => p.active);
    if (activePin) {
      map.panTo([activePin.lat, activePin.lon], { animate: true });
    }
  }, [pins]);

  const handleResetView = () => {
    const map = mapRef.current;
    if (!map) return;
    if (pins.length === 1) {
      map.setView([pins[0].lat, pins[0].lon], 14, { animate: true });
    } else if (pins.length > 1) {
      const bounds = L.latLngBounds(
        pins.map((p) => [p.lat, p.lon] as [number, number]),
      );
      map.fitBounds(bounds, { padding: [56, 56], maxZoom: 14, animate: true });
    } else {
      map.setView(RIYADH_CENTER, DEFAULT_ZOOM, { animate: true });
    }
  };

  return (
    <div
      className={cn(
        "relative isolate overflow-hidden rounded-[var(--r)] border border-line bg-[#eef2ef]",
        className,
      )}
    >
      <div
        ref={containerRef}
        aria-label={t("ariaLabel")}
        className="relative z-0 h-full w-full"
      />

      {hint && (
        <div
          dir="auto"
          className="pointer-events-none absolute left-3 bottom-3 z-20 hidden rounded-[var(--r)] bg-white/95 px-3 py-1.5 text-[11px] font-medium text-ink shadow-md sm:block"
        >
          {hint}
        </div>
      )}

      <div className="absolute right-3 bottom-8 z-20 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={() => mapRef.current?.zoomIn()}
          aria-label={t("zoomIn")}
          className="inline-flex size-9 items-center justify-center rounded-[var(--r)] border border-line bg-white/95 text-base font-medium text-ink shadow-md transition-colors hover:bg-ink hover:text-white cursor-pointer"
        >
          +
        </button>
        <button
          type="button"
          onClick={() => mapRef.current?.zoomOut()}
          aria-label={t("zoomOut")}
          className="inline-flex size-9 items-center justify-center rounded-[var(--r)] border border-line bg-white/95 text-base font-medium text-ink shadow-md transition-colors hover:bg-ink hover:text-white cursor-pointer"
        >
          −
        </button>
        <button
          type="button"
          onClick={handleResetView}
          aria-label={t("reset")}
          className="inline-flex size-9 items-center justify-center rounded-[var(--r)] border border-line bg-white/95 text-base font-medium text-ink shadow-md transition-colors hover:bg-ink hover:text-white cursor-pointer"
        >
          ⟲
        </button>
      </div>
    </div>
  );
}
