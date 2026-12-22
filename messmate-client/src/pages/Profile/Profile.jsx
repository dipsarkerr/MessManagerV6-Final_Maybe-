// pages/Profile/Profile.jsx - my details, password and logout

import { changePassword, updateProfile } from "../../api/authApi";
import BloodGroupSelect from "../../components/BloodGroupSelect";
import FormField from "../../components/FormField";
import PasswordRules from "../../components/PasswordRules";
import useAuth from "../../hooks/useAuth";
import useForm from "../../hooks/useForm";
import { showError, showSuccess } from "../../utils/alerts";
import { passwordProblem } from "../../utils/validate";

// ---------- My details ----------
const ProfileForm = () => {
  const { user, setUser } = useAuth();
  const { form, handleChange } = useForm({ name: user.name, phone: user.phone, bloodGroup: user.bloodGroup });

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setUser(await updateProfile(form));
      showSuccess("Profile saved.");
    } catch (err) {
      showError(err.message);
    }
  };

  return (
    <section className="panel">
      <h2 className="mb-3">My Profile</h2>
      <form onSubmit={handleSubmit}>
        <FormField label="Full name" name="name" autoComplete="name" value={form.name} onChange={handleChange} />
        <FormField label="Email" type="email" readOnly value={user.email} />
        <FormField label="Phone" name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={handleChange} />
        <BloodGroupSelect value={form.bloodGroup} onChange={handleChange} />
        <button className="btn btn-primary">Save Profile</button>
      </form>
    </section>
  );
};

// ---------- Change password ----------
const PasswordForm = () => {
  const { form, handleChange, resetForm } = useForm({ currentPassword: "", newPassword: "", confirm: "" });

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.currentPassword) return showError("Enter your current password.");
    if (passwordProblem(form.newPassword)) return showError(passwordProblem(form.newPassword));
    if (form.newPassword !== form.confirm) return showError("The new passwords do not match.");
    try {
      const result = await changePassword(form);
      showSuccess(result.message);
      resetForm();
    } catch (err) {
      showError(err.message);
    }
  };

  return (
    <section className="panel">
      <h2 className="mb-3">Change Password</h2>
      <form onSubmit={handleSubmit}>
        <FormField label="Current password" type="password" name="currentPassword" autoComplete="current-password" value={form.currentPassword} onChange={handleChange} />
        <FormField label="New password" type="password" name="newPassword" autoComplete="new-password" value={form.newPassword} onChange={handleChange} />
        <PasswordRules password={form.newPassword} />
        <FormField label="Confirm new password" type="password" name="confirm" autoComplete="new-password" value={form.confirm} onChange={handleChange} />
        <button className="btn btn-primary">Change Password</button>
      </form>
    </section>
  );
};

// ---------- Page ----------
const Profile = () => {
  const { logOut } = useAuth();
  return (
    <>
      <h1 className="mb-4">Profile</h1>
      <div className="mb-4 grid items-start gap-4 md:grid-cols-2">
        <ProfileForm />
        <PasswordForm />
      </div>
      <section className="panel">
        <h2 className="mb-3">Account</h2>
        <button className="btn btn-line" onClick={logOut}>Logout</button>
      </section>
    </>
  );
};

export default Profile;
