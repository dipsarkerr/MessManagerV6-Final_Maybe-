// pages/Polls/PollCard.jsx
// One poll. Draft: publish or delete. Active: vote. Closed and completed: results.

import { useState } from "react";
import { closePoll, deletePoll, publishPoll, votePoll } from "../../api/pollApi";
import Badge from "../../components/Badge";
import useMess from "../../hooks/useMess";
import { confirmAction, showError, showSuccess } from "../../utils/alerts";
import { formatDateTime } from "../../utils/format";

const KINDS = {
  draft: ["grey", "Draft"], active: ["green", "Active"], closed: ["red", "Closed"], completed: ["green", "Completed"],
};

function winnerText(winners) {
  if (winners.length === 0) return "No votes were cast.";
  if (winners.length === 1) return `Winning meal: ${winners[0]}`;
  return `Tie: ${winners.join(", ")}`;
}

// ---------- Results table ----------
const Results = ({ poll }) => (
  <>
    <div className="table-wrap">
      <table className="data-table">
        <thead><tr><th>Meal option</th><th className="num">Votes</th></tr></thead>
        <tbody>
          {poll.options.map((option, index) => <tr key={option}><td>{option}</td><td className="num">{poll.results.counts[index]}</td></tr>)}
        </tbody>
        <tfoot><tr><td>Total votes</td><td className="num">{poll.results.total}</td></tr></tfoot>
      </table>
    </div>
    <p className="my-2.5 font-semibold text-dark">{winnerText(poll.results.winners)}</p>
  </>
);

const PollCard = ({ poll, onChanged }) => {
  const { messId, isManager, refreshUnread } = useMess();
  const [choice, setChoice] = useState(poll.myVote);
  const hasVoted = poll.myVote !== null;

  // Runs one API call, shows the answer and loads the polls again
  const run = async (action, question, confirmText) => {
    if (question && !(await confirmAction(question, confirmText))) return;
    try {
      const result = await action();
      showSuccess(result.message);
    } catch (err) {
      showError(err.message);
    }
    onChanged();
    refreshUnread();
  };

  const handleVote = () => {
    if (choice === null) return showError("Select one option first.");
    run(() => votePoll(messId, poll.id, choice));
  };
  const handleDelete = () => run(() => deletePoll(messId, poll.id), "Delete this poll?", "Delete");
  const handleClose = () =>
    run(() => closePoll(messId, poll.id), "Close this poll now? Members cannot vote after closing.", "Close Poll");

  const [color, label] = KINDS[poll.kind];
  return (
    <article className="min-w-0 rounded-md border border-line p-3">
      <h3 className="flex flex-wrap items-center gap-2">{poll.title} <Badge color={color}>{label}</Badge></h3>
      <p className="mb-2 mt-1">Voting deadline: {formatDateTime(poll.deadline)}</p>

      {/* ---------- Draft (only the manager gets drafts) ---------- */}
      {poll.kind === "draft" && (
        <>
          <ul className="mb-3 list-inside list-disc">{poll.options.map((option) => <li key={option}>{option}</li>)}</ul>
          <div className="flex gap-2">
            <button className="btn btn-primary btn-sm" onClick={() => run(() => publishPoll(messId, poll.id))}>Publish Poll</button>
            <button className="btn btn-error btn-sm" onClick={handleDelete}>Delete</button>
          </div>
        </>
      )}

      {/* ---------- Active ---------- */}
      {poll.kind === "active" && (
        <>
          {poll.options.map((option, index) => (
            <label key={option} className="flex w-fit cursor-pointer items-center gap-2 py-1">
              <input type="radio" className="radio radio-primary radio-xs" name={poll.id} checked={choice === index} onChange={() => setChoice(index)} />
              {option}
            </label>
          ))}
          <p className="hint my-2">
            {hasVoted && "You have voted. You can change your vote before the deadline. "}
            Results are hidden until the poll closes.
          </p>
          <div className="flex gap-2">
            <button className="btn btn-primary btn-sm" onClick={handleVote}>{hasVoted ? "Change Vote" : "Submit Vote"}</button>
            {isManager && <button className="btn btn-error btn-sm" onClick={handleClose}>Close Poll</button>}
          </div>
        </>
      )}

      {/* ---------- Closed or completed ---------- */}
      {poll.results && (
        <>
          <Results poll={poll} />
          {isManager && <button className="btn btn-error btn-sm" onClick={handleDelete}>Delete</button>}
        </>
      )}
    </article>
  );
};

export default PollCard;
