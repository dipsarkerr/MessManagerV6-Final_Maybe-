// pages/Bazar/Bazar.jsx
// Bazar & Meal Cost: month totals, filters and the transaction history.

import { useState } from "react";
import { deleteBazar, getBazar } from "../../api/bazarApi";
import { getSummary } from "../../api/messApi";
import Loading from "../../components/Loading";
import MonthSelect from "../../components/MonthSelect";
import PageHead from "../../components/PageHead";
import StatCard, { StatRow } from "../../components/StatCard";
import useFetch from "../../hooks/useFetch";
import useMess from "../../hooks/useMess";
import { confirmAction, showError, showSuccess } from "../../utils/alerts";
import { currentMonth, formatDate, formatMoney, formatMonth } from "../../utils/format";
import BazarModal from "./BazarModal";

const Bazar = () => {
  const { messId, isManager } = useMess();
  const [month, setMonth] = useState(currentMonth());
  const [date, setDate] = useState("");
  const [purchaser, setPurchaser] = useState("");
  const [editing, setEditing] = useState(null); // {} = new cost, a record = edit it, null = closed

  const summary = useFetch(() => getSummary(messId, month), [messId, month]);
  const bazar = useFetch(() => getBazar(messId, { month, date, purchaser }), [messId, month, date, purchaser]);
  // Everyone who was ever in this list, so old purchasers can be found too
  const people = useFetch(() => getBazar(messId, { month }), [messId, month]);

  if (!summary.data || !bazar.data || !people.data) {
    return <Loading error={summary.error || bazar.error || people.error} />;
  }
  const { totalBazar, totalUnits, mealRate, totalDeposits, members } = summary.data;
  const listTotal = bazar.data.reduce((sum, item) => sum + item.amount, 0);

  // Current members and the purchasers of this month: { id: name }
  const purchasers = Object.fromEntries([
    ...members.filter((member) => member.isMember).map((member) => [member.userId, member.name]),
    ...people.data.map((item) => [item.purchaserId, item.purchaserName]),
  ]);

  const reloadAll = () => {
    summary.reload();
    bazar.reload();
    people.reload();
  };

  const handleMonth = (newMonth) => {
    setMonth(newMonth);
    setDate(""); // filters of the old month may not fit the new one
    setPurchaser("");
  };

  const handleDelete = async (item) => {
    if (!(await confirmAction(`Delete this bazar cost of ${formatMoney(item.amount)}?`, "Delete"))) return;
    try {
      await deleteBazar(messId, item.id);
      showSuccess("Bazar cost deleted.");
    } catch (err) {
      showError(err.message);
    }
    reloadAll();
  };

  return (
    <>
      <PageHead title="Bazar & Meal Cost">
        <MonthSelect value={month} onChange={handleMonth} />
        {isManager && <button className="btn btn-primary" onClick={() => setEditing({})}>+ Add Cost</button>}
      </PageHead>

      <StatRow>
        <StatCard label="Total Bazar Cost" value={formatMoney(totalBazar)} />
        <StatCard label="Total Meal Units" value={totalUnits} />
        <StatCard label="Meal Rate" value={formatMoney(mealRate)} />
        <StatCard label="Total Deposits" value={formatMoney(totalDeposits)} />
      </StatRow>

      <section className="panel">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2>Transaction History</h2>
          <strong className="font-semibold">Total bazar in {formatMonth(month)}: {formatMoney(totalBazar)}</strong>
        </div>

        {/* ---------- Filters ---------- */}
        <div className="mb-3 flex flex-wrap items-end gap-3">
          <label className="min-w-36">
            <span className="field-label">Exact date</span>
            <input type="date" className="control" value={date} onChange={(event) => setDate(event.target.value)} />
          </label>
          <label className="min-w-40">
            <span className="field-label">Purchaser</span>
            <select className="control" value={purchaser} onChange={(event) => setPurchaser(event.target.value)}>
              <option value="">All members</option>
              {Object.entries(purchasers).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
            </select>
          </label>
          <button className="btn btn-line" onClick={() => { setDate(""); setPurchaser(""); }}>Clear filters</button>
        </div>

        {/* ---------- Table ---------- */}
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr><th>Date</th><th>Purchaser</th><th>Description</th><th>Note</th><th className="num">Amount</th>{isManager && <th>Action</th>}</tr>
            </thead>
            <tbody>
              {bazar.data.length === 0 && <tr><td colSpan={isManager ? 6 : 5} className="empty">No bazar transactions found.</td></tr>}
              {bazar.data.map((item) => (
                <tr key={item.id}>
                  <td className="whitespace-nowrap">{formatDate(item.date)}</td>
                  <td>{item.purchaserName}</td>
                  <td>{item.description || "-"}</td>
                  <td>{item.note || "-"}</td>
                  <td className="num">{formatMoney(item.amount)}</td>
                  {isManager && (
                    <td>
                      <div className="flex gap-1.5">
                        <button className="btn btn-line btn-sm" onClick={() => setEditing(item)}>Edit</button>
                        <button className="btn btn-error btn-sm" onClick={() => handleDelete(item)}>Delete</button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr><td colSpan="4">Total of this list</td><td className="num">{formatMoney(listTotal)}</td>{isManager && <td />}</tr>
            </tfoot>
          </table>
        </div>
      </section>

      {editing && <BazarModal item={editing} people={members} onClose={() => setEditing(null)} onSaved={reloadAll} />}
    </>
  );
};

export default Bazar;
