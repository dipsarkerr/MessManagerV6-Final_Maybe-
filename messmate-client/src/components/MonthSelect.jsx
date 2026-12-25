// components/MonthSelect.jsx
// Month dropdown: every month from the first record until the last one (or this month).

import { getMonths } from "../api/messApi";
import useFetch from "../hooks/useFetch";
import useMess from "../hooks/useMess";
import { currentMonth, formatMonth } from "../utils/format";

// All months between two months, newest first
function listMonths(first, last) {
  const months = [];
  let [year, month] = first.split("-").map(Number);
  let text = first;
  while (text <= last) {
    months.unshift(text);
    month += 1;
    if (month > 12) { month = 1; year += 1; }
    text = `${year}-${String(month).padStart(2, "0")}`;
  }
  return months;
}

// extraMonths: more months that must be in the list (the bazar schedule has days in the future)
const MonthSelect = ({ value, onChange, extraMonths = [] }) => {
  const { messId } = useMess();
  const { data } = useFetch(() => getMonths(messId), [messId]);
  const known = [currentMonth(), value, data?.first, data?.last, ...extraMonths].filter(Boolean).sort();
  const months = listMonths(known[0], known.at(-1));

  return (
    <label className="block min-w-36">
      <span className="field-label">Month</span>
      <select className="control" value={value} onChange={(event) => onChange(event.target.value)}>
        {months.map((month) => <option key={month} value={month}>{formatMonth(month)}</option>)}
      </select>
    </label>
  );
};

export default MonthSelect;
