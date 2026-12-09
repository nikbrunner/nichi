import { defineConfig } from "vite-plus";

export default defineConfig({
    fmt: {
        printWidth: 100,
        tabWidth: 4,
        useTabs: false,
        semi: true,
        singleQuote: false,
        proseWrap: "preserve",
        sortPackageJson: false,
        ignorePatterns: [
            "package-lock.json",
            "**/routeTree.gen.ts",
            "handoffs/",
            "**/dist/",
            "apps/nichi/src-tauri/target/",
            "apps/nichi/src-tauri/gen/",
            "apps/nichi/src-tauri/icons/",
        ],
    },
    lint: {
        options: {
            typeAware: true,
        },
        plugins: ["typescript"],
        env: {
            browser: true,
            node: true,
        },
        ignorePatterns: [
            "**/node_modules/",
            "**/dist/",
            "**/routeTree.gen.ts",
            "apps/nichi/src-tauri/",
        ],
        rules: {
            "typescript/consistent-type-imports": "error",
            "typescript/consistent-type-assertions": ["error", { assertionStyle: "never" }],
            "typescript/no-non-null-assertion": "error",
            "no-restricted-imports": [
                "error",
                { patterns: [{ group: ["../**"], message: "Import through #/ instead." }] },
            ],
        },
    },
    staged: () => [
        "npm run --silent verify:format",
        "npm run --silent verify:lint",
        "npm run --silent verify:typecheck",
    ],
});
