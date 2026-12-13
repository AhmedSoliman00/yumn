"use client";

import * as React from "react";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { BED_FILTERS, type BedFilter } from "@/lib/schemas/filters";
import { cn } from "@/lib/utils";

export const FILTER_PANEL_CLASS =
  "flex flex-col gap-4 rounded-none border-[0.8px] border-[#e0e2df] bg-white p-[22px] shadow-[0px_10px_35px_0px_rgba(0,0,0,0.02)]";

export const FILTER_LABEL_CLASS =
  "text-[14px] font-normal leading-[22px] text-[#858582]";

export const FILTER_SELECT_TRIGGER_CLASS =
  "h-[48px] min-h-[48px] rounded-none border-[#e4e5e2] bg-white px-4 text-[13px] font-light text-[#242725] hover:border-black/50 focus-visible:border-black focus-visible:ring-0";

export const FILTER_RANGE_INPUT_CLASS =
  "h-9 min-h-0 rounded-none border-[#e4e5e2] bg-white px-2.5 text-[12px] font-light tabular-nums text-[#242725] focus-visible:border-black focus-visible:ring-0";

export function FilterSearchBox({
  id = "f-q",
  value,
  onChange,
  ariaLabel,
  placeholder,
}: {
  id?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  ariaLabel: string;
  placeholder: string;
}) {
  return (
    <div className="flex min-h-[58px] items-center gap-2.5 border border-[#e4e5e2] bg-white px-4 py-1.5 focus-within:border-black">
      <Image
        src="/icons/search.svg"
        alt=""
        width={18}
        height={18}
        aria-hidden="true"
        className="shrink-0"
      />
      <Input
        id={id}
        type="text"
        value={value}
        onChange={onChange}
        aria-label={ariaLabel}
        placeholder={placeholder}
        className="block h-auto min-h-[44px] flex-1 border-0 bg-transparent px-0 py-2.5 text-[13.5px] leading-[2.2] font-light text-black placeholder:leading-[2.2] placeholder:text-[#777777] focus-visible:ring-0"
      />
    </div>
  );
}

export function FilterBedroomsGroup({
  label,
  anyLabel,
  value,
  onChange,
}: {
  label: string;
  anyLabel: string;
  value: BedFilter;
  onChange: (bed: BedFilter) => void;
}) {
  return (
    <div className="flex w-full flex-col gap-2.5 lg:w-[477px] shrink-0">
      <span className={FILTER_LABEL_CLASS}>{label}</span>
      <div role="group" aria-label={label} className="flex gap-1.5">
        {BED_FILTERS.map((bed) => {
          const active = value === bed;
          const buttonLabel =
            bed === "any" ? anyLabel : bed === "4" ? "4+" : bed;
          return (
            <button
              key={bed}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(bed)}
              className={cn(
                "min-h-[52px] flex-1 border px-3 text-[14px] font-normal leading-[23.8px] transition-colors cursor-pointer",
                active
                  ? "border-black bg-black text-white"
                  : "border-[#e4e5e2] bg-white text-black hover:border-black",
              )}
            >
              {buttonLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function FilterRangeInputs({
  min,
  max,
  step,
  minValue,
  maxValue,
  minAriaLabel,
  maxAriaLabel,
  onCommitRange,
}: {
  min: number;
  max: number;
  step: number;
  minValue: number;
  maxValue: number;
  minAriaLabel: string;
  maxAriaLabel: string;
  onCommitRange: (range: [number, number]) => void;
}) {
  const [minDraft, setMinDraft] = React.useState<string | null>(null);
  const [maxDraft, setMaxDraft] = React.useState<string | null>(null);

  const commitMin = () => {
    if (minDraft === null) return;
    const raw = Number(minDraft);
    setMinDraft(null);
    if (minDraft.trim() === "" || Number.isNaN(raw)) return;
    const clamped = Math.max(min, Math.min(raw, maxValue));
    onCommitRange([clamped, maxValue]);
  };

  const commitMax = () => {
    if (maxDraft === null) return;
    const raw = Number(maxDraft);
    setMaxDraft(null);
    if (maxDraft.trim() === "" || Number.isNaN(raw)) return;
    const clamped = Math.min(max, Math.max(raw, minValue));
    onCommitRange([minValue, clamped]);
  };

  return (
    <div className="mt-1 grid grid-cols-2 gap-2">
      <Input
        type="number"
        inputMode="numeric"
        min={min}
        max={maxValue}
        step={step}
        value={minDraft ?? String(minValue)}
        aria-label={minAriaLabel}
        onChange={(e) => setMinDraft(e.target.value)}
        onBlur={commitMin}
        onKeyDown={(e) => {
          if (e.key === "Enter") commitMin();
        }}
        dir="ltr"
        className={FILTER_RANGE_INPUT_CLASS}
      />
      <Input
        type="number"
        inputMode="numeric"
        min={minValue}
        max={max}
        step={step}
        value={maxDraft ?? String(maxValue)}
        aria-label={maxAriaLabel}
        onChange={(e) => setMaxDraft(e.target.value)}
        onBlur={commitMax}
        onKeyDown={(e) => {
          if (e.key === "Enter") commitMax();
        }}
        dir="ltr"
        className={FILTER_RANGE_INPUT_CLASS}
      />
    </div>
  );
}
