// pages/Deposits/BalanceCards.jsx
// The right side of the Deposits page: account statement, adjustments and all balances.

import { useState } from "react";
import { FiEdit2, FiTrash2 } from "react-icons/fi";
import useAuth from "../../hooks/useAuth";
import useMess from "../../hooks/useMess";
import { balanceClass, formatDate, formatMoney } from "../../utils/format";

// One line: label on the left, amount on the right
const Line = ({ label, value, className = "" }) => (
  <div className="flex justify-between gap-3 py-1.5">
    <span>{label}</span>
    <span className={`whitespace-nowrap text-right ${className}`}>{value}</span>
  </div>
);

// ---------- Account statement ----------
export const Statement = ({ members, mealRate }) => {
  const { user } = useAuth();
  const { isManager } = useMess();
  const [memberId, setMemberId] = useState(user.id);
  // Someone without records in a newly chosen month is not in the list: show the user's own statement
  const row = members.find((member) => member.userId === memberId) || members.find((member) => member.userId === user.id);

  return (
    <section className="panel">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h2>Account statement</h2>
        {isManager && (
          <select className="control !w-auto" aria-label="Member" value={row.userId} onChange={(event) => setMemberId(event.target.value)}>
            {members.map((member) => <option key={member.userId} value={member.userId}>{member.name}</option>)}
          </select>
        )}
      </div>
      <Line label="Total deposits" value={formatMoney(row.deposits)} />
      <Line
        label={mealRate === null ? "Meal cost" : `Meal cost (${row.units} × ${formatMoney(mealRate)})`}
        value={row.cost === null ? "Not available" : formatMoney(-row.cost)}
      />
      <Line label="Balance adjustments" value={formatMoney(row.adjustments)} />
      <div className="mt-1 border-t border-line pt-1 font-semibold">
        <Line label="Remaining balance" value={formatMoney(row.balance)} className={balanceClass(row.balance)} />
      </div>
    </section>
  );
};

// ---------- Balance adjustments ----------
export const AdjustmentList = ({ adjustments, onEdit, onDelete }) => {
  const { isManager } = useMess();
  return (
    <section className="panel">
      <h2 className="mb-2">Balance adjustments</h2>
      {adjustments.length === 0 && <p className="empty">No balance adjustments this month</p>}
      <ul className="divide-y divide-line">
        {adjustments.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-2 py-2">
            <div className="min-w-0">
              {item.name}
              <small className="block break-words text-muted">{formatDate(item.date)} · {item.reason}</small>
            </div>
            <div className="flex shrink-0 items-center">
              <b className={`mr-1 ${balanceClass(item.amount)}`}>{item.amount > 0 && "+"}{formatMoney(item.amount)}</b>
              {isManager && (
                <>
                  <button className="icon-btn hover:bg-mint hover:text-primary" onClick={() => onEdit(item)} title="Edit" aria-label="Edit adjustment"><FiEdit2 size={15} /></button>
                  <button className="icon-btn" onClick={() => onDelete(item)} title="Delete" aria-label="Delete adjustment"><FiTrash2 size={16} /></button>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};

// ---------- All balances ----------
export const AllBalances = ({ members }) => {
  const { user } = useAuth();
  return (
    <section className="panel">
      <h2 className="mb-2">All balances</h2>
      {members.map((member) => (
        <Line
          key={member.userId}
          label={member.name + (member.userId === user.id ? " (you)" : "") + (member.isMember ? "" : " (left)")}
          value={formatMoney(member.balance)}
          className={balanceClass(member.balance)}
        />
      ))}
    </section>
  );
};
