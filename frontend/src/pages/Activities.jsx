import { useCallback, useEffect, useState } from "react";
import { CalendarDays, MapPin, Search, Users } from "lucide-react";
import { Link } from "react-router-dom";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Container from "../components/layout/Container";
import { apiRequest } from "../utils/api";

const emptyForm = {
  title: "", category: "Community", activity_date: "", start_time: "09:00",
  end_time: "12:00", location_name: "", address: "", capacity: 20, description: "", status: "upcoming",
};

function dateLabel(value) {
  if (!value) return "Date to be announced";
  return new Date(`${value.slice(0, 10)}T12:00:00`).toLocaleDateString(undefined, {
    weekday: "short", month: "short", day: "numeric", year: "numeric",
  });
}

function localDateInputValue() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export default function Activities() {
  const [activities, setActivities] = useState([]);
  const [user, setUser] = useState(null);
  const [registeredIds, setRegisteredIds] = useState(() => new Set());
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadActivities = useCallback(async () => {
    setLoading(true);
    try {
      const profile = await apiRequest("/auth/me").catch(() => null);
      const filters = new URLSearchParams();
      if (profile?.role !== "admin") filters.set("status", "upcoming");
      if (search.trim()) filters.set("search", search.trim());
      if (category) filters.set("category", category);
      const items = await apiRequest(`/activities?${filters.toString()}`);
      setActivities(items);
      setUser(profile);
      const history = profile?.role === "volunteer"
        ? await apiRequest("/registrations/me").catch(() => [])
        : [];
      setRegisteredIds(new Set(history.map((item) => item.activity_id)));
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [category, search]);

  useEffect(() => { loadActivities(); }, [loadActivities]);

  function startEdit(activity) {
    setEditingId(activity.activity_id);
    setForm(Object.fromEntries(Object.keys(emptyForm).map((key) => [key, activity[key] ?? emptyForm[key]])));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function saveActivity(event) {
    event.preventDefault();
    if (Number(form.capacity) < 1 || !Number.isInteger(Number(form.capacity))) {
      setError("Volunteer capacity must be a positive whole number.");
      return;
    }
    if (form.end_time <= form.start_time) {
      setError("The end time must be later than the start time.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const payload = { ...form, capacity: Number(form.capacity) };
      await apiRequest(editingId ? `/activities/${editingId}` : "/activities", {
        method: editingId ? "PUT" : "POST", body: JSON.stringify(payload),
      });
      setNotice(editingId ? "Activity updated." : "Activity created.");
      resetForm();
      await loadActivities();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteActivity(activity) {
    if (!window.confirm(`Delete “${activity.title}”? This also removes its registrations.`)) return;
    setError("");
    try {
      await apiRequest(`/activities/${activity.activity_id}`, { method: "DELETE" });
      setNotice("Activity deleted.");
      await loadActivities();
    } catch (requestError) { setError(requestError.message); }
  }

  async function register(activity) {
    setError("");
    try {
      await apiRequest("/registrations", { method: "POST", body: JSON.stringify({ activityId: activity.activity_id }) });
      setRegisteredIds((current) => new Set(current).add(activity.activity_id));
      setNotice(`Request sent for ${activity.title}. You can follow its status from your dashboard.`);
    } catch (requestError) { setError(requestError.message); }
  }

  const isAdmin = user?.role === "admin";
  const isVolunteer = user?.role === "volunteer";

  return (
    <section className="min-h-[calc(100vh-4rem)] bg-slate-50 py-10 sm:py-14">
      <Container className="max-w-6xl">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-700">Make an impact</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Volunteer activities</h1>
            <p className="mt-2 max-w-xl text-slate-600">Find a community event, lend a hand, and make good things happen together.</p>
          </div>
          <label className="flex h-12 w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 shadow-sm sm:max-w-xs">
            <Search className="h-4 w-4 text-slate-400" aria-hidden="true" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search activities" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
          </label>
          <label className="sr-only" htmlFor="activity-category">Filter by category</label>
          <select id="activity-category" value={category} onChange={(event) => setCategory(event.target.value)} className="h-12 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 shadow-sm">
            <option value="">All categories</option><option value="Community">Community</option><option value="Environment">Environment</option><option value="Education">Education</option><option value="Health">Health</option>
          </select>
          {(search || category) && <Button type="button" variant="ghost" onClick={() => { setSearch(""); setCategory(""); }}>Clear filters</Button>}
        </div>

        {error && <div className="mb-5"><Alert type="error">{error}</Alert></div>}
        {notice && <div className="mb-5"><Alert type="success">{notice}</Alert></div>}

        {isAdmin && (
          <form onSubmit={saveActivity} className="mb-9 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div><h2 className="text-xl font-bold text-slate-900">{editingId ? "Edit activity" : "Create an activity"}</h2><p className="mt-1 text-sm text-slate-500">Administrator tools · changes are saved to the activity records</p></div>
              {editingId && <Button type="button" variant="outline" onClick={resetForm}>Cancel edit</Button>}
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[["title", "Activity name", "text"], ["category", "Category", "text"], ["activity_date", "Date", "date"], ["start_time", "Starts", "time"], ["end_time", "Ends", "time"], ["location_name", "Location", "text"], ["address", "Street address", "text"], ["capacity", "Volunteer capacity", "number"]].map(([name, label, type]) => (
                <label key={name} className="text-sm font-medium text-slate-700">{label}<input required={name !== "address"} type={type} min={type === "number" ? 1 : type === "date" && !editingId ? localDateInputValue() : undefined} value={form[name]} onChange={(event) => setForm({ ...form, [name]: event.target.value })} className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 px-3 font-normal outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100" /></label>
              ))}
              <label className="text-sm font-medium text-slate-700">Status<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })} className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 font-normal outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100"><option value="upcoming">Upcoming</option><option value="ongoing">Ongoing</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></label>
              <label className="text-sm font-medium text-slate-700 sm:col-span-2 lg:col-span-3">Description<textarea rows="3" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 font-normal outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100" /></label>
            </div>
            <Button type="submit" className="mt-5" disabled={saving}>{saving ? "Saving…" : editingId ? "Save changes" : "Publish activity"}</Button>
          </form>
        )}

        <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-bold text-slate-900">Upcoming opportunities</h2><span className="text-sm text-slate-500">{activities.length} {activities.length === 1 ? "activity" : "activities"}</span></div>
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center text-sm text-slate-500" role="status">Loading activities…</div>
        ) : activities.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center"><CalendarDays className="mx-auto h-8 w-8 text-slate-400" /><h3 className="mt-3 font-semibold text-slate-900">No activities found</h3><p className="mt-1 text-sm text-slate-500">Try another search, or check back soon for new opportunities.</p></div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {activities.map((activity) => {
              const remaining = Math.max(0, activity.capacity - activity.registered_count);
              return <article key={activity.activity_id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex items-start justify-between gap-3"><span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-800">{activity.category}</span><span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${activity.status === "upcoming" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{activity.status}</span></div>
                <h3 className="mt-4 text-xl font-bold text-slate-950">{activity.title}</h3>
                <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">{activity.description || "Join your neighbours and contribute to this community activity."}</p>
                <div className="mt-5 grid gap-2 text-sm text-slate-600"><p className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-brand-700" />{dateLabel(activity.activity_date)} · {String(activity.start_time).slice(0, 5)}–{String(activity.end_time).slice(0, 5)}</p><p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-brand-700" />{activity.location_name}</p>{activity.address && <p className="pl-6 text-xs text-slate-500">{activity.address}</p>}<p className="flex items-center gap-2"><Users className="h-4 w-4 text-brand-700" />{activity.registered_count} of {activity.capacity} registered · {remaining} {remaining === 1 ? "spot" : "spots"} left</p></div>
                <div className="mt-auto flex flex-wrap gap-2 border-t border-slate-100 pt-5 mt-5">
                  {isVolunteer && <Button type="button" onClick={() => register(activity)} disabled={remaining < 1 || activity.status !== "upcoming" || registeredIds.has(activity.activity_id)}>{registeredIds.has(activity.activity_id) ? "Request sent" : remaining < 1 ? "Full" : "Request to join"}</Button>}
                  {!user && <Button as={Link} to="/login">Sign in to join</Button>}
                  {isAdmin && <><Button type="button" variant="outline" onClick={() => startEdit(activity)}>Edit</Button><Button type="button" variant="ghost" onClick={() => deleteActivity(activity)}>Delete</Button></>}
                </div>
              </article>;
            })}
          </div>
        )}
      </Container>
    </section>
  );
}
