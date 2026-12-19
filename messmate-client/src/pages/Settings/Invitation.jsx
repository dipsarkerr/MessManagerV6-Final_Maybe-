// pages/Settings/Invitation.jsx - invitation code and link (manager)

import { regenerateInvite, revokeInvite } from "../../api/messApi";
import useMess from "../../hooks/useMess";
import { confirmAction, showError, showSuccess } from "../../utils/alerts";

const Invitation = () => {
  const { mess, messId, reloadMess } = useMess();
  const code = mess.inviteCode;
  const link = code ? `${window.location.origin}/join/${code}` : "";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      showSuccess("Invitation link copied.");
    } catch {
      showError("Could not copy. Select the link and copy it yourself.");
    }
  };

  // Runs one API call and loads the mess again to get the new code
  const run = async (action, message) => {
    try {
      await action(messId);
      showSuccess(message);
      reloadMess();
    } catch (err) {
      showError(err.message);
    }
  };

  const handleRegenerate = async () => {
    const question = "Create a new invitation code? The old code and link will stop working.";
    if (code && !(await confirmAction(question, "Create new code", false))) return;
    run(regenerateInvite, "New invitation code created.");
  };

  const handleRevoke = async () => {
    const question = "Revoke the invitation code? Nobody can send a join request until you generate a new code.";
    if (await confirmAction(question, "Revoke")) run(revokeInvite, "Invitation code revoked.");
  };

  return (
    <section className="panel">
      <h2 className="mb-2">Invitation</h2>
      <p className="mb-3">
        Invitation code: <span className="font-mono text-xl font-semibold tracking-widest text-dark">{code || "No active code"}</span>
      </p>
      <label className="field">
        <span className="field-label">Invitation link</span>
        <input className="control" readOnly value={link} onFocus={(event) => event.target.select()} />
      </label>
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary" disabled={!code} onClick={handleCopy}>Copy Invitation Link</button>
        <button className="btn btn-line" onClick={handleRegenerate}>{code ? "Regenerate Code" : "Generate Code"}</button>
        <button className="btn btn-error" disabled={!code} onClick={handleRevoke}>Revoke Code</button>
      </div>
      <p className="hint mt-2">The code stays the same until you change or revoke it. New members still need your approval.</p>
    </section>
  );
};

export default Invitation;
