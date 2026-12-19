// pages/Auth/ForgotPassword.jsx - demo only, no real email is sent

import { useState } from "react";
import { Link } from "react-router-dom";
import { forgotPassword } from "../../api/authApi";
import FormField from "../../components/FormField";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState(null); // { text, isError }

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const result = await forgotPassword(email);
      setMessage({ text: result.message, isError: false });
    } catch (err) {
      setMessage({ text: err.message, isError: true });
    }
  };

  return (
    <div className="px-4 py-16">
      <div className="panel mx-auto max-w-md p-6">
        <h1 className="mb-4">Forgot Password</h1>
        {message && (
          <p role="alert" className={`mb-4 rounded border px-3 py-2 ${message.isError ? "border-error bg-error/10 text-error" : "border-primary bg-mint text-dark"}`}>
            {message.text}
          </p>
        )}
        <form onSubmit={handleSubmit} noValidate>
          <FormField label="Email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          <button className="btn btn-primary">Reset Password</button>
        </form>
        <Link to="/login" className="mt-4 inline-block text-primary underline">Back to sign in</Link>
      </div>
    </div>
  );
};

export default ForgotPassword;
