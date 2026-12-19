// pages/Auth/Login.jsx - Sign in

import { useState } from "react";
import { FiArrowRight } from "react-icons/fi";
import { Link, useLocation } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import useForm from "../../hooks/useForm";
import { isEmail } from "../../utils/validate";
import AuthCard from "./AuthCard";

const Login = () => {
  const { signIn } = useAuth();
  const { state } = useLocation(); // remembers an invitation link
  const { form, handleChange } = useForm({ email: "", password: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.email || !form.password) return setError("Enter your email and password.");
    if (!isEmail(form.email)) return setError("Enter a valid email address.");
    setSaving(true);
    try {
      await signIn(form.email, form.password); // PublicOnly then opens My Messes
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <AuthCard title="Sign in to your account" error={error}>
      <form onSubmit={handleSubmit} noValidate>
        <label className="field">
          <span className="field-label">Email address</span>
          <input className="control" type="email" name="email" autoComplete="email" value={form.email} onChange={handleChange} />
        </label>
        <div className="field">
          <div className="flex items-baseline justify-between">
            <label className="field-label" htmlFor="password">Password</label>
            <Link to="/forgot-password" className="text-[13px] font-medium text-primary hover:underline">Forgot password?</Link>
          </div>
          <input className="control" id="password" type="password" name="password" autoComplete="current-password" value={form.password} onChange={handleChange} />
        </div>
        <button className="btn btn-primary mt-3 h-11 w-full" disabled={saving}>
          {saving ? "Signing in..." : "Sign in"} <FiArrowRight size={16} />
        </button>
      </form>
      <p className="mt-6 text-center text-muted">
        Don&apos;t have an account? <Link to="/register" state={state} className="font-semibold text-primary hover:underline">Create one</Link>
      </p>
    </AuthCard>
  );
};

export default Login;
