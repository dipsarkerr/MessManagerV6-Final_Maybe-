// pages/Dashboard/Dashboard.jsx
// Overview of one month: the whole mess, my own numbers, the active poll, join requests and bazar.

import { useState } from "react";
import { Link } from "react-router-dom";
import { getBazar } from "../../api/bazarApi";
import { getSummary } from "../../api/messApi";
import JoinRequests from "../../components/JoinRequests";
import Loading from "../../components/Loading";
import MonthSelect from "../../components/MonthSelect";
import PageHead from "../../components/PageHead";
import StatCard from "../../components/StatCard";
import useAuth from "../../hooks/useAuth";
import useFetch from "../../hooks/useFetch";
import useMess from "../../hooks/useMess";
import { balanceClass, currentMonth, formatDate, formatDay, formatMoney, formatMonth, today } from "../../utils/format";
import ActivePoll from "./ActivePoll";

const Dashboard = () => {
  const { user } = useAuth();
  const { mess, messId, isManager } = useMess();
  const [month, setMonth] = useState(currentMonth());
  const { data, error } = useFetch(
    () => Promise.all([getSummary(messId, month), getBazar(messId, { month })]),
    [messId, month]
  );
  if (!data) return <Loading error={error} />;

  const [summary, bazar] = data;
  const mine = summary.members.find((row) => row.userId === user.id);
  const myBazar = bazar.filter((item) => item.purchaserId === user.id);

  const messRows = [
    ["Mess Balance", formatMoney(summary.messBalance)],
    ["Total Deposit", formatMoney(summary.totalDeposits)],
    ["Total Meals", summary.totalUnits],
    ["Total Meal Cost", formatMoney(summary.totalBazar)],
    ["Meal Rate", formatMoney(summary.mealRate)],
  ];

  return (
    <>
      <PageHead title={`Welcome back, ${user.name.split(" ")[0]}`} subtitle={`${mess.name} · ${formatDay(today())}`}>
        <MonthSelect value={month} onChange={setMonth} />
      </PageHead>

      {/* ---------- Mess Summary and My Summary ---------- */}
      <div className="mb-4 grid gap-4 lg:grid-cols-2">
        <section className="panel">
          <h2 className="mb-3">Mess Summary ({formatMonth(month)})</h2>
          <table className="data-table">
            <tbody>
              {messRows.map(([label, value]) => <tr key={label}><td>{label}</td><td className="num">{value}</td></tr>)}
            </tbody>
          </table>
          <Link to="../bazar" relative="path" className="mt-2 inline-block text-[13px] text-dark underline">Go to Bazar &amp; Meal Cost</Link>
        </section>
        <section>
          <h2 className="mb-2.5 text-[17px]">My Summary</h2>
          <div className="grid grid-cols-2 gap-3">
            <StatCard label="My Meals" value={mine.units} />
            <StatCard label="My Deposit" value={formatMoney(mine.deposits)} />
            <StatCard label="My Cost" value={formatMoney(mine.cost)} />
            <StatCard label="My Balance" value={formatMoney(mine.balance)} className={balanceClass(mine.balance)} />
          </div>
        </section>
      </div>

      {/* ---------- Poll and join requests (the poll is full width for members) ---------- */}
      <div className={`mb-4 grid gap-4 ${isManager ? "lg:grid-cols-2" : ""}`}>
        <ActivePoll />
        {isManager && <JoinRequests />}
      </div>

      {/* ---------- My Bazar Dates ---------- */}
      <section className="panel mb-4">
        <h2 className="mb-3">My Bazar Dates</h2>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Date</th><th>Description</th><th className="num">Amount</th></tr></thead>
            <tbody>
              {myBazar.length === 0 && <tr><td colSpan="3" className="empty">You have no bazar in {formatMonth(month)}.</td></tr>}
              {myBazar.map((item) => (
                <tr key={item.id}>
                  <td className="whitespace-nowrap">{formatDate(item.date)}</td>
                  <td>{item.description || "-"}</td>
                  <td className="num">{formatMoney(item.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ---------- Recent Bazar Transactions ---------- */}
      <section className="panel">
        <div className="mb-3 flex items-center justify-between">
          <h2>Recent Bazar Transactions</h2>
          <Link to="../bazar" relative="path" className="text-dark underline">View all</Link>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Date</th><th>Purchaser</th><th>Description</th><th className="num">Amount</th></tr></thead>
            <tbody>
              {bazar.length === 0 && <tr><td colSpan="4" className="empty">No bazar in {formatMonth(month)}.</td></tr>}
              {bazar.slice(0, 5).map((item) => (
                <tr key={item.id}>
                  <td className="whitespace-nowrap">{formatDate(item.date)}</td>
                  <td>{item.purchaserName}</td>
                  <td>{item.description || "-"}</td>
                  <td className="num">{formatMoney(item.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
};

export default Dashboard;
