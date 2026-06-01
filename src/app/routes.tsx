import { createBrowserRouter } from "react-router";
import { Home } from "./screens/Home";
import { EventDetail } from "./screens/EventDetail";
import { Wallet } from "./screens/Wallet";
import { StaffTerminal } from "./screens/StaffTerminal";
import { Tickets } from "./screens/Tickets";
import { Profile } from "./screens/Profile";
import { Login } from "./screens/Login";
import { Register } from "./screens/Register";
import { Smartwatch } from "./screens/Smartwatch";
import { ScreenDisplay } from "./screens/ScreenDisplay";
import { AdminDashboard } from "./screens/AdminDashboard";

export const router = createBrowserRouter([
  {
    path: "/login",
    Component: Login,
  },
  {
    path: "/register",
    Component: Register,
  },
  {
    path: "/",
    Component: Home,
  },
  {
    path: "/event/:id",
    Component: EventDetail,
  },
  {
    path: "/wallet",
    Component: Wallet,
  },
  {
    path: "/tickets",
    Component: Tickets,
  },
  {
    path: "/profile",
    Component: Profile,
  },
  {
    path: "/staff",
    Component: StaffTerminal,
  },
  {
    path: "/smartwatch",
    Component: Smartwatch,
  },
  {
    path: "/screen/:id?",
    Component: ScreenDisplay,
  },
  {
    path: "/admin",
    Component: AdminDashboard,
  },
]);
