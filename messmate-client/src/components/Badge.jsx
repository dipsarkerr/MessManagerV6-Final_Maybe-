// components/Badge.jsx - small coloured label (role, status)
const COLORS = {
  green: "border-primary bg-mint text-dark",
  grey: "border-[#dcdbd6] bg-sand text-muted",
  red: "border-error bg-error/10 text-error",
};

const Badge = ({ color = "grey", children }) => (
  <span className={`inline-block whitespace-nowrap rounded border px-2 py-px text-xs font-semibold ${COLORS[color]}`}>
    {children}
  </span>
);

export default Badge;
