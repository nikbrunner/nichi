import { z } from "zod";

export const minutesPerDay = 1440;

export const minuteSchema = z
    .int()
    .min(0)
    .max(minutesPerDay - 1);

export type Minute = z.infer<typeof minuteSchema>;
