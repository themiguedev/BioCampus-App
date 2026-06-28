import { createBrowserRouter } from "react-router";
import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import { Recycling } from "./pages/Recycling";
import { GreenAreas } from "./pages/GreenAreas";
import { CommunityFeed } from "./pages/CommunityFeed";
import { ZonesCheckIn } from "./pages/ZonesCheckIn";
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
      { path: "community", Component: CommunityFeed },
      { path: "checkin", Component: ZonesCheckIn },
      { path: "ranking", Component: Ranking },
      { path: "profile", Component: Profile },
      { path: "shop", Component: Shop },
    ],
  },
]);
