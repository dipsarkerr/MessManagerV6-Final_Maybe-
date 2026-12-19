// pages/Meals/DailyTab.jsx
// The daily table: one row per member with + / - counters. Members see only the numbers.

import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import Badge from "../../components/Badge";
import Loading from "../../components/Loading";
import { addDays, formatDay } from "../../utils/format";

// Meals step 0 -> 0.5 -> 1. Guests step by 1 and have no upper limit.
const COLUMNS = [
  { kind: "breakfast", label: "Breakfast", step: 0.5, max: 1 },
  { kind: "lunch", label: "Lunch", step: 0.5, max: 1 },
  { kind: "dinner", label: "Dinner", step: 0.5, max: 1 },
  { kind: "guest", label: "Guest", step: 1, max: Infinity },
];

const rowTotal = (row) => COLUMNS.reduce((sum, { kind }) => sum + row[kind], 0);

// ---------- One counter ----------
const Counter = ({ label, value, step, max, onChange }) => {
  const buttonClass =
    "h-7 w-7 rounded-md border border-line bg-white leading-none enabled:hover:border-primary enabled:hover:bg-mint disabled:text-[#c9c8c3]";
  return (
    <div className="inline-flex items-center gap-1.5">
      <button type="button" className={buttonClass} disabled={value <= 0} onClick={() => onChange(value - step)} aria-label={`Less ${label}`}>−</button>
      <span className="min-w-6 text-center">{value}</span>
      <button type="button" className={buttonClass} disabled={value >= max} onClick={() => onChange(value + step)} aria-label={`More ${label}`}>+</button>
    </div>
  );
};

const DailyTab = ({ date, rows, changed, isManager, onDateChange, onMealChange, onFill }) => (
  <>
    {/* ---------- Day picker ---------- */}
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
      <div className="flex items-center gap-1.5">
        <button className="btn btn-line btn-sm px-2" onClick={() => onDateChange(addDays(date, -1))} aria-label="Previous day"><FiChevronLeft size={16} /></button>
        <input type="date" className="control !w-auto" aria-label="Date" value={date} onChange={(event) => onDateChange(event.target.value)} />
        <button className="btn btn-line btn-sm px-2" onClick={() => onDateChange(addDays(date, 1))} aria-label="Next day"><FiChevronRight size={16} /></button>
        <span className="ml-1.5 whitespace-nowrap text-muted">{formatDay(date)}</span>
      </div>
      {isManager && <button className="btn btn-line btn-sm" onClick={onFill} disabled={!rows}>Fill default meals</button>}
    </div>

    {!isManager && <p className="hint mb-3">Only the manager can enter or change meal records.</p>}
    {changed && (
      <p role="alert" className="mb-3 rounded border border-error bg-error/10 px-3 py-2 text-error">
        Changes are not saved yet. Click Add meal to save everyone&apos;s meals for this day.
      </p>
    )}

    {/* ---------- Table ---------- */}
    {!rows && <Loading />}
    {rows && (
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th className="sticky left-0">Member</th>
              {COLUMNS.map(({ kind, label }) => <th key={kind} className="center">{label}</th>)}
              <th className="num">Total</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.userId}>
                <td className="sticky left-0 min-w-32 bg-white">
                  {row.name}{" "}
                  {!row.isMember && <Badge>Left</Badge>}
                  {row.isMember && !row.mealOn && <Badge>Meal off</Badge>}
                </td>
                {COLUMNS.map(({ kind, label, step, max }) => (
                  <td key={kind} className="center whitespace-nowrap">
                    {isManager
                      ? <Counter label={`${label} for ${row.name}`} value={row[kind]} step={step} max={max} onChange={(value) => onMealChange(row.userId, kind, value)} />
                      : row[kind]}
                  </td>
                ))}
                <td className="num font-semibold">{rowTotal(row)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td className="sticky left-0 bg-white">Day total</td>
              {COLUMNS.map(({ kind }) => <td key={kind} className="center">{rows.reduce((sum, row) => sum + row[kind], 0)}</td>)}
              <td className="num">{rows.reduce((sum, row) => sum + rowTotal(row), 0)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    )}
    <p className="hint mt-2">
      1 = full, 0.5 = half, 0 = no meal. Guest meals are added to the host member&apos;s total.
      {isManager && " Fill default meals sets lunch and dinner to 1."}
    </p>
  </>
);

export default DailyTab;
