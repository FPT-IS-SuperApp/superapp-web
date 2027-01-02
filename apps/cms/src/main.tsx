import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/be-vietnam-pro/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "./index.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, Navigate, RouterProvider } from "react-router";
import { Only, Shell } from "./Shell";
import { AppPage } from "./features/apps/AppPage";
import { AppsPage } from "./features/apps/AppsPage";
import { RegisterPage } from "./features/apps/RegisterPage";
import { UploadPage } from "./features/apps/UploadPage";
import { DocsPage } from "./features/docs/DocsPage";
import { LoginPage } from "./features/login/LoginPage";
import { LogsPage } from "./features/logs/LogsPage";
import { OverviewPage } from "./features/overview/OverviewPage";
import { PeoplePage } from "./features/people/PeoplePage";
import { ReleasePage } from "./features/releases/ReleasePage";
import { ReleasesPage } from "./features/releases/ReleasesPage";
import { HistoryPage } from "./features/review/HistoryPage";
import { StatsPage } from "./features/stats/StatsPage";
import { QueuePage } from "./features/review/QueuePage";
import { ReviewPage } from "./features/review/ReviewPage";

const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  {
    element: <Shell />,
    children: [
      { path: "/", element: <OverviewPage /> },
      { path: "/apps", element: <AppsPage /> },
      { path: "/apps/new", element: <Only roles={["developer"]}><RegisterPage /></Only> },
      { path: "/apps/:code", element: <AppPage /> },
      { path: "/apps/:code/upload", element: <Only roles={["developer"]}><UploadPage /></Only> },
      { path: "/releases", element: <Only roles={["admin"]}><ReleasesPage /></Only> },
      { path: "/releases/:code", element: <Only roles={["admin"]}><ReleasePage /></Only> },
      { path: "/review", element: <Only roles={["reviewer"]}><QueuePage /></Only> },
      { path: "/review/:id", element: <Only roles={["reviewer"]}><ReviewPage /></Only> },
      { path: "/history", element: <Only roles={["reviewer"]}><HistoryPage /></Only> },
      { path: "/stats", element: <Only roles={["admin", "developer"]}><StatsPage /></Only> },
      { path: "/people", element: <Only roles={["admin"]}><PeoplePage /></Only> },
      { path: "/logs", element: <Only roles={["admin"]}><LogsPage /></Only> },
      { path: "/docs", element: <DocsPage /> },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
