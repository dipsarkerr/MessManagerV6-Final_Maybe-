// hooks/useForm.jsx
// Keeps the values of a form. Each input needs a "name" and onChange={handleChange}.

import { useState } from "react";

const useForm = (startValues) => {
  const [form, setForm] = useState(startValues);
  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((old) => ({ ...old, [name]: value }));
  };
  const resetForm = () => setForm(startValues);
  return { form, handleChange, resetForm, setForm };
};

export default useForm;
