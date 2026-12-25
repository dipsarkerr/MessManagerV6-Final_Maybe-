// Layout/Sidebar.jsx - mess name, mess switcher and the main menu

import {
  FiBell, FiCalendar, FiCheckSquare, FiCoffee, FiCreditCard, FiGrid, FiLogOut, FiSettings, FiShoppingBag, FiUser, FiUsers,
} from "react-icons/fi";
import { NavLink, useNavigate } from "react-router-dom";
import { getMyMesses } from "../api/messApi";
import useAuth from "../hooks/useAuth";
import useFetch from "../hooks/useFetch";
import useMess from "../hooks/useMess";

const MENU = [
  { to: "dashboard", label: "Dashboard", Icon: FiGrid },
  { to: "members", label: "Members", Icon: FiUsers },
  { to: "meals", label: "Meal Management", Icon: FiCoffee },
  { to: "meal-cost", label: "Meal Cost", Icon: FiShoppingBag },
  { to: "schedule", label: "Bazar Schedule", Icon: FiCalendar },
  { to: "deposits", label: "Deposits", Icon: FiCreditCard },
  { to: "polls", label: "Weekend Poll", Icon: FiCheckSquare },
  { to: "notifications", label: "Notifications", Icon: FiBell },
  { to: "settings", label: "Mess Settings", Icon: FiSettings },
  { to: "profile", label: "Profile", Icon: FiUser },
];

const Sidebar = ({ collapsed, mobileOpen, onClose }) => {
  const { mess, messId, isManager, unread } = useMess();
  const { logOut } = useAuth();
  const navigate = useNavigate();
  const { data: messes } = useFetch(getMyMesses, [messId, mess.name]);

  // Text that disappears when the sidebar is an icon strip (big screens only)
  const hideText = collapsed ? "lg:hidden" : "";
  const linkClass = `mb-0.5 flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 ${collapsed ? "lg:justify-center lg:px-0" : ""}`;

  const handleSwitch = (event) => {
    onClose();
    navigate(event.target.value === "all" ? "/messes" : `/mess/${event.target.value}/dashboard`);
  };

  return (
    <>
      {/* Dark layer behind the open sidebar on small screens */}
      {mobileOpen && <div className="fixed inset-0 z-40 bg-neutral/40 lg:hidden" onClick={onClose} />}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 overflow-y-auto overflow-x-hidden border-r border-line bg-[#fafaf8] transition-transform lg:visible lg:translate-x-0
          ${mobileOpen ? "translate-x-0" : "invisible -translate-x-full"} ${collapsed ? "lg:w-16" : ""}`}
      >
        {/* ---------- Logo ---------- */}
        <div className={`flex h-14 items-center gap-2 border-b border-line px-4 text-[17px] font-semibold ${collapsed ? "lg:justify-center lg:px-0" : ""}`}>
          <img src="/logo.svg" alt="" className="h-7 w-7" />
          <span className={hideText}>MessMate</span>
        </div>

        {/* ---------- Mess name, role and switcher ---------- */}
        <div className={`mx-2 mt-3 rounded-lg border border-line bg-white px-3 py-2.5 ${hideText}`}>
          <div className="break-words text-[15px] font-semibold">{mess.name}</div>
          <div className="mb-2 text-[13px] text-primary">{isManager ? "Manager" : "Member"}</div>
          <label className="text-xs font-medium text-muted">
            Switch mess
            <select className="control mt-1 text-base-content" value={messId} onChange={handleSwitch}>
              {(messes || [mess]).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              <option value="all">All my messes...</option>
            </select>
          </label>
        </div>

        {/* ---------- Menu ---------- */}
        <nav className="p-2" aria-label="Main menu">
          {MENU.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              title={label}
              onClick={onClose}
              className={({ isActive }) => `${linkClass} ${isActive ? "bg-mint font-medium text-dark" : "hover:bg-[#eef1ee]"}`}
            >
              <Icon size={16} className="shrink-0" />
              <span className={hideText}>{label}</span>
              {to === "notifications" && unread > 0 && (
                <span className={`ml-auto text-xs font-semibold text-muted ${hideText}`}>{unread}</span>
              )}
            </NavLink>
          ))}
          <div className="mt-3 border-t border-line pt-2">
            <button type="button" title="Logout" className={`${linkClass} hover:bg-[#eef1ee]`} onClick={logOut}>
              <FiLogOut size={16} className="shrink-0" />
              <span className={hideText}>Logout</span>
            </button>
          </div>
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
