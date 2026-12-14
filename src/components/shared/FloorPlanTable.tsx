import Image from "next/image";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ASSETS } from "@/lib/data/assets";
import type { RoomDimension } from "@/lib/data/types";
import { computeRoomsTotalArea, localized } from "@/lib/utils";

export interface FloorPlanTableProps {
  rooms: readonly RoomDimension[];
  locale: string;
  imageAlt: string;
  spaceColLabel: string;
  dimensionsColLabel: string;
  totalAreaLabel: string;
  sqmLabel: string;
  showTable?: boolean;
  fallbackNote?: string;
  footerSlot?: React.ReactNode;
}

/**
 * Reusable 2-column architectural floor plan image and room dimensions table with computed total net area.
 */
export function FloorPlanTable({
  rooms,
  locale,
  imageAlt,
  spaceColLabel,
  dimensionsColLabel,
  totalAreaLabel,
  sqmLabel,
  showTable = true,
  fallbackNote,
  footerSlot,
}: FloorPlanTableProps) {
  const totalAreaSqm = computeRoomsTotalArea(rooms);

  return (
    <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-2">
      <div className="group overflow-hidden rounded-none border border-line bg-white p-6">
        <Image
          src={ASSETS.plan.src}
          alt={imageAlt}
          width={ASSETS.plan.width}
          height={ASSETS.plan.height}
          sizes="(max-width: 1024px) 100vw, 500px"
          className="mx-auto h-auto w-full max-w-[440px] object-contain transition-transform duration-700 group-hover:scale-[1.04]"
        />
      </div>

      <div>
        {showTable ? (
          <div className="overflow-hidden rounded-none border border-line bg-white">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-ink">
                  <TableHead className="w-12">#</TableHead>
                  <TableHead>{spaceColLabel}</TableHead>
                  <TableHead>{dimensionsColLabel}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rooms.map((room) => (
                  <TableRow key={room.index}>
                    <TableCell className="text-mute">{room.index}</TableCell>
                    <TableCell className="font-medium text-ink">
                      {localized(room, locale)}
                    </TableCell>
                    <TableCell className="text-start font-medium tabular-nums">
                      <bdi dir="ltr">{room.dimensions}</bdi>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell colSpan={2} className="font-semibold text-ink">
                    {totalAreaLabel}
                  </TableCell>
                  <TableCell className="text-start font-semibold text-ink tabular-nums">
                    <bdi dir="ltr">
                      {totalAreaSqm.toFixed(1)} {sqmLabel}
                    </bdi>
                  </TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </div>
        ) : (
          fallbackNote && (
            <p className="max-w-[62ch] text-base leading-relaxed text-ink2">
              {fallbackNote}
            </p>
          )
        )}

        {footerSlot}
      </div>
    </div>
  );
}
