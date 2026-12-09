import { z } from "zod";

const colorSchema = z
    .string()
    .regex(/^(#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})|oklch\([^;{}]+\))$/i);

export const themeSchema = z.strictObject({
    name: z.string().regex(/^[a-z0-9-]+$/),
    appearance: z.enum(["light", "dark"]),
    colors: z.strictObject({
        paper: colorSchema,
        ink: colorSchema,
        muted: colorSchema,
        accent: colorSchema,
        alert: colorSchema,
    }),
});

export type Theme = z.infer<typeof themeSchema>;
