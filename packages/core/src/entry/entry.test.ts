import { describe, expect, it } from "vite-plus/test";
import {
    cycleTaskState,
    cycleType,
    entrySchema,
    toggleDropped,
    type Entry,
    type TaskState,
} from "./entry.ts";

const base = { id: "e1", minute: 570, level: 1, text: "write the spec" } as const;

function task(state: TaskState): Entry {
    return { ...base, type: "task", state };
}

const note: Entry = { ...base, type: "note" };
const idea: Entry = { ...base, type: "idea" };
const plain: Entry = { ...base, type: "plain" };

describe("entrySchema", () => {
    it("accepts a task with its state and a plain entry without one", () => {
        expect(entrySchema.safeParse(task("open")).success).toBe(true);
        expect(entrySchema.safeParse(plain).success).toBe(true);
    });

    it("rejects a task without a state", () => {
        expect(entrySchema.safeParse({ ...base, type: "task" }).success).toBe(false);
    });

    it("takes anytime as a null minute", () => {
        expect(entrySchema.safeParse({ ...plain, minute: null }).success).toBe(true);
    });

    it("rejects a minute outside 0 to 1439", () => {
        for (const minute of [-1, 1440, 12.5]) {
            expect(entrySchema.safeParse({ ...plain, minute }).success).toBe(false);
        }
        for (const minute of [0, 1439]) {
            expect(entrySchema.safeParse({ ...plain, minute }).success).toBe(true);
        }
    });

    it("rejects a negative or fractional level", () => {
        for (const level of [-1, 0.5]) {
            expect(entrySchema.safeParse({ ...plain, level }).success).toBe(false);
        }
    });

    it("takes a file id of letters, digits and dashes", () => {
        expect(entrySchema.safeParse({ ...plain, fileId: "a7f3-2" }).success).toBe(true);
        for (const fileId of ["", "a 7", "^a7f3"]) {
            expect(entrySchema.safeParse({ ...plain, fileId }).success).toBe(false);
        }
    });
});

describe("cycleTaskState", () => {
    it("steps open to started to done and back to open", () => {
        expect(cycleTaskState(task("open"))).toEqual(task("started"));
        expect(cycleTaskState(task("started"))).toEqual(task("done"));
        expect(cycleTaskState(task("done"))).toEqual(task("open"));
    });

    it("makes a migrated, scheduled or dropped task open", () => {
        for (const state of ["migrated", "scheduled", "dropped"] as const) {
            expect(cycleTaskState(task(state))).toEqual(task("open"));
        }
    });

    it("makes a note, idea or plain entry an open task", () => {
        for (const entry of [note, idea, plain]) {
            expect(cycleTaskState(entry)).toStrictEqual(task("open"));
        }
    });

    it("keeps id, file id, minute, level and text", () => {
        const entry: Entry = { ...task("open"), fileId: "a7f3", minute: null };
        expect(cycleTaskState(entry)).toEqual({ ...entry, state: "started" });
    });
});

describe("cycleType", () => {
    it("steps a task to a note, a note to an idea, an idea to plain and plain to an open task", () => {
        expect(cycleType(task("open"))).toStrictEqual(note);
        expect(cycleType(note)).toStrictEqual(idea);
        expect(cycleType(idea)).toStrictEqual(plain);
        expect(cycleType(plain)).toStrictEqual(task("open"));
    });

    it("turns a task into a note whatever its state", () => {
        for (const state of [
            "open",
            "started",
            "done",
            "migrated",
            "scheduled",
            "dropped",
        ] as const) {
            expect(cycleType(task(state))).toStrictEqual(note);
        }
    });

    it("keeps id, file id, minute, level and text", () => {
        const entry: Entry = { ...note, fileId: "a7f3", minute: null };
        expect(cycleType(entry)).toEqual({ ...entry, type: "idea" });
    });
});

describe("toggleDropped", () => {
    it("reopens a dropped task", () => {
        expect(toggleDropped(task("dropped"))).toEqual(task("open"));
    });

    it("drops any other task", () => {
        for (const state of ["open", "started", "done", "migrated", "scheduled"] as const) {
            expect(toggleDropped(task(state))).toEqual(task("dropped"));
        }
    });

    it("drops a note, idea or plain entry as a task", () => {
        for (const entry of [note, idea, plain]) {
            expect(toggleDropped(entry)).toStrictEqual(task("dropped"));
        }
    });

    it("keeps id, file id, minute, level and text", () => {
        const entry: Entry = { ...plain, fileId: "a7f3", minute: null };
        expect(toggleDropped(entry)).toEqual({ ...entry, type: "task", state: "dropped" });
    });
});
