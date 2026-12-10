import { describe, expect, it } from "vite-plus/test";
import { blockIndexAt, blocksOf, cutsOf, joinBlock, resolutions, splitBlock } from "./blocks.ts";

describe("resolutions", () => {
    it("run from 1 hour down to 5 minutes", () => {
        expect(resolutions).toEqual([60, 30, 15, 5]);
    });
});

describe("cutsOf", () => {
    it("cuts the day into equal blocks at the resolution when the day has no cuts of its own", () => {
        expect(cutsOf(60, null)).toEqual([
            0, 60, 120, 180, 240, 300, 360, 420, 480, 540, 600, 660, 720, 780, 840, 900, 960, 1020,
            1080, 1140, 1200, 1260, 1320, 1380, 1440,
        ]);
        expect(cutsOf(5, null)).toHaveLength(289);
        expect(cutsOf(30, null).slice(0, 4)).toEqual([0, 30, 60, 90]);
    });

    it("uses the day's own cuts when it has them", () => {
        const own = [0, 90, 1440];
        expect(cutsOf(60, own)).toEqual(own);
    });
});

describe("blocksOf", () => {
    it("pairs each cut with the next", () => {
        expect(blocksOf([0, 90, 120, 1440])).toEqual([
            { start: 0, end: 90 },
            { start: 90, end: 120 },
            { start: 120, end: 1440 },
        ]);
    });

    it("gives a day at 60 minutes 24 blocks", () => {
        expect(blocksOf(cutsOf(60, null))).toHaveLength(24);
    });
});

describe("blockIndexAt", () => {
    const cuts = [0, 60, 90, 120, 1440];

    it("finds the block that holds a minute", () => {
        expect(blockIndexAt(cuts, 0)).toBe(0);
        expect(blockIndexAt(cuts, 59)).toBe(0);
        expect(blockIndexAt(cuts, 60)).toBe(1);
        expect(blockIndexAt(cuts, 89)).toBe(1);
        expect(blockIndexAt(cuts, 90)).toBe(2);
        expect(blockIndexAt(cuts, 1439)).toBe(3);
    });

    it("takes the first block for a minute before the first cut", () => {
        expect(blockIndexAt([30, 60, 1440], 10)).toBe(0);
    });
});

describe("splitBlock", () => {
    it("splits an hour into two 30-minute blocks", () => {
        const result = splitBlock([0, 60, 120], { start: 60, end: 120 });
        expect(result).toEqual({ ok: true, cuts: [0, 60, 90, 120] });
    });

    it("splits 30 minutes into two 15s and 15 into three 5s", () => {
        expect(splitBlock([0, 30], { start: 0, end: 30 })).toEqual({ ok: true, cuts: [0, 15, 30] });
        expect(splitBlock([0, 15], { start: 0, end: 15 })).toEqual({
            ok: true,
            cuts: [0, 5, 10, 15],
        });
    });

    it("steps by the first resolution below the length that divides it", () => {
        expect(splitBlock([0, 90], { start: 0, end: 90 })).toEqual({
            ok: true,
            cuts: [0, 30, 60, 90],
        });
        expect(splitBlock([0, 120], { start: 0, end: 120 })).toEqual({
            ok: true,
            cuts: [0, 60, 120],
        });
        expect(splitBlock([0, 45], { start: 0, end: 45 })).toEqual({
            ok: true,
            cuts: [0, 15, 30, 45],
        });
    });

    it("keeps the cuts outside the block", () => {
        const result = splitBlock([0, 45, 105, 1440], { start: 45, end: 105 });
        expect(result).toEqual({ ok: true, cuts: [0, 45, 75, 105, 1440] });
    });

    it("fails on a block of 5 minutes", () => {
        expect(splitBlock([0, 5, 10], { start: 0, end: 5 })).toEqual({
            ok: false,
            reason: "finest",
        });
    });
});

describe("joinBlock", () => {
    it("removes the cut at the end of the block", () => {
        expect(joinBlock([0, 30, 60, 120], { start: 30, end: 60 })).toEqual({
            ok: true,
            cuts: [0, 30, 120],
        });
    });

    it("fails on the last block", () => {
        expect(joinBlock([0, 60, 1440], { start: 60, end: 1440 })).toEqual({
            ok: false,
            reason: "last-block",
        });
    });

    it("undoes a split", () => {
        const cuts = [0, 60, 120];
        const split = splitBlock(cuts, { start: 0, end: 60 });
        expect(split.ok && joinBlock(split.cuts, { start: 0, end: 30 })).toEqual({
            ok: true,
            cuts,
        });
    });
});
