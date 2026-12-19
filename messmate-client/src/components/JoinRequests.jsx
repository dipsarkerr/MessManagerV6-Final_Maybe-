// components/JoinRequests.jsx
// Pending join requests with Approve and Reject (manager only). Used on Dashboard and Members.

import { answerRequest, getPendingRequests } from "../api/messApi";
import useFetch from "../hooks/useFetch";
import useMess from "../hooks/useMess";
import { confirmAction, showError, showSuccess } from "../utils/alerts";
import { formatServerDate } from "../utils/format";

const JoinRequests = ({ onApproved }) => {
  const { messId } = useMess();
  const { data: requests, error, reload } = useFetch(() => getPendingRequests(messId), [messId]);

  const handleAnswer = async (id, status) => {
    if (status === "rejected" && !(await confirmAction("Reject this join request?", "Reject"))) return;
    try {
      await answerRequest(messId, id, status);
      showSuccess(status === "approved" ? "Request approved. The member was added." : "Request rejected.");
      if (status === "approved") onApproved?.();
    } catch (err) {
      showError(err.message);
    }
    reload();
  };

  return (
    <section className="panel">
      <h2 className="mb-3">Pending Join Requests</h2>
      <div className="table-wrap">
        <table className="data-table">
          <thead><tr><th>Name</th><th>Requested on</th><th>Action</th></tr></thead>
          <tbody>
            {!requests?.length && (
              <tr><td colSpan="3" className="empty">{error || (requests ? "No pending requests." : "Loading...")}</td></tr>
            )}
            {requests?.map((item) => (
              <tr key={item.id}>
                <td>{item.name}<span className="block text-xs text-muted">{item.email}</span></td>
                <td className="whitespace-nowrap">{formatServerDate(item.createdAt)}</td>
                <td>
                  <div className="flex gap-1.5">
                    <button className="btn btn-primary btn-sm" onClick={() => handleAnswer(item.id, "approved")}>Approve</button>
                    <button className="btn btn-error btn-sm" onClick={() => handleAnswer(item.id, "rejected")}>Reject</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default JoinRequests;
