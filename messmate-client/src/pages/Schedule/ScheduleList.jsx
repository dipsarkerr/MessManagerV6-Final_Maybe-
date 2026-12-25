// pages/Schedule/ScheduleList.jsx
// The schedule as lists: this week, upcoming, and the missed and completed days of the month.

import { FiCheck, FiEdit2, FiRotateCcw, FiTrash2 } from "react-icons/fi";
import Avatar from "../../components/Avatar";
import Badge from "../../components/Badge";
import { addDays, formatDay, formatMonth, today } from "../../utils/format";

// ---------- One card with a list ----------
// actions = { onEdit, onDone, onDelete } for the manager, otherwise null
const Section = ({ title, items, emptyText, actions }) => (
  <section className="panel !p-0">
    <h2 className="border-b border-line px-4 py-3">{title} ({items.length})</h2>
    {items.length === 0 && <p className="empty py-6">{emptyText}</p>}
    <ul className="divide-y divide-line">
      {items.map((item) => (
        <li key={item.id} className="flex items-center gap-3 px-4 py-2.5">
          <Avatar name={item.memberName} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{item.memberName}</p>
            <p className="truncate text-[13px] text-muted">{formatDay(item.date)}{item.note && ` · ${item.note}`}</p>
          </div>
          {item.done && <Badge color="green">Done</Badge>}
          {!item.done && item.date < today() && <Badge color="red">Missed</Badge>}
          {actions && (
            <div className="flex shrink-0 gap-0.5">
              <button className="icon-btn hover:bg-mint hover:text-primary" onClick={() => actions.onDone(item)}
                title={item.done ? "Mark as not done" : "Mark as done"} aria-label={item.done ? "Mark as not done" : "Mark as done"}>
                {item.done ? <FiRotateCcw size={15} /> : <FiCheck size={17} />}
              </button>
              <button className="icon-btn hover:bg-mint hover:text-primary" onClick={() => actions.onEdit(item)} title="Edit" aria-label="Edit assignment"><FiEdit2 size={15} /></button>
              <button className="icon-btn" onClick={() => actions.onDelete(item)} title="Remove" aria-label="Remove assignment"><FiTrash2 size={16} /></button>
            </div>
          )}
        </li>
      ))}
    </ul>
  </section>
);

// ---------- The four lists ----------
const ScheduleList = ({ month, list, actions }) => {
  const weekEnd = addDays(today(), 6);
  const coming = list.filter((item) => !item.done && item.date >= today());
  const ofMonth = list.filter((item) => item.date.startsWith(month));

  return (
    <div className="grid gap-4">
      <Section title="Next 7 days" actions={actions} emptyText="No bazar day is planned for the next 7 days."
        items={coming.filter((item) => item.date <= weekEnd)} />
      <Section title="Upcoming" actions={actions} emptyText="No later bazar days are planned."
        items={coming.filter((item) => item.date > weekEnd)} />
      <Section title={`Missed in ${formatMonth(month)}`} actions={actions} emptyText="No missed bazar days."
        items={ofMonth.filter((item) => !item.done && item.date < today())} />
      <Section title={`Completed in ${formatMonth(month)}`} actions={actions} emptyText="No completed bazar days."
        items={ofMonth.filter((item) => item.done)} />
    </div>
  );
};

export default ScheduleList;
