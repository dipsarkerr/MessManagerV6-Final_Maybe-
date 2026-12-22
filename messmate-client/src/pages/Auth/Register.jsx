// pages/Auth/Register.jsx - Sign up

import { useState } from "react";
import { FiArrowRight } from "react-icons/fi";
import { Link, useLocation } from "react-router-dom";
import FormField from "../../components/FormField";
import useAuth from "../../hooks/useAuth";
import useForm from "../../hooks/useForm";
import PasswordRules from "../../components/PasswordRules";
import { isEmail, passwordProblem } from "../../utils/validate";
import AuthCard from "./AuthCard";

// Returns the first problem in the form, or ""
function findProblem({ name, email, password, confirm }) {
  if (!name.trim() || !email.trim() || !password || !confirm) return "Fill in all fields.";
  if (!isEmail(email)) return "Enter a valid email address.";
  if (passwordProblem(password)) return passwordProblem(password);
  if (password !== confirm) return "The passwords do not match.";
  return "";
}

const Register = () => {
  const { signUp } = useAuth();
  const { state } = useLocation(); // remembers an invitation link
  const { form, handleChange } = useForm({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const problem = findProblem(form);
    if (problem) return setError(problem);
    setSaving(true);
    try {
      await signUp(form.name, form.email, form.password); // PublicOnly then opens My Messes
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <AuthCard title="Create your account" error={error}>
      <form onSubmit={handleSubmit} noValidate>
        <FormField label="Full name" name="name" autoComplete="name" value={form.name} onChange={handleChange} />
        <FormField label="Email address" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} />
        <FormField label="Password" name="password" type="password" autoComplete="new-password" value={form.password} onChange={handleChange} />
        <PasswordRules password={form.password} />
        <FormField label="Confirm password" name="confirm" type="password" autoComplete="new-password" value={form.confirm} onChange={handleChange} />
        <button className="btn btn-primary mt-3 h-11 w-full" disabled={saving}>
          {saving ? "Creating..." : "Create account"} <FiArrowRight size={16} />
        </button>
      </form>
      <p className="mt-6 text-center text-muted">
        Already have an account? <Link to="/login" state={state} className="font-semibold text-primary hover:underline">Sign in</Link>
      </p>
    </AuthCard>
  );
};

export default Register;
