import { createRouter, RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { routeTree } from "#/routeTree.gen.ts";
import { followSystemTheme } from "#/lib/theme/follow-system-theme.ts";
import "#/styles/global.css";

declare module "@tanstack/react-router" {
    interface Register {
        router: typeof router;
    }
}

const router = createRouter({ routeTree });

const root = document.getElementById("root");
if (!root) throw new Error("index.html has no #root element");

followSystemTheme();

createRoot(root).render(
    <StrictMode>
        <RouterProvider router={router} />
    </StrictMode>,
);
