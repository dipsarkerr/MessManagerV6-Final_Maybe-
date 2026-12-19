// pages/Settings/Ownership.jsx - make another member the manager, or delete the mess (manager)

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMembers } from "../../api/memberApi";
import { deleteMess, transferOwnership } from "../../api/messApi";
import useFetch from "../../hooks/useFetch";
import useMess from "../../hooks/useMess";
import { confirmAction, showError, showSuccess } from "../../utils/alerts";
import { currentMonth } from "../../utils/format";

const Ownership = () => {
  const { mess, messId, reloadMess } = useMess();
  const navigate = useNavigate();
  const { data } = useFetch(() => getMembers(messId, currentMonth()), [messId]);
  const others = (data || []).filter((member) => member.role !== "manager");
  const [chosenId, setChosenId] = useState("");
  const newManager = others.find((member) => member.userId === chosenId);

  // ---------- Transfer: the two roles are swapped ----------
  const handleTransfer = async () => {
    const isSure = await confirmAction(`Make ${newManager.name} the manager? You will become an ordinary member.`, "Transfer");
    if (!isSure) return;
    try {
      await transferOwnership(messId, newManager.userId);
      showSuccess(`${newManager.name} is the manager now.`);
      reloadMess(); // this page now shows the member view
    } catch (err) {
      showError(err.message);
    }
  };

  // ---------- Delete the mess ----------
  const handleDelete = async () => {
    const isSure = await confirmAction(`Delete ${mess.name} and ALL its records? This cannot be undone.`, "Delete Mess");
    if (!isSure) return;
    try {
      await deleteMess(messId);
      navigate("/messes");
      showSuccess("Mess deleted.");
    } catch (err) {
      showError(err.message);
    }
  };

  return (
    <section className="panel">
      <h2 className="mb-2">Ownership</h2>
      <p className="mb-3">A mess has one manager. You cannot leave while you are the manager: transfer ownership or delete the mess first.</p>
      <div className="flex flex-wrap items-end gap-3">
        <label className="min-w-44">
          <span className="field-label">New manager</span>
          <select className="control" value={chosenId} onChange={(event) => setChosenId(event.target.value)}>
            <option value="">{others.length ? "Select a member" : "No other members"}</option>
            {others.map((member) => <option key={member.userId} value={member.userId}>{member.name}</option>)}
          </select>
        </label>
        <button className="btn btn-line" disabled={!newManager} onClick={handleTransfer}>Transfer Ownership</button>
        <button className="btn btn-error" onClick={handleDelete}>Delete Mess</button>
      </div>
    </section>
  );
};

export default Ownership;
