// pages/Polls/Polls.jsx - Weekend Poll: list with a filter, and the create pop-up

import { useState } from "react";
import { getPolls } from "../../api/pollApi";
import Loading from "../../components/Loading";
import PageHead from "../../components/PageHead";
import useFetch from "../../hooks/useFetch";
import useMess from "../../hooks/useMess";
import CreatePollModal from "./CreatePollModal";
import PollCard from "./PollCard";

const Polls = () => {
  const { messId, isManager } = useMess();
  const [filter, setFilter] = useState("all");
  const [creating, setCreating] = useState(false);
  const { data: polls, error, reload } = useFetch(() => getPolls(messId), [messId]);
  if (!polls) return <Loading error={error} />;
  const shown = polls.filter((poll) => filter === "all" || poll.kind === filter);

  return (
    <>
      <PageHead title="Weekend Poll">
        {isManager && <button className="btn btn-primary" onClick={() => setCreating(true)}>+ Create poll</button>}
      </PageHead>
      <section className="panel">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2>Polls</h2>
          <select className="control !w-auto" aria-label="Show polls" value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="closed">Closed</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        {shown.length === 0 && <p className="empty">No polls to show.</p>}
        <div className="grid gap-3">
          {shown.map((poll) => <PollCard key={poll.id} poll={poll} onChanged={reload} />)}
        </div>
      </section>
      {creating && <CreatePollModal onClose={() => setCreating(false)} onSaved={reload} />}
    </>
  );
};

export default Polls;
