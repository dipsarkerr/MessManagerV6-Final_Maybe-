// pages/Dashboard/ActivePoll.jsx - the open weekend poll on the Dashboard
import { Link } from "react-router-dom";
import { getPolls } from "../../api/pollApi";
import useFetch from "../../hooks/useFetch";
import useMess from "../../hooks/useMess";
import { formatDateTime } from "../../utils/format";

const ActivePoll = () => {
  const { messId } = useMess();
  const { data: polls, error } = useFetch(() => getPolls(messId), [messId]);
  const poll = polls?.find((item) => item.kind === "active");

  return (
    <section className="panel">
      <h2 className="mb-3">Active Weekend Poll</h2>
      {!poll && <p className="empty">{error || (polls ? "No active poll." : "Loading...")}</p>}
      {poll && (
        <div className="space-y-2">
          <p className="font-semibold">{poll.title}</p>
          <p>Deadline: {formatDateTime(poll.deadline)}</p>
          <p>Your vote: {poll.myVote === null ? "Not voted yet" : poll.options[poll.myVote]}</p>
          <Link to="../polls" relative="path" className="btn btn-primary btn-sm">{poll.myVote === null ? "Vote Now" : "Change Vote"}</Link>
        </div>
      )}
    </section>
  );
};

export default ActivePoll;
