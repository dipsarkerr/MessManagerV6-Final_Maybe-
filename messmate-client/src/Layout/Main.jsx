// Layout/Main.jsx - public pages: navbar on top, footer below
import { Outlet } from "react-router-dom";
import Footer from "../pages/Shared/Footer";
import NavBar from "../pages/Shared/NavBar";

const Main = () => (
  <div className="flex min-h-screen flex-col">
    <NavBar />
    <main className="flex-1"><Outlet /></main>
    <Footer />
  </div>
);

export default Main;
