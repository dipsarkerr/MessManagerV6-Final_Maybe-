// pages/Polls/CreatePollModal.jsx - create a poll: save it as a draft or publish it (manager)

import { useState } from "react";
import { createPoll } from "../../api/pollApi";
import FormField from "../../components/FormField";
import Modal from "../../components/Modal";
import useMess from "../../hooks/useMess";
import { showError, showSuccess } from "../../utils/alerts";

const CreatePollModal = ({ onClose, onSaved }) => {
  const { messId, refreshUnread } = useMess();
  const [title, setTitle] = useState("");
  const [deadline, setDeadline] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [saving, setSaving] = useState(false);

  // ---------- Options ----------
  const changeOption = (index, value) => setOptions(options.map((option, i) => (i === index ? value : option)));
  const removeOption = (index) => setOptions(options.filter((option, i) => i !== index));

  // ---------- Save ----------
  const handleSave = async (publish) => {
    if (!deadline) return showError("Choose a voting deadline in the future.");
    setSaving(true);
    try {
      // toISOString keeps the exact moment, also when the server uses another time zone
      const result = await createPoll(messId, { title, options, publish, deadline: new Date(deadline).toISOString() });
      showSuccess(result.message);
      onSaved();
      refreshUnread();
      onClose();
    } catch (err) {
      showError(err.message);
      setSaving(false);
    }
  };

  return (
    <Modal title="Create poll" onClose={onClose}>
      <form onSubmit={(event) => { event.preventDefault(); handleSave(true); }}>
        <FormField label="Poll title" autoFocus value={title} onChange={(event) => setTitle(event.target.value)} />
        <FormField label="Voting deadline" type="datetime-local" value={deadline} onChange={(event) => setDeadline(event.target.value)} />

        <span className="field-label">Meal options</span>
        {options.map((option, index) => (
          <div key={index} className="mb-2 flex gap-2">
            <input className="control" aria-label={`Meal option ${index + 1}`} value={option} onChange={(event) => changeOption(index, event.target.value)} />
            <button type="button" className="btn btn-line btn-sm" disabled={options.length <= 2} onClick={() => removeOption(index)}>Remove</button>
          </div>
        ))}
        <button type="button" className="btn btn-line btn-sm" onClick={() => setOptions([...options, ""])}>+ Add Option</button>

        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <button type="button" className="btn btn-line" onClick={onClose}>Cancel</button>
          <button type="button" className="btn btn-line" disabled={saving} onClick={() => handleSave(false)}>Save as Draft</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>Publish Poll</button>
        </div>
      </form>
    </Modal>
  );
};

export default CreatePollModal;
