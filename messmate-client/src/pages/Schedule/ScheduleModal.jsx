// pages/Schedule/ScheduleModal.jsx - add or edit a bazar day (manager)

import { useState } from "react";
import { addSchedule, updateSchedule } from "../../api/scheduleApi";
import FormField from "../../components/FormField";
import MemberSelect from "../../components/MemberSelect";
import Modal, { ModalActions } from "../../components/Modal";
import useForm from "../../hooks/useForm";
import useMess from "../../hooks/useMess";
import { showError, showSuccess } from "../../utils/alerts";
import { today } from "../../utils/format";

const ScheduleModal = ({ item, people, onClose, onSaved }) => {
  const { messId } = useMess();
  const isEdit = Boolean(item.id);

  // The person of an old record may have left the mess: keep the name in the dropdown
  const isKnown = !isEdit || people.some((person) => person.userId === item.memberId);
  const options = isKnown ? people : [...people, { userId: item.memberId, name: item.memberName }];

  const { form, handleChange } = useForm({
    member: item.memberId || people.find((person) => person.isMember)?.userId || "",
    date: item.date || today(),
    note: item.note || "",
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const result = isEdit ? await updateSchedule(messId, item.id, form) : await addSchedule(messId, form);
      showSuccess(result.message);
      onSaved();
      onClose();
    } catch (err) {
      showError(err.message);
      setSaving(false);
    }
  };

  return (
    <Modal title={isEdit ? "Edit Assignment" : "Add Assignment"} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <MemberSelect label="Member" name="member" people={options} currentId={item.memberId} value={form.member} onChange={handleChange} />
        <FormField label="Date" type="date" name="date" required value={form.date} onChange={handleChange} />
        <FormField label="Note" optional name="note" placeholder="Fish day" value={form.note} onChange={handleChange} />
        <ModalActions onClose={onClose} saving={saving} />
      </form>
    </Modal>
  );
};

export default ScheduleModal;
