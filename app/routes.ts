import HomePage from "./components/HomePage";
import ManagementHomePage from "./features/management/components/ManagementHomePage";
import ProjectPage from "./features/management/components/ProjectPage";
import SiteReportingPage from "./features/site-reporting/SiteReportingPage";

const routes = [
  {
    path: "/",
    Component: HomePage
  },
  {
    path: "/management",
    Component: ManagementHomePage
  },
  {
    path: "/management/projects/:id",
    Component: ProjectPage
  },
  {
    path: "/site-reporting",
    Component: SiteReportingPage
  }
];

export default routes;
