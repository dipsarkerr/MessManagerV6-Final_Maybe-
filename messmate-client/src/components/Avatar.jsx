// components/Avatar.jsx - round mark with the first letters of a name
const Avatar = ({ name }) => (
  <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-mint text-xs font-semibold text-dark">
    {name.split(" ").filter(Boolean).slice(0, 2).map((word) => word[0].toUpperCase()).join("")}
  </span>
);

export default Avatar;
