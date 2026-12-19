// pages/Deposits/Deposits.jsx
// Deposits, account statement, balance adjustments and all balances of one month.

import { useState } from "react";
import { deleteAdjustment, deleteDeposit, getAdjustments, getDeposits } from "../../api/depositApi";
import { getSummary } from "../../api/messApi";
import Loading from "../../components/Loading";
import MonthSelect from "../../components/MonthSelect";
import PageHead from "../../components/PageHead";
import StatCard, { StatRow } from "../../components/StatCard";
import useAuth from "../../hooks/useAuth";
import useFetch from "../../hooks/useFetch";
import useMess from "../../hooks/useMess";
import { confirmAction, showError, showSuccess } from "../../utils/alerts";
import { balanceClass, currentMonth, formatMoney, formatMonth } from "../../utils/format";
import AdjustmentModal from "./AdjustmentModal";
import { AdjustmentList, AllBalances, Statement } from "./BalanceCards";
import DepositModal from "./DepositModal";
import DepositTable from "./DepositTable";

const Deposits = () => {
  const { user } = useAuth();
  const { messId, isManager } = useMess();
  const [month, setMonth] = useState(currentMonth());
  const [deposit, setDeposit] = useState(null); // {} = new, a record = edit, null = closed
  const [adjustment, setAdjustment] = useState(null);
  const { data, error, reload } = useFetch(
    () => Promise.all([getSummary(messId, month), getDeposits(messId, month), getAdjustments(messId, month)]),
    [messId, month]
  );
  if (!data) return <Loading error={error} />;

  const [summary, deposits, adjustments] = data;
  const { members, mealRate, totalDeposits, depositCount, depositorCount } = summary;
  const myBalance = members.find((row) => row.userId === user.id).balance;
  const dues = members.filter((row) => balanceClass(row.balance) === "due");
  const totalDue = dues.reduce((sum, row) => sum - row.balance, 0);

  // ---------- Delete (manager) ----------
  const handleDelete = async (question, deleteRecord, id) => {
    if (!(await confirmAction(question, "Delete"))) return;
    try {
      const result = await deleteRecord(messId, id);
      showSuccess(result.message);
    } catch (err) {
      showError(err.message);
    }
    reload();
  };

  return (
    <>
      <PageHead title="Deposits" subtitle="Deposits and adjustments count toward each member's balance.">
        <MonthSelect value={month} onChange={setMonth} />
        {isManager && (
          <>
            <button className="btn btn-line" onClick={() => setAdjustment({})}>+ Adjust balance</button>
            <button className="btn btn-primary" onClick={() => setDeposit({})}>+ Add deposit</button>
          </>
        )}
      </PageHead>

      <StatRow>
        <StatCard label="Total deposits" value={formatMoney(totalDeposits)} note={formatMonth(month)} />
        <StatCard label="Deposits recorded" value={depositCount} note={`from ${depositorCount} member${depositorCount === 1 ? "" : "s"}`} />
        <StatCard label="My balance" value={formatMoney(myBalance)} className={balanceClass(myBalance)} />
        <StatCard label="Members with a due" value={dues.length} className={dues.length ? "due" : ""} note={`${formatMoney(totalDue)} due in total`} />
      </StatRow>

      <div className="grid items-start gap-4 lg:grid-cols-[2fr_1fr]">
        <DepositTable
          deposits={deposits}
          month={month}
          onEdit={setDeposit}
          onDelete={(item) => handleDelete(`Delete this deposit of ${formatMoney(item.amount)}?`, deleteDeposit, item.id)}
        />
        <div className="grid min-w-0 gap-4">
          <Statement members={members} mealRate={mealRate} />
          <AdjustmentList
            adjustments={adjustments}
            onEdit={setAdjustment}
            onDelete={(item) => handleDelete("Delete this adjustment?", deleteAdjustment, item.id)}
          />
          <AllBalances members={members} />
        </div>
      </div>

      {deposit && <DepositModal item={deposit} people={members} onClose={() => setDeposit(null)} onSaved={reload} />}
      {adjustment && <AdjustmentModal item={adjustment} people={members} onClose={() => setAdjustment(null)} onSaved={reload} />}
    </>
  );
};

export default Deposits;
