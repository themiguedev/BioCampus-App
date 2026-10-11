import { lazy, Suspense } from "react";
import { createBrowserRouter } from "react-router";
import { MainLayout } from "./components/MainLayout";

// Lazy load pages for fast initial app startup and code-splitting
const Login = lazy(() => import("./pages/Login").then((m) => ({ default: m.Login })));
const Dashboard = lazy(() => import("./pages/Dashboard").then((m) => ({ default: m.Dashboard })));
const Recycling = lazy(() => import("./pages/Recycling").then((m) => ({ default: m.Recycling })));
const GreenAreas = lazy(() => import("./pages/GreenAreas").then((m) => ({ default: m.GreenAreas })));
const CommunityFeed = lazy(() => import("./pages/CommunityFeed").then((m) => ({ default: m.CommunityFeed })));
const ZonesCheckIn = lazy(() => import("./pages/ZonesCheckIn").then((m) => ({ default: m.ZonesCheckIn })));
const Ranking = lazy(() => import("./pages/Ranking").then((m) => ({ default: m.Ranking })));
const Profile = lazy(() => import("./pages/Profile").then((m) => ({ default: m.Profile })));
const Shop = lazy(() => import("./pages/Shop").then((m) => ({ default: m.Shop })));
const WeatherForecast = lazy(() => import("./pages/WeatherForecast").then((m) => ({ default: m.WeatherForecast })));
const BioKids = lazy(() => import("./pages/BioKids").then((m) => ({ default: m.BioKids })));

function LazyRoute({ Component }: { Component: React.ComponentType }) {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-[#2d7a4f] dark:text-[#52b788]">
          <div className="w-10 h-10 border-4 border-[#52b788]/30 border-t-[#52b788] rounded-full animate-spin" />
          <p className="text-xs font-semibold tracking-wide animate-pulse">Cargando BioCampus...</p>
        </div>
      }
    >
      <Component />
    </Suspense>
  );
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: <LazyRoute Component={Login} />,
  },
  {
    path: "/login",
    element: <LazyRoute Component={Login} />,
  },
  {
    path: "/app",
    Component: MainLayout,
    children: [
      { index: true, element: <LazyRoute Component={Dashboard} /> },
      { path: "recycling", element: <LazyRoute Component={Recycling} /> },
      { path: "green-areas", element: <LazyRoute Component={GreenAreas} /> },
      { path: "community", element: <LazyRoute Component={CommunityFeed} /> },
      { path: "checkin", element: <LazyRoute Component={ZonesCheckIn} /> },
      { path: "ranking", element: <LazyRoute Component={Ranking} /> },
      { path: "profile", element: <LazyRoute Component={Profile} /> },
      { path: "shop", element: <LazyRoute Component={Shop} /> },
      { path: "weather", element: <LazyRoute Component={WeatherForecast} /> },
      { path: "kids", element: <LazyRoute Component={BioKids} /> },
    ],
  },
]);
