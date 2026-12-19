// pages/Deposits/DepositTable.jsx
// Deposit history. The manager can filter, edit and delete. The server sends a member only their own.

import { useState } from "react";
import { FiTrash2 } from "react-icons/fi";
import useMess from "../../hooks/useMess";
import { formatDate, formatMoney, formatMonth } from "../../utils/format";

const DepositTable = ({ deposits, month, onEdit, onDelete }) => {
  const { isManager } = useMess();
  const [memberId, setMemberId] = useState("");

  // Filter options: everyone with a deposit in this month
  const people = Object.fromEntries(deposits.map((item) => [item.userId, item.name]));
  const selectedId = people[memberId] ? memberId : "";
  const shown = deposits.filter((item) => !selectedId || item.userId === selectedId);
  const total = shown.reduce((sum, item) => sum + item.amount, 0);

  return (
    <section className="panel">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2>{isManager ? "Deposit history" : "My deposits"}</h2>
        {isManager && (
          <select className="control !w-auto" aria-label="Member" value={selectedId} onChange={(event) => setMemberId(event.target.value)}>
            <option value="">All members</option>
            {Object.entries(people).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        )}
      </div>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr><th>Date</th><th>Member</th><th>Method</th><th>Reference</th><th className="num">Amount</th>{isManager && <th>Action</th>}</tr>
          </thead>
          <tbody>
            {shown.length === 0 && <tr><td colSpan={isManager ? 6 : 5} className="empty">No deposits in {formatMonth(month)}.</td></tr>}
            {shown.map((item) => (
              <tr key={item.id}>
                <td className="whitespace-nowrap">{formatDate(item.date)}</td>
                <td>{item.name}</td>
                <td>{item.method}</td>
                <td>{item.reference || "-"}</td>
                <td className="num">{formatMoney(item.amount)}</td>
                {isManager && (
                  <td>
                    <div className="flex items-center gap-1">
                      <button className="btn btn-line btn-sm" onClick={() => onEdit(item)}>Edit</button>
                      <button className="icon-btn" onClick={() => onDelete(item)} title="Delete" aria-label="Delete deposit"><FiTrash2 size={16} /></button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
          <tfoot><tr><td colSpan="4">Total</td><td className="num">{formatMoney(total)}</td>{isManager && <td />}</tr></tfoot>
        </table>
      </div>
    </section>
  );
};

export default DepositTable;
