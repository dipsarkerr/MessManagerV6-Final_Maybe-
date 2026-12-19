// pages/Settings/Settings.jsx
// Mess information. The manager can change everything, a member can only leave the mess.

import { useNavigate } from "react-router-dom";
import { leaveMess, updateMess } from "../../api/messApi";
import FormField from "../../components/FormField";
import useForm from "../../hooks/useForm";
import useMess from "../../hooks/useMess";
import { confirmAction, showError, showSuccess } from "../../utils/alerts";
import Invitation from "./Invitation";
import Ownership from "./Ownership";

// ---------- Edit form (manager) ----------
const EditMess = () => {
  const { mess, messId, reloadMess } = useMess();
  const { form, handleChange } = useForm({ name: mess.name, address: mess.address, description: mess.description });

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const result = await updateMess(messId, form);
      showSuccess(result.message);
      reloadMess();
    } catch (err) {
      showError(err.message);
    }
  };

  return (
    <section className="panel">
      <h2 className="mb-3">Edit Mess</h2>
      <form onSubmit={handleSubmit}>
        <div className="grid gap-x-3 sm:grid-cols-2">
          <FormField label="Mess name" name="name" value={form.name} onChange={handleChange} />
          <FormField label="Address" name="address" value={form.address} onChange={handleChange} />
        </div>
        <FormField label="Description" optional as="textarea" rows="2" name="description" value={form.description} onChange={handleChange} />
        <button className="btn btn-primary">Save Changes</button>
      </form>
    </section>
  );
};

// ---------- Leave mess (member) ----------
const LeaveMess = () => {
  const { mess, messId } = useMess();
  const navigate = useNavigate();

  const handleLeave = async () => {
    if (!(await confirmAction(`Leave ${mess.name}?`, "Leave"))) return;
    try {
      await leaveMess(messId);
      navigate("/messes");
      showSuccess(`You left ${mess.name}.`);
    } catch (err) {
      showError(err.message);
    }
  };

  return (
    <section className="panel">
      <h2 className="mb-2">Leave Mess</h2>
      <p className="mb-3">Only the manager can change mess settings. Your old records stay after you leave.</p>
      <button className="btn btn-error" onClick={handleLeave}>Leave This Mess</button>
    </section>
  );
};

// ---------- Page ----------
const Settings = () => {
  const { mess, isManager } = useMess();
  const info = [
    ["Mess name", mess.name], ["Address", mess.address], ["Description", mess.description || "-"], ["Manager", mess.managerName],
  ];

  return (
    <>
      <h1 className="mb-4">Mess Settings</h1>
      <div className="grid gap-4">
        <section className="panel">
          <h2 className="mb-3">Mess Information</h2>
          <dl className="grid gap-x-3 gap-y-1.5 sm:grid-cols-[150px_1fr]">
            {info.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="font-medium text-muted">{label}</dt>
                <dd className="break-words max-sm:mb-2">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
        {isManager ? <><EditMess /><Ownership /><Invitation /></> : <LeaveMess />}
      </div>
    </>
  );
};

export default Settings;
