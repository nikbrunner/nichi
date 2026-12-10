import { z } from "zod";
import { minuteSchema } from "#/timeline/minute.ts";

export const taskStateSchema = z.enum([
    "open",
    "started",
    "done",
    "migrated",
    "scheduled",
    "dropped",
]);

export type TaskState = z.infer<typeof taskStateSchema>;

const entryBaseSchema = z.object({
    id: z.string().min(1),
    fileId: z
        .string()
        .regex(/^[A-Za-z0-9-]+$/)
        .optional(),
    minute: minuteSchema.nullable(),
    level: z.int().min(0),
    text: z.string(),
});

type EntryBase = z.infer<typeof entryBaseSchema>;

export const entrySchema = z.discriminatedUnion("type", [
    entryBaseSchema.extend({ type: z.literal("task"), state: taskStateSchema }),
    entryBaseSchema.extend({ type: z.literal("note") }),
    entryBaseSchema.extend({ type: z.literal("idea") }),
    entryBaseSchema.extend({ type: z.literal("plain") }),
]);

export type Entry = z.infer<typeof entrySchema>;

function withoutType(entry: Entry): EntryBase {
    if (entry.type === "task") {
        const { type: _type, state: _state, ...rest } = entry;
        return rest;
    }
    const { type: _type, ...rest } = entry;
    return rest;
}

function toTask(entry: Entry, state: TaskState): Entry {
    return { ...withoutType(entry), type: "task", state };
}

export function cycleTaskState(entry: Entry): Entry {
    if (entry.type !== "task") {
        return toTask(entry, "open");
    }
    switch (entry.state) {
        case "open":
            return { ...entry, state: "started" };
        case "started":
            return { ...entry, state: "done" };
        case "done":
        case "migrated":
        case "scheduled":
        case "dropped":
            return { ...entry, state: "open" };
    }
}

export function cycleType(entry: Entry): Entry {
    switch (entry.type) {
        case "task":
            return { ...withoutType(entry), type: "note" };
        case "note":
            return { ...withoutType(entry), type: "idea" };
        case "idea":
            return { ...withoutType(entry), type: "plain" };
        case "plain":
            return toTask(entry, "open");
    }
}

export function toggleDropped(entry: Entry): Entry {
    if (entry.type === "task" && entry.state === "dropped") {
        return { ...entry, state: "open" };
    }
    return toTask(entry, "dropped");
}
