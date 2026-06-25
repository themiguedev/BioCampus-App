import { createBrowserRouter } from "react-router";
import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import { Recycling } from "./pages/Recycling";
import { GreenAreas } from "./pages/GreenAreas";
import { ShadedRoutes } from "./pages/ShadedRoutes";
import { Ranking } from "./pages/Ranking";
import { Profile } from "./pages/Profile";
import { Shop } from "./pages/Shop";
import { MainLayout } from "./components/MainLayout";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Login,
  },
  {
    path: "/app",
    Component: MainLayout,
    children: [
      { index: true, Component: Dashboard },
      { path: "recycling", Component: Recycling },
      { path: "green-areas", Component: GreenAreas },
      { path: "shaded-routes", Component: ShadedRoutes },
      { path: "ranking", Component: Ranking },
      { path: "profile", Component: Profile },
      { path: "shop", Component: Shop },
    ],
  },
]);
