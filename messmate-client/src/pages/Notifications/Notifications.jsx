// pages/Notifications/Notifications.jsx - the user's own notifications

import { useState } from "react";
import { FiCheck, FiTrash2 } from "react-icons/fi";
import { deleteNotification, getNotifications, markAllRead, markRead } from "../../api/notificationApi";
import Loading from "../../components/Loading";
import PageHead from "../../components/PageHead";
import useFetch from "../../hooks/useFetch";
import useMess from "../../hooks/useMess";
import { confirmAction, showError, showSuccess } from "../../utils/alerts";
import { formatDateTime } from "../../utils/format";

const TYPES = ["Poll", "Membership", "Meal Cost", "Deposit", "Bazar Schedule"];

const Notifications = () => {
  const { refreshUnread } = useMess();
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [type, setType] = useState("");
  const { data: notes, error, reload } = useFetch(getNotifications, []);
  if (!notes) return <Loading error={error} />;

  const unread = notes.filter((note) => !note.read).length;
  const shown = notes.filter((note) => (!onlyUnread || !note.read) && (!type || note.type === type));

  // Runs one API call, then updates the list and the number on the bell
  const run = async (action, message) => {
    try {
      await action();
      if (message) showSuccess(message);
    } catch (err) {
      showError(err.message);
    }
    reload();
    refreshUnread();
  };

  const handleDelete = async (id) => {
    if (await confirmAction("Delete this notification?", "Delete")) run(() => deleteNotification(id));
  };

  return (
    <>
      <PageHead title="Notifications" subtitle={`${unread} unread`}>
        <button className="btn btn-line" disabled={unread === 0} onClick={() => run(markAllRead, "All notifications marked as read.")}>
          ✓ Mark all as read
        </button>
      </PageHead>

      <section className="panel overflow-hidden !p-0">
        {/* ---------- Tabs and type filter ---------- */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
          <div className="flex gap-1 rounded-box border border-line bg-sand p-1">
            {[[false, "All"], [true, "Unread"]].map(([value, label]) => (
              <button key={label} onClick={() => setOnlyUnread(value)} aria-pressed={onlyUnread === value}
                className={`rounded-md px-3.5 py-1 ${onlyUnread === value ? "bg-white font-medium shadow-sm" : "text-muted"}`}>
                {label}
              </button>
            ))}
          </div>
          <select className="control !w-auto" aria-label="Notification type" value={type} onChange={(event) => setType(event.target.value)}>
            <option value="">All types</option>
            {TYPES.map((name) => <option key={name}>{name}</option>)}
          </select>
        </div>

        {/* ---------- List ---------- */}
        {shown.length === 0 && <p className="empty py-8">No notifications.</p>}
        <ul className="divide-y divide-line">
          {shown.map((note) => (
            <li key={note.id} className={`flex items-center justify-between gap-3 px-4 py-3.5 ${note.read ? "" : "bg-unread"}`}>
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 font-medium">
                  {!note.read && <span className="h-[7px] w-[7px] rounded-full bg-primary" aria-label="Unread" />}
                  {note.title}
                  <span className="rounded bg-sand px-2 py-px text-xs font-normal text-muted">{note.type}</span>
                </p>
                <p className="mt-1 break-words text-muted">{note.message}</p>
                <p className="mt-1 text-xs text-muted">{note.messName} · {formatDateTime(note.createdAt)}</p>
              </div>
              <div className="flex shrink-0 gap-1">
                {!note.read && (
                  <button className="icon-btn hover:bg-mint hover:text-primary" onClick={() => run(() => markRead(note.id))} title="Mark as read" aria-label="Mark as read"><FiCheck size={17} /></button>
                )}
                <button className="icon-btn" onClick={() => handleDelete(note.id)} title="Delete" aria-label="Delete notification"><FiTrash2 size={16} /></button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
};

export default Notifications;
