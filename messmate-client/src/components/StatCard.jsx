// components/StatCard.jsx - small card with a label, a number and an optional note
const StatCard = ({ label, value, note, className = "" }) => (
  <div className="panel">
    <div className="mb-1 text-[13px] text-muted">{label}</div>
    <div className={`break-words text-xl font-semibold md:text-[22px] ${className}`}>{value}</div>
    {note && <div className="mt-1 text-xs text-muted">{note}</div>}
  </div>
);

// One row of four cards (two by two on small screens)
export const StatRow = ({ children }) => (
  <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">{children}</div>
);

export default StatCard;
