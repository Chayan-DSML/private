import { useState } from "react";
import { PRICE_COUNTRIES } from "../../../shared/subscriptionCatalog.js";
import worldMapUrl from "../../assets/tourbhook-world.svg";

const LOCATIONS: Record<string, [number, number]> = {
  IN: [79, 22], US: [-99, 39], EU: [10, 49], SG: [103.82, 1.35], BN: [114.7, 4.5],
  AE: [54.3, 24], MY: [102, 5], TH: [100.8, 15.8], ID: [113.92, -1.68], PH: [122.56, 11.1],
  VN: [107.59, 16.46], KH: [105, 12.6], LA: [103.8, 19], MM: [95.9, 21], TL: [126, -8.8],
  CA: [-107, 57], ZA: [25, -29], MU: [57.55, -20.28], MV: [73.51, 4.17], EG: [30, 27],
  LK: [80.7, 7.8], NP: [83.8, 28.3], BT: [90.4, 27.5],
};

type MapPoint = { x: number; y: number };

const MAP_WIDTH = 1000;
const MAP_HEIGHT = 454;

// Equal Earth projection, with the same scale and origin as tourbhook-world.svg.
function project([lon, lat]: [number, number]): MapPoint {
  const radians = Math.PI / 180;
  const m = Math.sqrt(3) / 2;
  const theta = Math.asin(m * Math.sin(lat * radians));
  const t2 = theta * theta;
  const t6 = t2 * t2 * t2;
  const [a1, a2, a3, a4] = [1.340264, -0.081106, 0.000893, 0.003796];
  const scale = 181;
  return {
    x: 500 + (scale * lon * radians * Math.cos(theta)) / (m * (a1 + 3 * a2 * t2 + t6 * (7 * a3 + 9 * a4 * t2))),
    y: 249 - scale * theta * (a1 + a2 * t2 + t6 * (a3 + a4 * t2)),
  };
}

const markers = PRICE_COUNTRIES.map(({ code, name }) => ({ code, name, ...project(LOCATIONS[code]) }));

// Each dot gets the largest hit area that does not overlap a neighbouring dot's.
function hitArea(marker: (typeof markers)[number]) {
  const { x, y } = marker;
  const radius = 38;
  let polygon: MapPoint[] = [
    { x: x - radius, y: y - radius }, { x: x + radius, y: y - radius },
    { x: x + radius, y: y + radius }, { x: x - radius, y: y + radius },
  ];
  for (const neighbor of markers) {
    if (neighbor === marker) continue;
    const dx = neighbor.x - x;
    const dy = neighbor.y - y;
    const side = (point: MapPoint) => (point.x - x - dx / 2) * dx + (point.y - y - dy / 2) * dy;
    polygon = polygon.flatMap((start, index, points) => {
      const end = points[(index + 1) % points.length];
      const a = side(start);
      const b = side(end);
      if (a > 0 === b > 0) return a <= 0 ? [start] : [];
      const t = a / (a - b);
      const edge = { x: start.x + (end.x - start.x) * t, y: start.y + (end.y - start.y) * t };
      return a <= 0 ? [start, edge] : [edge];
    });
  }
  return polygon.map((point) => `${point.x},${point.y}`).join(" ");
}

const targets = markers.map((marker) => ({ ...marker, hitArea: hitArea(marker) }));

export function SubscribeMap({ selected, onSelect }: { selected: string; onSelect: (code: string) => void }) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [mapUnavailable, setMapUnavailable] = useState(false);
  const tooltip = markers.find(({ code }) => code === (hovered ?? focused));

  return (
    <figure className="mt-3 mb-6 w-full border-y border-slate-200 bg-linear-to-b from-[#f7fafc] to-[#edf4f8] px-2 py-3 sm:px-6 sm:py-4 dark:bg-none">
      <div className="relative mx-auto max-w-[1180px]">
        {!mapUnavailable && (
          <img
            src={worldMapUrl}
            alt=""
            width={MAP_WIDTH}
            height={MAP_HEIGHT}
            onError={() => setMapUnavailable(true)}
            className="pointer-events-none absolute inset-0 h-full w-full dark:opacity-20"
          />
        )}
        <svg
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          role="group"
          aria-label="TourBhook markets"
          aria-describedby="market-map-description"
          className="relative block w-full"
        >
          {targets.map(({ code, name, x, y, hitArea }, index) => {
            const active = code === selected;
            return (
              <g
                key={code}
                role="button"
                tabIndex={0}
                aria-label={name}
                aria-pressed={active}
                className="group cursor-pointer focus-visible:outline-none"
                onPointerEnter={(event) => { if (event.pointerType !== "touch") setHovered(code); }}
                onPointerLeave={() => setHovered(null)}
                onFocus={() => setFocused(code)}
                onBlur={() => setFocused(null)}
                onClick={() => onSelect(code)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    setHovered(null);
                    setFocused(null);
                  }
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onSelect(code);
                    setFocused(code);
                  }
                }}
              >
                <polygon points={hitArea} fill="transparent" />
                <g aria-hidden="true" pointerEvents="none" transform={`translate(${x} ${y})`}>
                  {active && <circle r="8" fill="none" stroke="#0f766e" strokeWidth="1.4" />}
                  <circle
                    r="7"
                    fill="none"
                    stroke="#0f766e"
                    strokeWidth="1.15"
                    className="opacity-0 motion-safe:animate-market-pulse"
                    style={{ animationDelay: `${(index % 6) * 125}ms` }}
                  />
                  <circle r={active ? 4.7 : 4.1} fill="#0f766e" stroke="#fff" strokeWidth="1" />
                  <circle r="10" fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" className="opacity-0 group-focus-visible:opacity-100" />
                </g>
              </g>
            );
          })}
        </svg>
        {tooltip && (
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute z-10 w-max max-w-36 -translate-x-1/2 rounded-lg bg-slate-900 px-3 py-1.5 text-center text-sm leading-tight font-semibold text-white shadow-sm ${tooltip.y < MAP_HEIGHT * 0.26 ? "translate-y-2" : "-translate-y-[calc(100%+8px)]"}`}
            style={{
              left: `clamp(4.5rem, ${(tooltip.x / MAP_WIDTH) * 100}%, calc(100% - 4.5rem))`,
              top: `${(tooltip.y / MAP_HEIGHT) * 100}%`,
            }}
          >
            {tooltip.name}
          </span>
        )}
      </div>
      {mapUnavailable && (
        <p role="status" className="mx-auto max-w-[1032px] px-3 pt-2 text-sm text-slate-600 sm:px-0">
          Map outlines unavailable. You can still use the dots or the country dropdown to see prices.
        </p>
      )}
      <figcaption className="mx-auto flex max-w-[1032px] flex-wrap items-center justify-between gap-x-4 gap-y-1 px-3 pt-2 text-sm text-slate-600 sm:px-0">
        <span className="inline-flex items-center gap-2">
          <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-teal-700" />
          Markets with published pricing
        </span>
        <span id="market-map-description">Select a dot to see prices</span>
      </figcaption>
    </figure>
  );
}
