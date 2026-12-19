// pages/Meals/Meals.jsx
// Meal Management: the four tabs and the draft of the daily table.
//
// The daily table is a DRAFT. The + and - buttons change only this page.
// "+ Add meal" saves everyone's meals of that day in one request.

import { useEffect, useState } from "react";
import { useBlocker } from "react-router-dom";
import { getMealDay, getMealHistory, saveMealDay } from "../../api/mealApi";
import { getSummary } from "../../api/messApi";
import Loading from "../../components/Loading";
import MonthSelect from "../../components/MonthSelect";
import PageHead from "../../components/PageHead";
import StatCard, { StatRow } from "../../components/StatCard";
import useFetch from "../../hooks/useFetch";
import useMess from "../../hooks/useMess";
import { confirmAction, showError, showSuccess } from "../../utils/alerts";
import { currentMonth, formatDate, formatMoney, today } from "../../utils/format";
import DailyTab from "./DailyTab";
import { HistoryTab, SummaryTab } from "./MonthTabs";
import OnOffTab from "./OnOffTab";

const TABS = [["daily", "Daily"], ["summary", "Summary"], ["history", "History"], ["onoff", "Meal on/off"]];

const askToLeave = () =>
  confirmAction("Your meal changes are not saved. Leave this day without saving?", "Leave");

const Meals = () => {
  const { messId, isManager } = useMess();
  const [tab, setTab] = useState("daily");
  const [date, setDate] = useState(today());
  const [draft, setDraft] = useState(null); // { date, rows }
  const [changed, setChanged] = useState(false);
  const [saving, setSaving] = useState(false);
  const month = date.slice(0, 7);

  // ---------- Load the day, the month numbers and the history ----------
  const day = useFetch(() => getMealDay(messId, date).then((rows) => ({ date, rows })), [messId, date]);
  const summary = useFetch(() => getSummary(messId, month), [messId, month]);
  const history = useFetch(() => getMealHistory(messId, month), [messId, month]);

  // A newly loaded day becomes the draft
  useEffect(() => {
    if (!day.data) return;
    setDraft(day.data);
    setChanged(false);
  }, [day.data]);

  // ---------- Ask before leaving with unsaved changes ----------
  // Another page of the app
  const blocker = useBlocker(changed);
  useEffect(() => {
    if (blocker.state !== "blocked") return;
    askToLeave().then((isSure) => (isSure ? blocker.proceed() : blocker.reset()));
  }, [blocker.state]);

  // Closing or refreshing the browser tab
  useEffect(() => {
    if (!changed) return undefined;
    const warn = (event) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [changed]);

  // Another day. Returns false when the manager chooses to stay.
  const changeDay = async (newDate) => {
    if (!newDate || newDate === date) return true;
    if (changed && !(await askToLeave())) return false;
    setChanged(false);
    setDate(newDate);
    return true;
  };

  // The current month opens today, other months open the 1st day
  const changeMonth = (newMonth) => changeDay(newMonth === currentMonth() ? today() : `${newMonth}-01`);

  // ---------- Change and save the draft ----------
  const updateRows = (changeRow) =>
    setDraft((old) => ({ ...old, rows: old.rows.map(changeRow) }));

  const changeMeal = (userId, kind, value) => {
    updateRows((row) => (row.userId === userId ? { ...row, [kind]: value } : row));
    setChanged(true);
  };

  // Lunch and dinner = 1 for everyone whose meal is on (breakfast is not changed)
  const fillDefaultMeals = () => {
    updateRows((row) => (row.mealOn ? { ...row, lunch: 1, dinner: 1 } : row));
    setChanged(true);
  };

  const saveDay = async () => {
    setSaving(true);
    try {
      await saveMealDay(messId, draft.date, draft.rows);
      setChanged(false);
      showSuccess(`Meals saved for ${formatDate(draft.date)}.`);
      day.reload();
      summary.reload();
      history.reload();
    } catch (err) {
      showError(err.message);
    }
    setSaving(false);
  };

  // Only the on/off mark changes here, so unsaved meals stay in the table
  const changeMealOn = (userId, mealOn) =>
    updateRows((row) => (row.userId === userId ? { ...row, mealOn } : row));

  const openDay = async (newDate) => {
    if (await changeDay(newDate)) setTab("daily");
  };

  // ---------- Page ----------
  const error = day.error || summary.error || history.error;
  if (!draft || !summary.data || !history.data) return <Loading error={error} />;
  const { totalUnits, mealRate, mealDays, guestMeals, members } = summary.data;
  const average = mealDays ? Math.round((totalUnits / mealDays) * 10) / 10 : 0;
  const isDayReady = draft.date === date; // false while another day is loading

  return (
    <>
      <PageHead title="Meal Management">
        <MonthSelect value={month} onChange={changeMonth} />
        {isManager && tab === "daily" && (
          <button className="btn btn-primary" onClick={saveDay} disabled={saving || !isDayReady}>
            {saving ? "Saving..." : "+ Add meal"}
          </button>
        )}
      </PageHead>

      <StatRow>
        <StatCard label="Total meals" value={totalUnits} />
        <StatCard label="Meal rate" value={formatMoney(mealRate)} />
        <StatCard label="Average meals per day" value={average} />
        <StatCard label="Guest meals" value={guestMeals} />
      </StatRow>

      <div className="mb-4 flex w-fit max-w-full gap-1 overflow-x-auto rounded-box border border-line bg-sand p-1">
        {TABS.map(([name, label]) => (
          <button key={name} onClick={() => setTab(name)} aria-pressed={tab === name}
            className={`whitespace-nowrap rounded-md px-3.5 py-1.5 ${tab === name ? "bg-white font-medium shadow-sm" : "text-muted"}`}>
            {label}
          </button>
        ))}
      </div>

      <section className="panel">
        {tab === "daily" && (
          <DailyTab
            date={date} rows={isDayReady ? draft.rows : null} changed={changed} isManager={isManager}
            onDateChange={changeDay} onMealChange={changeMeal} onFill={fillDefaultMeals}
          />
        )}
        {tab === "summary" && <SummaryTab month={month} members={members} />}
        {tab === "history" && <HistoryTab month={month} days={history.data} onEdit={isManager ? openDay : null} />}
        {tab === "onoff" && <OnOffTab rows={draft.rows.filter((row) => row.isMember)} onChange={changeMealOn} />}
      </section>
    </>
  );
};

export default Meals;
