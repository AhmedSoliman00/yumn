import type { AssetKey } from "./assets";
import type { BuildingCode, FloorIndex, Unit, UnitStatus, UnitType } from "./types";

const UNIT_IMAGES: AssetKey[] = [
  "living",
  "bed2",
  "dining",
  "living2",
  "bed",
  "wardrobe",
  "bath",
];

type UnitSpec = readonly [
  beds: number,
  area: number,
  basePrice: number,
  status: UnitStatus,
  model?: string,
];

function generateUnits(): Unit[] {
  const result: Unit[] = [];

  function add(
    projectId: string,
    prefix: string,
    count: number,
    type: UnitType,
    specs: readonly UnitSpec[],
    resolvePurpose: (index: number) => "sale" | "rent" = () => "sale",
  ) {
    const perFloor = Math.ceil(count / 4);
    for (let i = 0; i < count; i++) {
      const spec = specs[i % specs.length];
      const floor = (Math.floor(i / (count / 4)) % 4) as FloorIndex;
      const numInFloor = String((i % perFloor) + 1).padStart(2, "0");
      const idx = result.length;
      const beds = spec[0];
      const bld: BuildingCode = i < count / 2 ? "A" : "B";

      result.push({
        id: `${prefix}-${floor}${numInFloor}`,
        p: projectId,
        type,
        beds,
        baths: beds >= 3 ? 3 : 2,
        area: spec[1],
        price: spec[2] + floor * 35000,
        status: spec[3],
        floor,
        model: spec[4] ?? "",
        bld,
        purpose: resolvePurpose(i),
        img: idx % 2 ? "plan" : UNIT_IMAGES[(idx >> 1) % UNIT_IMAGES.length],
        ph: UNIT_IMAGES[idx % UNIT_IMAGES.length],
      });
    }
  }

  add("saleel", "S", 12, "apartment", [
    [2, 83, 1180000, "available", "A/1"],
    [3, 128, 1640000, "available", "B"],
    [2, 83, 1180000, "reserved", "A/1"],
    [3, 136, 1720000, "available", "B"],
    [2, 90, 1260000, "sold", "A/2"],
    [4, 172, 2180000, "available", "C"],
  ]);

  add(
    "m52",
    "N",
    8,
    "apartment",
    [
      [2, 96, 1320000, "available"],
      [3, 140, 1890000, "reserved"],
      [1, 62, 890000, "available"],
      [3, 150, 1980000, "sold"],
    ],
    (i) => (i % 2 === 1 ? "rent" : "sale"),
  );

  add(
    "mix",
    "X",
    4,
    "serviced",
    [
      [1, 58, 940000, "available"],
      [2, 92, 1380000, "available"],
    ],
    () => "rent",
  );

  return result;
}

export const UNITS: Unit[] = generateUnits();

