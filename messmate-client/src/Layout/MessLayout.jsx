// Layout/MessLayout.jsx
// Layout of every page inside a mess: sidebar, top bar and the page itself.

import { useState } from "react";
import { Outlet, useParams } from "react-router-dom";
import MessProvider from "../providers/MessProvider";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";

const SIDEBAR_KEY = "messmate_sidebar";

const MessLayout = () => {
  const { messId } = useParams();
  // Big screens: the sidebar can shrink to an icon strip (remembered after a refresh)
  const [collapsed, setCollapsed] = useState(localStorage.getItem(SIDEBAR_KEY) === "collapsed");
  // Small screens: the sidebar slides in over the page
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleSidebar = () => {
    if (window.innerWidth < 1024) {
      setMobileOpen(!mobileOpen);
      return;
    }
    localStorage.setItem(SIDEBAR_KEY, collapsed ? "open" : "collapsed");
    setCollapsed(!collapsed);
  };

  return (
    <MessProvider>
      <Sidebar collapsed={collapsed} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className={`min-w-0 ${collapsed ? "lg:ml-16" : "lg:ml-64"}`}>
        <TopBar onToggleSidebar={toggleSidebar} />
        {/* key: switching to another mess starts the page fresh */}
        <main key={messId} className="mx-auto max-w-content px-3 py-4 sm:px-6 md:py-7">
          <Outlet />
        </main>
      </div>
    </MessProvider>
  );
};

export default MessLayout;
