import { describe, expect, it } from "vite-plus/test";
import inkDark from "#/themes/ink-dark.json";
import inkLight from "#/themes/ink-light.json";
import { themeSchema } from "./theme.schema.ts";

function withPaper(paper: string) {
    return { ...inkLight, colors: { ...inkLight.colors, paper } };
}

describe("themeSchema", () => {
    it("accepts the built-in themes", () => {
        expect(themeSchema.parse(inkLight).name).toBe("ink-light");
        expect(themeSchema.parse(inkDark).name).toBe("ink-dark");
    });

    it("rejects a theme missing a colour", () => {
        const { alert: _alert, ...colors } = inkLight.colors;
        expect(themeSchema.safeParse({ ...inkLight, colors }).success).toBe(false);
    });

    it("rejects an unknown key", () => {
        const topLevel = { ...inkLight, extra: "#000000" };
        const color = { ...inkLight, colors: { ...inkLight.colors, extra: "#000000" } };
        expect(themeSchema.safeParse(topLevel).success).toBe(false);
        expect(themeSchema.safeParse(color).success).toBe(false);
    });

    it("rejects a bad colour", () => {
        for (const paper of ["white", "#ff", "#12345", "rgb(0 0 0)", "oklch(0 0 0); x: y"]) {
            expect(themeSchema.safeParse(withPaper(paper)).success).toBe(false);
        }
    });

    it("accepts hex and oklch colours", () => {
        for (const paper of ["#fff", "#ffffff", "#ffffff80", "oklch(0.98 0.01 90)"]) {
            expect(themeSchema.safeParse(withPaper(paper)).success).toBe(true);
        }
    });
});
