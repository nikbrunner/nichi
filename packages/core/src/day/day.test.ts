import { describe, expect, it } from "vite-plus/test";
import { daySchema } from "./day.ts";

const day = {
    date: "2026-12-10",
    entries: [{ id: "e1", type: "plain", minute: null, level: 0, text: "morning pages" }],
    timeBlocks: [{ id: "t1", title: "Deep work", start: 540, end: 660 }],
};

describe("daySchema", () => {
    it("accepts a day with entries and time blocks", () => {
        expect(daySchema.safeParse(day).success).toBe(true);
    });

    it("accepts an empty day", () => {
        expect(daySchema.safeParse({ ...day, entries: [], timeBlocks: [] }).success).toBe(true);
    });

    it("rejects a date that is not a calendar day", () => {
        for (const date of ["2026-12-1", "2026-02-30", "10.12.2026", "2026-12-10T08:00"]) {
            expect(daySchema.safeParse({ ...day, date }).success).toBe(false);
        }
    });
});
