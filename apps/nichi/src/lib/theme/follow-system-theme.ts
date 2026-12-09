import inkDark from "#/themes/ink-dark.json";
import inkLight from "#/themes/ink-light.json";
import { themeSchema, type Theme } from "./theme.schema.ts";

const builtInThemes = [inkLight, inkDark].map((theme) => themeSchema.parse(theme));

function toRule(theme: Theme): string {
    const declarations = Object.entries(theme.colors).map(
        ([key, value]) => `--color-${key}: ${value};`,
    );
    declarations.push(`color-scheme: ${theme.appearance};`);
    return `[data-theme="${theme.name}"] { ${declarations.join(" ")} }`;
}

export function followSystemTheme(): void {
    const style = document.createElement("style");
    style.textContent = builtInThemes.map(toRule).join("\n");
    document.head.append(style);

    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)");

    function followSystem() {
        document.documentElement.dataset.theme = prefersDark.matches ? "ink-dark" : "ink-light";
    }

    followSystem();

    prefersDark.addEventListener("change", followSystem);
}
