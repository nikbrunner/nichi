import { minutesPerDay, type Minute } from "./minute.ts";

export const resolutions = [60, 30, 15, 5] as const;

export type Resolution = (typeof resolutions)[number];

export interface Block {
    start: number;
    end: number;
}

export type SplitResult = { ok: true; cuts: number[] } | { ok: false; reason: "finest" };

export type JoinResult = { ok: true; cuts: number[] } | { ok: false; reason: "last-block" };

export function cutsOf(
    resolution: Resolution,
    ownCuts: readonly number[] | null,
): readonly number[] {
    return (
        ownCuts ?? Array.from({ length: minutesPerDay / resolution + 1 }, (_, i) => i * resolution)
    );
}

export function blocksOf(cuts: readonly number[]): Block[] {
    return cuts.slice(1).map((end, i) => ({ start: cuts[i], end }));
}

export function blockIndexAt(cuts: readonly number[], minute: Minute): number {
    const lastIndex = cuts.length - 2;
    const index = cuts.filter((cut) => cut <= minute).length - 1;
    return Math.min(Math.max(index, 0), lastIndex);
}

export function splitBlock(cuts: readonly number[], block: Block): SplitResult {
    const length = block.end - block.start;
    const step = resolutions.find((resolution) => resolution < length && length % resolution === 0);
    if (step === undefined) {
        return { ok: false, reason: "finest" };
    }
    const added = Array.from({ length: length / step - 1 }, (_, i) => block.start + step * (i + 1));
    return { ok: true, cuts: [...cuts, ...added].toSorted((first, second) => first - second) };
}

export function joinBlock(cuts: readonly number[], block: Block): JoinResult {
    if (block.end >= minutesPerDay) {
        return { ok: false, reason: "last-block" };
    }
    return { ok: true, cuts: cuts.filter((cut) => cut !== block.end) };
}
