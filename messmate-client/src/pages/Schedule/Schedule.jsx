// pages/Schedule/Schedule.jsx
// Bazar Schedule: who goes to the bazar and when. Members can look, only the manager can change it.

import { useState } from "react";
import { FiRepeat } from "react-icons/fi";
import { getSummary } from "../../api/messApi";
import { autoSchedule, deleteSchedule, getSchedule, setScheduleDone } from "../../api/scheduleApi";
import Avatar from "../../components/Avatar";
import Loading from "../../components/Loading";
import MonthSelect from "../../components/MonthSelect";
import PageHead from "../../components/PageHead";
import useFetch from "../../hooks/useFetch";
import useMess from "../../hooks/useMess";
import { confirmAction, showError, showSuccess } from "../../utils/alerts";
import { currentMonth, formatDay, formatMonth, today } from "../../utils/format";
import ScheduleList from "./ScheduleList";
import ScheduleModal from "./ScheduleModal";

const Schedule = () => {
  const { messId, isManager } = useMess();
  const [month, setMonth] = useState(currentMonth());
  const [editing, setEditing] = useState(null); // {} = new, a record = edit it, null = closed
  const [saving, setSaving] = useState(false);

  const schedule = useFetch(() => getSchedule(messId), [messId]);
  const summary = useFetch(() => getSummary(messId, currentMonth()), [messId]); // for the member names

  if (!schedule.data || !summary.data) return <Loading error={schedule.error || summary.error} />;
  const list = schedule.data;
  const people = summary.data.members;

  // How many bazar days each member has in this month
  const rotation = people
    .filter((person) => person.isMember)
    .map((person) => ({
      ...person,
      days: list.filter((item) => item.memberId === person.userId && item.date.startsWith(month)).length,
    }))
    .sort((a, b) => b.days - a.days);

  // ---------- Changes (manager) ----------
  // Runs one API call, shows its message and loads the list again
  const run = async (action) => {
    setSaving(true);
    try {
      const result = await action();
      showSuccess(result.message);
    } catch (err) {
      showError(err.message);
    }
    setSaving(false);
    schedule.reload();
  };

  const handleDelete = async (item) => {
    const isSure = await confirmAction(`Remove ${item.memberName} from ${formatDay(item.date)}?`, "Remove");
    if (isSure) run(() => deleteSchedule(messId, item.id));
  };

  const actions = isManager
    ? { onEdit: setEditing, onDelete: handleDelete, onDone: (item) => run(() => setScheduleDone(messId, item.id, !item.done)) }
    : null;

  // ---------- Page ----------
  return (
    <>
      <PageHead title="Bazar Schedule"
        subtitle={isManager ? "Plan who does the bazar and when." : "See who does the bazar and when. Only the manager can change it."}>
        <MonthSelect value={month} onChange={setMonth} extraMonths={list.map((item) => item.date.slice(0, 7))} />
        {isManager && (
          <>
            <button className="btn btn-line" disabled={saving} onClick={() => run(() => autoSchedule(messId, today()))}><FiRepeat /> Auto-assign 2 weeks</button>
            <button className="btn btn-primary" onClick={() => setEditing({})}>+ Add Assignment</button>
          </>
        )}
      </PageHead>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_270px]">
        <ScheduleList month={month} list={list} actions={actions} />

        {/* ---------- Member rotation ---------- */}
        <section className="panel !p-0">
          <div className="border-b border-line px-4 py-3">
            <h2>Member Rotation</h2>
            <p className="hint">Bazar days in {formatMonth(month)}</p>
          </div>
          <ul className="divide-y divide-line">
            {rotation.map((person) => (
              <li key={person.userId} className="flex items-center gap-3 px-4 py-2">
                <Avatar name={person.name} />
                <span className="min-w-0 flex-1 truncate">{person.name}</span>
                <span className="font-semibold">{person.days}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {editing && <ScheduleModal item={editing} people={people} onClose={() => setEditing(null)} onSaved={schedule.reload} />}
    </>
  );
};

export default Schedule;
