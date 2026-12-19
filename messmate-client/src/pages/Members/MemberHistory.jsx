// pages/Members/MemberHistory.jsx - meals and deposits of one member in one month

import { useEffect, useRef, useState } from "react";
import { getMemberHistory } from "../../api/memberApi";
import MonthSelect from "../../components/MonthSelect";
import useFetch from "../../hooks/useFetch";
import useMess from "../../hooks/useMess";
import { currentMonth, formatDate, formatMoney, formatMonth } from "../../utils/format";

const STATUS_TEXT = { full: "Full", half: "Half", none: "No meal" };

const MemberHistory = ({ member, onClose }) => {
  const { messId } = useMess();
  const [month, setMonth] = useState(currentMonth());
  const { data, error } = useFetch(() => getMemberHistory(messId, member.userId, month), [messId, member.userId, month]);
  const boxRef = useRef(null);
  useEffect(() => {
    boxRef.current.scrollIntoView();
  }, []);

  const meals = data?.meals || [];
  const deposits = data?.deposits || [];
  const totalUnits = meals.reduce((sum, day) => sum + day.total, 0);
  const totalDeposits = deposits.reduce((sum, item) => sum + item.amount, 0);
  const emptyText = (name) => error || (data ? `No ${name} in ${formatMonth(month)}.` : "Loading...");

  return (
    <section className="panel" ref={boxRef}>
      <div className="mb-3 flex items-center justify-between">
        <h2>History: {member.name}</h2>
        <button className="btn btn-line btn-sm" onClick={onClose}>Close</button>
      </div>
      <div className="mb-4 w-40"><MonthSelect value={month} onChange={setMonth} /></div>

      {/* ---------- Meals ---------- */}
      <h3 className="mb-2">Meal History (Total units: {totalUnits})</h3>
      <div className="table-wrap mb-5">
        <table className="data-table">
          <thead><tr><th>Date</th><th>Breakfast</th><th>Lunch</th><th>Dinner</th><th className="num">Guest</th><th className="num">Units</th></tr></thead>
          <tbody>
            {meals.length === 0 && <tr><td colSpan="6" className="empty">{emptyText("meals")}</td></tr>}
            {meals.map((day) => (
              <tr key={day.date}>
                <td className="whitespace-nowrap">{formatDate(day.date)}</td>
                <td>{STATUS_TEXT[day.breakfast] || "-"}</td>
                <td>{STATUS_TEXT[day.lunch] || "-"}</td>
                <td>{STATUS_TEXT[day.dinner] || "-"}</td>
                <td className="num">{day.guest}</td>
                <td className="num">{day.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ---------- Deposits ---------- */}
      <h3 className="mb-2">Deposit History (Total: {formatMoney(totalDeposits)})</h3>
      <div className="table-wrap">
        <table className="data-table">
          <thead><tr><th>Date</th><th>Method</th><th>Reference</th><th className="num">Amount</th></tr></thead>
          <tbody>
            {deposits.length === 0 && <tr><td colSpan="4" className="empty">{emptyText("deposits")}</td></tr>}
            {deposits.map((item) => (
              <tr key={item.id}>
                <td className="whitespace-nowrap">{formatDate(item.date)}</td>
                <td>{item.method}</td>
                <td>{item.reference || "-"}</td>
                <td className="num">{formatMoney(item.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default MemberHistory;
