// pages/Deposits/DepositModal.jsx - add or edit a deposit (manager)

import { useState } from "react";
import { addDeposit, updateDeposit } from "../../api/depositApi";
import FormField from "../../components/FormField";
import MemberSelect from "../../components/MemberSelect";
import Modal, { ModalActions } from "../../components/Modal";
import useAuth from "../../hooks/useAuth";
import useForm from "../../hooks/useForm";
import useMess from "../../hooks/useMess";
import { showError, showSuccess } from "../../utils/alerts";
import { today } from "../../utils/format";

const METHODS = ["Cash", "bKash", "Nagad", "Bank"];

const DepositModal = ({ item, people, onClose, onSaved }) => {
  const { user } = useAuth();
  const { messId } = useMess();
  const isEdit = Boolean(item.id);
  const { form, handleChange } = useForm({
    userId: item.userId || user.id,
    amount: item.amount || "",
    date: item.date || today(),
    method: item.method || "Cash",
    reference: item.reference || "",
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const result = isEdit ? await updateDeposit(messId, item.id, form) : await addDeposit(messId, form);
      showSuccess(result.message);
      onSaved();
      onClose();
    } catch (err) {
      showError(err.message);
      setSaving(false);
    }
  };

  return (
    <Modal title={isEdit ? "Edit deposit" : "Add deposit"} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <MemberSelect label="Member" name="userId" people={people} currentId={item.userId} value={form.userId} onChange={handleChange} />
        <FormField label="Amount (৳)" type="number" name="amount" min="0.01" step="0.01" required value={form.amount} onChange={handleChange} />
        <FormField label="Payment date" type="date" name="date" required value={form.date} onChange={handleChange} />
        <FormField label="Payment method" as="select" name="method" value={form.method} onChange={handleChange}>
          {METHODS.map((method) => <option key={method}>{method}</option>)}
        </FormField>
        <FormField label="Transaction reference" optional name="reference" value={form.reference} onChange={handleChange} />
        <ModalActions onClose={onClose} saving={saving} />
      </form>
    </Modal>
  );
};

export default DepositModal;
