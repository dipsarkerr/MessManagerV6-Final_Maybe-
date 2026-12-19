// pages/Bazar/BazarModal.jsx - add or edit a bazar cost (manager)

import { useState } from "react";
import { addBazar, updateBazar } from "../../api/bazarApi";
import FormField from "../../components/FormField";
import MemberSelect from "../../components/MemberSelect";
import Modal, { ModalActions } from "../../components/Modal";
import useAuth from "../../hooks/useAuth";
import useForm from "../../hooks/useForm";
import useMess from "../../hooks/useMess";
import { showError, showSuccess } from "../../utils/alerts";
import { today } from "../../utils/format";

const BazarModal = ({ item, people, onClose, onSaved }) => {
  const { user } = useAuth();
  const { messId } = useMess();
  const isEdit = Boolean(item.id);
  const { form, handleChange } = useForm({
    purchaser: item.purchaserId || user.id,
    date: item.date || today(),
    amount: item.amount || "",
    description: item.description || "",
    note: item.note || "",
  });
  const [saving, setSaving] = useState(false);

  // The purchaser of an old record may have left the mess: keep the name in the dropdown
  const isKnown = !isEdit || people.some((person) => person.userId === item.purchaserId);
  const options = isKnown ? people : [...people, { userId: item.purchaserId, name: item.purchaserName }];

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const result = isEdit ? await updateBazar(messId, item.id, form) : await addBazar(messId, form);
      showSuccess(result.message);
      onSaved();
      onClose();
    } catch (err) {
      showError(err.message);
      setSaving(false);
    }
  };

  return (
    <Modal title={isEdit ? "Edit Bazar Cost" : "Add Bazar Cost"} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <MemberSelect label="Purchaser" name="purchaser" people={options} currentId={item.purchaserId} value={form.purchaser} onChange={handleChange} />
        <FormField label="Date" type="date" name="date" required value={form.date} onChange={handleChange} />
        <FormField label="Amount (৳)" type="number" name="amount" min="0.01" step="0.01" required value={form.amount} onChange={handleChange} />
        <FormField label="Description" optional name="description" value={form.description} onChange={handleChange} />
        <FormField label="Note" optional name="note" value={form.note} onChange={handleChange} />
        <ModalActions onClose={onClose} saving={saving} />
      </form>
    </Modal>
  );
};

export default BazarModal;
