import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CalendarDays, Clock3, Leaf, ShieldCheck, UserRound } from "lucide-react";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Container from "../components/layout/Container";
import { apiRequest } from "../utils/api";

function formatDateTime(value) {
  if (!value) return "Not available";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "long",
    timeStyle: "short",
  }).format(date);
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [registrations, setRegistrations] = useState([]);
  const [registrationCounts, setRegistrationCounts] = useState(null);
  const [registrationFilter, setRegistrationFilter] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest("/auth/me")
      .then((profile) => {
        if (active) setUser(profile);
      })
      .catch((requestError) => {
        if (active) {
          if (requestError.message === "Please log in first" || requestError.message.includes("Session expired")) {
            navigate("/login", { replace: true });
          } else {
            setError(requestError.message);
          }
        }
      });
    return () => { active = false; };
  }, [navigate]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    const path = user.role === "admin"
      ? `/registrations${registrationFilter ? `?status=${registrationFilter}` : ""}`
      : "/registrations/me";
    apiRequest(path).then((result) => {
      if (!active) return;
      if (user.role === "admin") {
        setRegistrations(result.registrations);
        setRegistrationCounts(result.counts);
      } else setRegistrations(result);
    }).catch((requestError) => {
      if (active) setError(requestError.message);
    });
    return () => { active = false; };
  }, [registrationFilter, user]);

  async function updateRegistration(id, status) {
    setActionMessage("");
    try {
      await apiRequest(`/registrations/${id}/status`, {
        method: "PATCH", body: JSON.stringify({ status }),
      });
      setActionMessage(`Registration ${status}.`);
      const result = await apiRequest("/registrations");
      setRegistrations(result.registrations);
      setRegistrationCounts(result.counts);
    } catch (requestError) { setError(requestError.message); }
  }

  async function cancelRegistration(id) {
    setError("");
    try {
      await apiRequest(`/registrations/${id}/cancel`, { method: "PATCH" });
      setRegistrations((current) => current.map((item) => item.registration_id === id ? { ...item, status: "cancelled" } : item));
      setActionMessage("Registration cancelled.");
    } catch (requestError) { setError(requestError.message); }
  }

  async function refreshRegistrations() {
    if (!user) return;
    setRefreshing(true);
    try {
      const path = user.role === "admin"
        ? `/registrations${registrationFilter ? `?status=${registrationFilter}` : ""}`
        : "/registrations/me";
      const result = await apiRequest(path);
      if (user.role === "admin") {
        setRegistrations(result.registrations);
        setRegistrationCounts(result.counts);
      } else setRegistrations(result);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setRefreshing(false);
    }
  }

  const fullName = user ? [user.first_name, user.last_name].filter(Boolean).join(" ") : "";

  return (
    <section className="min-h-[calc(100vh-4rem)] bg-slate-50 py-10 sm:py-14">
      <Container className="max-w-5xl">
        {error && <Alert>{error}</Alert>}
        {!user && !error ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600 shadow-sm" role="status">
            Loading your dashboard…
          </div>
        ) : user && (
          <>
            <div className="relative isolate overflow-hidden rounded-3xl bg-brand-950 px-7 py-9 text-white shadow-lg sm:px-10 sm:py-12">
              <div className="absolute -right-16 -top-24 -z-10 h-72 w-72 rounded-full border-[42px] border-white/5" />
              <div className="absolute -bottom-36 right-24 -z-10 h-64 w-64 rounded-full border-[35px] border-brand-700/40" />
              <div className="flex items-center gap-2 text-sm font-medium text-brand-100">
                <Leaf className="h-4 w-4" aria-hidden="true" /> Community Volunteer Management System
              </div>
              <p className="mt-8 text-sm font-medium text-brand-100">Your account overview</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                Welcome, {fullName || user.email}
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-green-50/80">
                Your volunteer account details, all in one place.
              </p>
            </div>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-700">Account details</p>
                <h2 className="mt-1 text-2xl font-bold text-slate-900">Your profile</h2>
              </div>
              <div className="flex gap-2"><Button as={Link} to="/activities">Explore activities</Button><Button as={Link} to="/" variant="outline">Back to home</Button></div>
            </div>

            <section className="mt-10">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div><p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-700">{user.role === "admin" ? "Volunteer management" : "Your activity"}</p><h2 className="mt-1 text-2xl font-bold text-slate-900">{user.role === "admin" ? "Registration requests" : "My registrations"}</h2></div>
                <div className="flex flex-wrap items-center gap-3">{user.role === "admin" && <><p className="text-sm text-slate-600">{registrationCounts?.pending ?? 0} pending · {registrationCounts?.approved ?? 0} approved</p><label className="sr-only" htmlFor="registration-filter">Filter registrations by status</label><select id="registration-filter" value={registrationFilter} onChange={(event) => setRegistrationFilter(event.target.value)} className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm"><option value="">All requests</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select></>}<Button type="button" variant="outline" onClick={refreshRegistrations} disabled={refreshing}>{refreshing ? "Refreshing…" : "Refresh"}</Button></div>
              </div>
              {actionMessage && <div className="mt-4"><Alert type="success">{actionMessage}</Alert></div>}
              {registrations.length === 0 ? <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">{user.role === "admin" ? "No registrations match this status filter." : "You have not joined an activity yet."} <Link to="/activities" className="font-semibold text-brand-700 hover:underline">{user.role === "admin" ? "Manage activities" : "Explore activities"}</Link></div> : (
                <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="divide-y divide-slate-100">
                    {registrations.map((item) => <article key={item.registration_id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                      <div><h3 className="font-semibold text-slate-900">{user.role === "admin" ? item.activity_title : item.title}</h3><p className="mt-1 text-sm text-slate-500">{user.role === "admin" ? `${item.first_name} ${item.last_name} · ${item.email}` : `${item.category} · ${item.location_name}`} · {new Date(`${String(user.role === "admin" ? item.registration_date : item.activity_date).slice(0, 10)}T12:00:00`).toLocaleDateString()}</p>{user.role === "volunteer" && item.attendance_status && <p className="mt-1 text-xs font-medium capitalize text-brand-700">Attendance: {item.attendance_status}{item.check_in_time ? ` · checked in ${new Date(item.check_in_time).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}` : ""}</p>}</div>
                      <div className="flex items-center gap-3"><span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${item.status === "approved" ? "bg-emerald-50 text-emerald-700" : item.status === "pending" ? "bg-amber-50 text-amber-700" : item.status === "rejected" ? "bg-rose-50 text-rose-700" : "bg-slate-100 text-slate-700"}`}>{item.status}</span>
                        {user.role === "admin" && item.status === "pending" && <><Button type="button" onClick={() => updateRegistration(item.registration_id, "approved")}>Approve</Button><Button type="button" variant="outline" onClick={() => updateRegistration(item.registration_id, "rejected")}>Reject</Button></>}
                        {user.role === "volunteer" && ["pending", "approved"].includes(item.status) && !item.attendance_status && <Button type="button" variant="outline" onClick={() => cancelRegistration(item.registration_id)}>Cancel</Button>}
                      </div>
                    </article>)}
                  </div>
                </div>
              )}
            </section>

            <div className="mt-5 grid gap-4 md:grid-cols-3">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <UserRound className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="mt-5 text-sm font-medium text-slate-500">User name</p>
                <p className="mt-1 break-words text-lg font-semibold text-slate-900">{fullName || user.email}</p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="mt-5 text-sm font-medium text-slate-500">Role</p>
                <p className="mt-1 text-lg font-semibold capitalize text-slate-900">{user.role}</p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                  <CalendarDays className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="mt-5 text-sm font-medium text-slate-500">Account created</p>
                <p className="mt-1 text-lg font-semibold text-slate-900">{formatDateTime(user.created_at)}</p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                  <Clock3 className="h-3.5 w-3.5" aria-hidden="true" /> Local date and time
                </p>
              </article>
            </div>
          </>
        )}
      </Container>
    </section>
  );
}
