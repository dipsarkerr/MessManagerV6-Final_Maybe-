// pages/Members/MemberCard.jsx - one member
import { FiEye, FiTrash2 } from "react-icons/fi";
import Badge from "../../components/Badge";
import { balanceClass, formatMoney, formatServerDate } from "../../utils/format";

// "Rahim Uddin" -> "RU"
const initials = (name) => name.split(/\s+/).map((word) => word[0]).join("").slice(0, 2).toUpperCase();

// The server sends null when this user may not see the contact details
const contact = (value, label) => (value === null ? `${label} hidden` : value || `No ${label.toLowerCase()}`);

const MemberCard = ({ member, isSelf, onRemove, onHistory }) => (
  <li className="flex min-w-0 flex-col rounded-box border border-line p-4">
    <div className="flex items-start gap-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-mint font-semibold text-dark">{initials(member.name)}</span>
      <div className="min-w-0 flex-1 text-xs text-muted">
        <p className="mb-1 flex flex-wrap items-center gap-1.5 text-sm font-semibold text-base-content">
          {member.name} {isSelf && <span className="text-xs font-normal text-muted">(you)</span>}
          <Badge color={member.role === "manager" ? "green" : "grey"}>{member.role === "manager" ? "Manager" : "Member"}</Badge>
        </p>
        <p>{contact(member.phone, "Phone")}{member.bloodGroup && ` · Blood ${member.bloodGroup}`}</p>
        <p className="truncate" title={member.email || ""}>{contact(member.email, "Email")}</p>
        <p>Joined {formatServerDate(member.joinedAt)}</p>
      </div>
      {onRemove && (
        <button className="icon-btn" onClick={onRemove} title="Remove" aria-label={`Remove ${member.name}`}><FiTrash2 size={16} /></button>
      )}
    </div>
    <div className="mt-3 rounded-md bg-sand px-3 py-2 text-xs">
      <strong className="block font-semibold">{member.units} meals this month</strong>
      <span className="text-muted">Balance <b className={balanceClass(member.balance)}>{formatMoney(member.balance)}</b></span>
    </div>
    {onHistory && (
      <button className="mt-2 flex items-center justify-center gap-1.5 rounded-md py-1.5 text-[13px] font-medium hover:bg-[#eef1ee]" onClick={onHistory}>
        <FiEye size={15} /> View history
      </button>
    )}
  </li>
);

export default MemberCard;
