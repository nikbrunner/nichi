import { describe, expect, it } from "vite-plus/test";
import { stretchTimeBlock, timeBlockSchema, type TimeBlock } from "./time-block.ts";

function timeBlock(id: string, start: number, end: number): TimeBlock {
    return { id, title: `block ${id}`, start, end };
}

describe("timeBlockSchema", () => {
    it("accepts a block that ends at the end of the day", () => {
        expect(timeBlockSchema.safeParse(timeBlock("a", 1380, 1440)).success).toBe(true);
    });

    it("rejects an end that is not after the start", () => {
        expect(timeBlockSchema.safeParse(timeBlock("a", 600, 600)).success).toBe(false);
        expect(timeBlockSchema.safeParse(timeBlock("a", 600, 540)).success).toBe(false);
    });

    it("rejects times outside the day", () => {
        expect(timeBlockSchema.safeParse(timeBlock("a", -5, 60)).success).toBe(false);
        expect(timeBlockSchema.safeParse(timeBlock("a", 1400, 1445)).success).toBe(false);
    });
});

describe("stretchTimeBlock", () => {
    const a = timeBlock("a", 540, 600);
    const b = timeBlock("b", 600, 660);
    const c = timeBlock("c", 660, 720);

    it("sets the start and end of a block that touches no other", () => {
        const result = stretchTimeBlock([a], { id: "a", start: 540, end: 630 });
        expect(result).toEqual({ ok: true, timeBlocks: [timeBlock("a", 540, 630)], pushed: [] });
    });

    it("pushes later blocks down by the overlap", () => {
        const result = stretchTimeBlock([a, b, c], { id: "a", start: 540, end: 630 });
        expect(result).toEqual({
            ok: true,
            timeBlocks: [
                timeBlock("a", 540, 630),
                timeBlock("b", 630, 690),
                timeBlock("c", 690, 750),
            ],
            pushed: [timeBlock("b", 630, 690), timeBlock("c", 690, 750)],
        });
    });

    it("pushes earlier blocks up by the overlap", () => {
        const result = stretchTimeBlock([a, b, c], { id: "c", start: 630, end: 720 });
        expect(result).toEqual({
            ok: true,
            timeBlocks: [
                timeBlock("a", 510, 570),
                timeBlock("b", 570, 630),
                timeBlock("c", 630, 720),
            ],
            pushed: [timeBlock("a", 510, 570), timeBlock("b", 570, 630)],
        });
    });

    it("pushes only as far as the blocks overlap", () => {
        const far = timeBlock("far", 800, 860);
        const result = stretchTimeBlock([a, b, far], { id: "a", start: 540, end: 630 });
        expect(result).toEqual({
            ok: true,
            timeBlocks: [timeBlock("a", 540, 630), timeBlock("b", 630, 690), far],
            pushed: [timeBlock("b", 630, 690)],
        });
    });

    it("pushes nothing when the new span touches no other block", () => {
        const result = stretchTimeBlock([a, b, c], { id: "b", start: 600, end: 630 });
        expect(result).toEqual({
            ok: true,
            timeBlocks: [a, timeBlock("b", 600, 630), c],
            pushed: [],
        });
    });

    it("keeps the order of the blocks and returns them ordered by start", () => {
        const result = stretchTimeBlock([c, a, b], { id: "a", start: 600, end: 700 });
        expect(result).toEqual({
            ok: true,
            timeBlocks: [
                timeBlock("a", 600, 700),
                timeBlock("b", 700, 760),
                timeBlock("c", 760, 820),
            ],
            pushed: [timeBlock("b", 700, 760), timeBlock("c", 760, 820)],
        });
    });

    it("leaves no two blocks overlapping", () => {
        const result = stretchTimeBlock([a, b, c], { id: "b", start: 570, end: 700 });
        expect(result.ok).toBe(true);
        if (result.ok) {
            const ends = result.timeBlocks.map((block) => block.end);
            const starts = result.timeBlocks.map((block) => block.start);
            expect(starts.slice(1).every((start, i) => start >= ends[i])).toBe(true);
        }
    });

    it("fails when the block would be shorter than 5 minutes", () => {
        expect(stretchTimeBlock([a], { id: "a", start: 540, end: 544 })).toEqual({
            ok: false,
            reason: "too-short",
        });
        expect(stretchTimeBlock([a], { id: "a", start: 600, end: 540 })).toEqual({
            ok: false,
            reason: "too-short",
        });
    });

    it("accepts a block of exactly 5 minutes", () => {
        expect(stretchTimeBlock([a], { id: "a", start: 540, end: 545 }).ok).toBe(true);
    });

    it("fails past the day's edge when the push would leave the day", () => {
        const late = timeBlock("late", 1380, 1440);
        expect(stretchTimeBlock([a, late], { id: "a", start: 1300, end: 1400 })).toEqual({
            ok: false,
            reason: "past-day-end",
        });
        expect(stretchTimeBlock([a, late], { id: "late", start: 1380, end: 1445 })).toEqual({
            ok: false,
            reason: "past-day-end",
        });
        expect(stretchTimeBlock([a], { id: "a", start: -10, end: 60 })).toEqual({
            ok: false,
            reason: "past-day-end",
        });
    });

    it("names the day's edge, not the length, when the end passes 1440", () => {
        expect(stretchTimeBlock([a], { id: "a", start: 1440, end: 1443 })).toEqual({
            ok: false,
            reason: "past-day-end",
        });
    });

    it("fails for an id that is not among the blocks", () => {
        expect(stretchTimeBlock([a], { id: "x", start: 540, end: 600 })).toEqual({
            ok: false,
            reason: "not-found",
        });
    });

    it("does not change the blocks it was given", () => {
        const input = [a, b];
        stretchTimeBlock(input, { id: "a", start: 540, end: 640 });
        expect(input).toEqual([timeBlock("a", 540, 600), timeBlock("b", 600, 660)]);
    });
});
