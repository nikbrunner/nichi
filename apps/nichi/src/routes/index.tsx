import { appName } from "@nichi/core";
import { createFileRoute } from "@tanstack/react-router";
import styles from "./index.module.css";

const baseColors = [
    { name: "paper", use: "the background" },
    { name: "ink", use: "text" },
    { name: "muted", use: "secondary text" },
    { name: "accent", use: "the accent, and most derived mixes" },
    { name: "alert", use: "warnings, such as the clash badge" },
] as const;

const derivedColors = [
    { name: "line", use: "hairlines and borders, the header's edge" },
    { name: "line-subtle", use: "hairlines inside the day page" },
    { name: "rule", use: "stronger dividing rules" },
    { name: "hour-line", use: "the hour rows in the timeline" },
    { name: "minute-line", use: "the dashed minute rows" },
    { name: "accent-subtle", use: "quieter accent text" },
    { name: "surface", use: "time block cards" },
    { name: "hover", use: "hovered rows and buttons" },
    { name: "selection", use: "text selection" },
    { name: "selected", use: "selected rows" },
    { name: "range", use: "the range frame in the plan column" },
    { name: "scrollbar", use: "scrollbar thumb" },
    { name: "scrollbar-hover", use: "scrollbar thumb on hover" },
    { name: "shadow", use: "overlay shadows, such as the day picker" },
    { name: "shadow-subtle", use: "quieter shadows, such as the key hints" },
] as const;

function ColorGroup({
    title,
    colors,
}: {
    title: string;
    colors: readonly { name: string; use: string }[];
}) {
    return (
        <section className={styles.group}>
            <h2>{title}</h2>
            <ul className={styles.list}>
                {colors.map(({ name, use }) => (
                    <li key={name} className={styles.item}>
                        <span className={styles.swatch}>
                            <span
                                className={styles.fill}
                                style={{ backgroundColor: `var(--color-${name})` }}
                            />
                        </span>
                        <code>--color-{name}</code>
                        <span className={styles.use}>{use}</span>
                    </li>
                ))}
            </ul>
        </section>
    );
}

function ColorsPage() {
    return (
        <main className={styles.page}>
            <h1>{appName}</h1>
            <ColorGroup title="Base" colors={baseColors} />
            <ColorGroup title="Derived" colors={derivedColors} />
        </main>
    );
}

export const Route = createFileRoute("/")({ component: ColorsPage });
