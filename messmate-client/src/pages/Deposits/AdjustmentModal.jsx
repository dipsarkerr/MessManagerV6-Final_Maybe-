// pages/Deposits/AdjustmentModal.jsx - add or edit a balance adjustment (manager)

import { useState } from "react";
import { addAdjustment, updateAdjustment } from "../../api/depositApi";
import FormField from "../../components/FormField";
import MemberSelect from "../../components/MemberSelect";
import Modal, { ModalActions } from "../../components/Modal";
import useAuth from "../../hooks/useAuth";
import useForm from "../../hooks/useForm";
import useMess from "../../hooks/useMess";
import { showError, showSuccess } from "../../utils/alerts";
import { today } from "../../utils/format";

const AdjustmentModal = ({ item, people, onClose, onSaved }) => {
  const { user } = useAuth();
  const { messId } = useMess();
  const isEdit = Boolean(item.id);
  // The saved amount has a sign. The form shows a type and a positive amount.
  const { form, handleChange } = useForm({
    userId: item.userId || user.id,
    type: item.amount < 0 ? "subtract" : "add",
    amount: item.amount ? Math.abs(item.amount) : "",
    date: item.date || today(),
    reason: item.reason || "",
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const result = isEdit ? await updateAdjustment(messId, item.id, form) : await addAdjustment(messId, form);
      showSuccess(result.message);
      onSaved();
      onClose();
    } catch (err) {
      showError(err.message);
      setSaving(false);
    }
  };

  return (
    <Modal title={isEdit ? "Edit adjustment" : "Adjust balance"} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <MemberSelect label="Member" name="userId" people={people} currentId={item.userId} value={form.userId} onChange={handleChange} />
        <FormField label="Type" as="select" name="type" value={form.type} onChange={handleChange}>
          <option value="add">Add to balance (credit)</option>
          <option value="subtract">Subtract from balance (due)</option>
        </FormField>
        <FormField label="Amount (৳)" type="number" name="amount" min="0.01" step="0.01" required value={form.amount} onChange={handleChange} />
        <FormField label="Date" type="date" name="date" required value={form.date} onChange={handleChange} />
        <FormField label="Reason" name="reason" required value={form.reason} onChange={handleChange} />
        <ModalActions onClose={onClose} saving={saving} />
      </form>
    </Modal>
  );
};

export default AdjustmentModal;
