import HomePage from "./components/HomePage";
import AppLayout from "./components/AppLayout";
import ManagementLayout from "./features/management/components/ManagementLayout";
import ManagementHomePage from "./features/management/components/ManagementHomePage";
import { ProjectListPage, ProjectCreatePage, ProjectDetailPage } from "./features/management/components/ProjectPages";
import { SiteListPage, SiteCreatePage } from "./features/management/components/SitePages";
import SiteDetailPage from "./features/management/components/SiteDetailPage";
import SiteReportingPage from "./features/site-reporting/SiteReportingPage";
import { Outlet } from "react-router-dom";

const routes = [
  {
    path: "/",
    Component: AppLayout,
    children: [
      { path: "", Component: HomePage },
      {
        path: "management",
        Component: ManagementLayout,
        children: [
          { path: "", Component: ManagementHomePage },
          {
            path: "projects",
            Component: Outlet,
            children: [
              { path: "", Component: ProjectListPage },
              { path: "create", Component: ProjectCreatePage },
              {
                path: ":projectId",
                Component: Outlet,
                children: [
                  { path: "", Component: ProjectDetailPage },
                  {
                    path: "sites",
                    Component: Outlet,
                    children: [
                      { path: "", Component: SiteListPage },
                      { path: "create", Component: SiteCreatePage },
                      { path: ":siteId", Component: SiteDetailPage },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
      { path: "site-reporting", Component: SiteReportingPage },
    ],
  }
];

export default routes;
