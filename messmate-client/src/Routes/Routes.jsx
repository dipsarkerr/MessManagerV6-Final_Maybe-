// Routes/Routes.jsx
// Every page and its address.

import { createBrowserRouter, Navigate } from "react-router-dom";
import Main from "../Layout/Main";
import MessLayout from "../Layout/MessLayout";
import PrivateRoutes from "./PrivateRoutes";
import PublicOnly from "./PublicOnly";
import Landing from "../pages/Landing/Landing";
import Login from "../pages/Auth/Login";
import Register from "../pages/Auth/Register";
import ForgotPassword from "../pages/Auth/ForgotPassword";
import MyMesses from "../pages/MyMesses/MyMesses";
import Dashboard from "../pages/Dashboard/Dashboard";
import Members from "../pages/Members/Members";
import Meals from "../pages/Meals/Meals";
import Bazar from "../pages/Bazar/Bazar";
import Schedule from "../pages/Schedule/Schedule";
import Deposits from "../pages/Deposits/Deposits";
import Polls from "../pages/Polls/Polls";
import Notifications from "../pages/Notifications/Notifications";
import Settings from "../pages/Settings/Settings";
import Profile from "../pages/Profile/Profile";
import NotFound from "../pages/NotFound/NotFound";

export const router = createBrowserRouter([
  // ---------- Public pages ----------
  {
    path: "/",
    element: <Main />,
    children: [
      { index: true, element: <Landing /> },
      { path: "forgot-password", element: <ForgotPassword /> },
    ],
  },
  { path: "/login", element: <PublicOnly><Login /></PublicOnly> },
  { path: "/register", element: <PublicOnly><Register /></PublicOnly> },

  // ---------- After login ----------
  { path: "/messes", element: <PrivateRoutes><MyMesses /></PrivateRoutes> },
  { path: "/join/:code", element: <PrivateRoutes><MyMesses /></PrivateRoutes> },

  // ---------- Inside a mess ----------
  {
    path: "/mess/:messId",
    element: <PrivateRoutes><MessLayout /></PrivateRoutes>,
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      { path: "dashboard", element: <Dashboard /> },
      { path: "members", element: <Members /> },
      { path: "meals", element: <Meals /> },
      { path: "meal-cost", element: <Bazar /> },
      { path: "schedule", element: <Schedule /> },
      { path: "deposits", element: <Deposits /> },
      { path: "polls", element: <Polls /> },
      { path: "notifications", element: <Notifications /> },
      { path: "settings", element: <Settings /> },
      { path: "profile", element: <Profile /> },
    ],
  },
  { path: "*", element: <NotFound /> },
]);
