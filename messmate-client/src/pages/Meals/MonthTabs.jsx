// pages/Meals/MonthTabs.jsx
// Summary tab (one row per member) and History tab (one row per day) of a month.

import { formatDate, formatMonth } from "../../utils/format";

const KINDS = ["breakfast", "lunch", "dinner", "guest", "total"];
const HeadCells = () => (
  <><th className="num">Breakfast</th><th className="num">Lunch</th><th className="num">Dinner</th><th className="num">Guest</th><th className="num">Total</th></>
);
const MealCells = ({ meals }) => KINDS.map((kind) => (
  <td key={kind} className={`num ${kind === "total" ? "font-semibold" : ""}`}>{meals[kind]}</td>
));

// ---------- Summary ----------
export const SummaryTab = ({ month, members }) => {
  const totals = Object.fromEntries(
    KINDS.map((kind) => [kind, members.reduce((sum, member) => sum + member.meals[kind], 0)])
  );
  return (
    <>
      <h2 className="mb-3">Monthly Summary: {formatMonth(month)}</h2>
      <div className="table-wrap">
        <table className="data-table">
          <thead><tr><th>Member</th><HeadCells /></tr></thead>
          <tbody>
            {members.map((member) => (
              <tr key={member.userId}><td>{member.name}{!member.isMember && " (left)"}</td><MealCells meals={member.meals} /></tr>
            ))}
          </tbody>
          <tfoot><tr><td>Total</td><MealCells meals={totals} /></tr></tfoot>
        </table>
      </div>
    </>
  );
};

// ---------- History ----------
// onEdit opens that day in the Daily tab (manager only, otherwise null)
export const HistoryTab = ({ month, days, onEdit }) => (
  <>
    <h2 className="mb-3">Meal History: {formatMonth(month)}</h2>
    {onEdit && <p className="hint mb-3">Click Edit to open that day in the Daily tab, change the meals and click Add meal to save.</p>}
    <div className="table-wrap">
      <table className="data-table">
        <thead><tr><th>Date</th><HeadCells />{onEdit && <th>Action</th>}</tr></thead>
        <tbody>
          {days.length === 0 && <tr><td colSpan={onEdit ? 7 : 6} className="empty">No meals in {formatMonth(month)}.</td></tr>}
          {days.map((day) => (
            <tr key={day.date}>
              <td className="whitespace-nowrap">{formatDate(day.date)}</td>
              <MealCells meals={day} />
              {onEdit && <td><button className="btn btn-line btn-sm" onClick={() => onEdit(day.date)}>Edit</button></td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </>
);
