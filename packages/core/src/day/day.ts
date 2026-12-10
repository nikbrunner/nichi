import { z } from "zod";
import { entrySchema } from "#/entry/entry.ts";
import { timeBlockSchema } from "#/time-block/time-block.ts";

export const dayDateSchema = z.iso.date();

export type DayDate = z.infer<typeof dayDateSchema>;

export const daySchema = z.object({
    date: dayDateSchema,
    entries: z.array(entrySchema),
    timeBlocks: z.array(timeBlockSchema),
});

export type Day = z.infer<typeof daySchema>;
