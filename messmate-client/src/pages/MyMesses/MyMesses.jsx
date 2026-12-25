// pages/MyMesses/MyMesses.jsx
// The page after signing in: my messes, create a mess and join a mess.
// /join/:code opens the same page with the invitation code already filled in.

import { Link, useParams } from "react-router-dom";
import { createMess, getMyMesses, getMyRequests, sendJoinRequest } from "../../api/messApi";
import Badge from "../../components/Badge";
import FormField from "../../components/FormField";
import Logo from "../../components/Logo";
import useAuth from "../../hooks/useAuth";
import useFetch from "../../hooks/useFetch";
import useForm from "../../hooks/useForm";
import { showError, showSuccess } from "../../utils/alerts";
import { formatServerDate } from "../../utils/format";

const STATUS = { pending: ["grey", "Pending"], approved: ["green", "Approved"], rejected: ["red", "Rejected"] };

const MyMesses = () => {
  const { user, logOut } = useAuth();
  const { code = "" } = useParams();
  const messes = useFetch(getMyMesses, []);
  const requests = useFetch(getMyRequests, []);
  const messForm = useForm({ name: "", address: "", description: "" });
  const joinForm = useForm({ code: code.toUpperCase() });

  // A person can be a member of only one mess. Messes they manage do not count.
  const memberMess = messes.data?.find((mess) => mess.role === "member");

  // ---------- Create and join ----------
  const handleCreate = async (event) => {
    event.preventDefault();
    try {
      const mess = await createMess(messForm.form);
      showSuccess(`Mess created. Invitation code: ${mess.inviteCode}`);
      messForm.resetForm();
      messes.reload();
    } catch (err) {
      showError(err.message);
    }
  };

  const handleJoin = async (event) => {
    event.preventDefault();
    try {
      const result = await sendJoinRequest(joinForm.form.code);
      showSuccess(result.message);
      joinForm.setForm({ code: "" });
      requests.reload();
    } catch (err) {
      showError(err.message);
    }
  };

  return (
    <>
      {/* ---------- Navbar ---------- */}
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 md:px-10 md:py-5">
          <Logo to="/messes" />
          <div className="flex min-w-0 items-center gap-3">
            <span className="truncate font-medium">{user.name}</span>
            <button className="btn btn-primary btn-sm" onClick={logOut}>Logout</button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 md:py-12">
        <h1 className="mb-4">My Messes</h1>

        {/* ---------- My messes ---------- */}
        <section className="panel mb-4">
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Mess name</th><th>Your role</th><th className="center">Action</th></tr></thead>
              <tbody>
                {!messes.data?.length && (
                  <tr><td colSpan="3" className="empty">
                    {messes.error || (messes.data ? "You are not in any mess yet. Create one or join with a code." : "Loading...")}
                  </td></tr>
                )}
                {messes.data?.map((mess) => (
                  <tr key={mess.id}>
                    <td className="font-medium">{mess.name}<span className="block text-xs font-normal text-muted">{mess.address}</span></td>
                    <td>{mess.role === "manager" ? "Manager" : "Member"}</td>
                    <td className="center"><Link to={`/mess/${mess.id}/dashboard`} className="btn btn-mint btn-sm whitespace-nowrap">Open Mess</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="grid items-start gap-4 md:grid-cols-2">
          {/* ---------- Create a mess ---------- */}
          <section className="panel">
            <h2 className="mb-3 text-center">Create a Mess</h2>
            <form onSubmit={handleCreate}>
              <FormField label="Mess name" name="name" value={messForm.form.name} onChange={messForm.handleChange} />
              <FormField label="Address" name="address" value={messForm.form.address} onChange={messForm.handleChange} />
              <FormField label="Short description" optional as="textarea" rows="2" name="description" value={messForm.form.description} onChange={messForm.handleChange} />
              <button className="btn btn-primary ml-auto flex">Create Mess</button>
              <p className="hint mt-2">You will be the manager of this mess.</p>
            </form>
          </section>

          {/* ---------- Join a mess ---------- */}
          <section className="panel">
            <h2 className="mb-3 text-center">Join a Mess</h2>
            {memberMess ? (
              <p>
                You are already a member of <b className="font-semibold">{memberMess.name}</b>. To join another mess, first leave it
                from its <Link to={`/mess/${memberMess.id}/settings`} className="text-primary underline">Settings</Link> page.
                You can still create your own mess.
              </p>
            ) : (
              <form onSubmit={handleJoin}>
                <FormField label="Invitation code" name="code" maxLength="8" className="[&_input]:uppercase" value={joinForm.form.code} onChange={joinForm.handleChange} />
                <button className="btn btn-primary ml-auto flex">Send Join Request</button>
                <p className="hint mt-2">The manager must approve your request before you can open the mess.</p>
              </form>
            )}

            <h2 className="mb-3 mt-5">My Join Requests</h2>
            <div className="table-wrap">
              <table className="data-table">
                <thead><tr><th>Mess</th><th>Date</th><th>Status</th></tr></thead>
                <tbody>
                  {!requests.data?.length && (
                    <tr><td colSpan="3" className="empty">{requests.error || (requests.data ? "No join requests." : "Loading...")}</td></tr>
                  )}
                  {requests.data?.map((item) => (
                    <tr key={item.id}>
                      <td>{item.messName}</td>
                      <td className="whitespace-nowrap">{formatServerDate(item.createdAt)}</td>
                      <td><Badge color={STATUS[item.status][0]}>{STATUS[item.status][1]}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
    </>
  );
};

export default MyMesses;
