import { z } from "zod";
import { minutesPerDay } from "#/timeline/minute.ts";

const dayEdgeSchema = z.int().min(0).max(minutesPerDay);

export const timeBlockSchema = z
    .object({
        id: z.string().min(1),
        title: z.string(),
        start: dayEdgeSchema,
        end: dayEdgeSchema,
    })
    .refine((timeBlock) => timeBlock.end > timeBlock.start, {
        path: ["end"],
        message: "end must be after start",
    });

export type TimeBlock = z.infer<typeof timeBlockSchema>;

export type StretchResult =
    | { ok: true; timeBlocks: TimeBlock[]; pushed: TimeBlock[] }
    | { ok: false; reason: "too-short" | "past-day-end" | "not-found" };

const minimumLength = 5;

function lengthOf(timeBlock: TimeBlock): number {
    return timeBlock.end - timeBlock.start;
}

export function stretchTimeBlock(
    timeBlocks: readonly TimeBlock[],
    change: { id: string; start: number; end: number },
): StretchResult {
    const ordered = timeBlocks.toSorted(
        (first, second) => first.start - second.start || lengthOf(second) - lengthOf(first),
    );
    const index = ordered.findIndex((timeBlock) => timeBlock.id === change.id);
    if (index === -1) {
        return { ok: false, reason: "not-found" };
    }
    if (change.end - change.start < minimumLength) {
        return { ok: false, reason: change.end > minutesPerDay ? "past-day-end" : "too-short" };
    }

    const result = ordered.map((timeBlock, i) =>
        i === index ? { ...timeBlock, start: change.start, end: change.end } : timeBlock,
    );
    for (let i = index + 1; i < result.length; i++) {
        const overlap = result[i - 1].end - result[i].start;
        if (overlap > 0) {
            result[i] = {
                ...result[i],
                start: result[i].start + overlap,
                end: result[i].end + overlap,
            };
        }
    }
    for (let i = index - 1; i >= 0; i--) {
        const overlap = result[i].end - result[i + 1].start;
        if (overlap > 0) {
            result[i] = {
                ...result[i],
                start: result[i].start - overlap,
                end: result[i].end - overlap,
            };
        }
    }

    if (result.some((timeBlock) => timeBlock.start < 0 || timeBlock.end > minutesPerDay)) {
        return { ok: false, reason: "past-day-end" };
    }
    const pushed = result.filter(
        (timeBlock, i) => i !== index && timeBlock.start !== ordered[i].start,
    );
    return { ok: true, timeBlocks: result, pushed };
}
