import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  BookOpen,
  MessageSquare,
  Settings,
  Plus,
  Search,
  Trash2,
  Pencil,
  X,
  Sun,
  Moon,
  ArrowUpRight,
  Menu,
  ClipboardList,
  Image as ImageIcon,
  Layers,
} from "lucide-react";
import { supabase, api } from "./lib/api";
import "./admin.css";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";
const active = ["Active", "Inactive", "In progress", "Completed", "Archived"],
  published = ["Draft", "Published", "Archived"];
const defs = {
  categories: {
    label: "Categories",
    icon: Layers,
    fields: [
      ["name", "Name", "required"],
      ["slug", "Slug", "required"],
      ["status", "Status", "category-status"],
    ],
  },
  staff: {
    label: "Staff",
    icon: Users,
    fields: [
      ["name", "Name", "required"],
      ["position", "Position"],
      ["email", "Email", "email"],
      ["image_url", "Image URL"],
      ["linkedin_url", "LinkedIn URL", "url"],
      ["facebook_url", "Facebook URL", "url"],
      ["instagram_url", "Instagram URL", "url"],
      ["github_url", "GitHub URL", "url"],
      ["status", "Status", "active"],
    ],
  },
  clients: {
    label: "Clients",
    icon: Users,
    fields: [
      ["name", "Name", "required"],
      ["contact", "Contact"],
      ["location", "Location"],
      ["status", "Status", "active"],
    ],
  },
  projects: {
    label: "Projects",
    icon: Briefcase,
    fields: [
      ["name", "Name", "required"],
      ["client_id", "Linked client", "clients"],
      ["client_name", "Public client name"],
      ["category", "Category", "category"],
      ["description", "Description", "textarea"],
      ["project_url", "Project URL", "url"],
      ["image_url", "Cover image URL"],
      ["slug", "Slug"],
      ["seo_title", "SEO title"],
      ["seo_description", "SEO description", "textarea"],
      ["seo_image_url", "SEO image URL", "url"],
      ["project_stage", "Project progress", "project-stage"],
      ["is_featured", "Feature on homepage", "boolean"],
      ["status", "Publication status", "published"],
    ],
  },
  blog: {
    label: "Blog",
    icon: BookOpen,
    fields: [
      ["title", "Title", "required"],
      ["category", "Category"],
      ["content", "Content", "textarea"],
      ["image_url", "Image URL"],
      ["slug", "Slug"],
      ["seo_title", "SEO title"],
      ["seo_description", "SEO description", "textarea"],
      ["seo_image_url", "SEO image URL", "url"],
      ["status", "Status", "published"],
    ],
  },
  news: {
    label: "News",
    icon: BookOpen,
    fields: [
      ["title", "Title", "required"],
      ["category", "Category"],
      ["summary", "Summary", "textarea"],
      ["author", "Author"],
      ["published_at", "Publication date (ISO 8601)", "text"],
      ["content", "Content", "textarea"],
      ["image_url", "Image URL"],
      ["slug", "Slug"],
      ["seo_title", "SEO title"],
      ["seo_description", "SEO description", "textarea"],
      ["seo_image_url", "SEO image URL", "url"],
      ["status", "Status", "published"],
    ],
  },
  services: {
    label: "Services",
    icon: Layers,
    fields: [
      ["name", "Name", "required"],
      ["slug", "Slug", "required"],
      ["short_description", "Short description", "textarea"],
      ["full_description", "Full description", "textarea"],
      ["image_url", "Image URL"],
      ["seo_title", "SEO title"],
      ["seo_description", "SEO description", "textarea"],
      ["display_order", "Display order", "number"],
      ["status", "Status", "published"],
    ],
  },
  testimonials: {
    label: "Testimonials",
    icon: MessageSquare,
    fields: [
      ["client_id", "Linked client", "clients"],
      ["display_name", "Public name", "required"],
      ["company_name", "Public company"],
      ["message", "Message", "required"],
      ["image_url", "Image URL"],
      ["display_order", "Display order", "number"],
      ["status", "Status", "published"],
    ],
  },
  "project-images": {
    label: "Project gallery",
    icon: ImageIcon,
    fields: [
      ["project_id", "Project", "projects-required"],
      ["image_url", "Image URL", "image-required"],
      ["alt_text", "Alternative text"],
      ["display_order", "Display order", "number"],
    ],
  },
  enquiries: {
    label: "Enquiries",
    icon: MessageSquare,
    fields: [
      ["name", "Name", "required"],
      ["email", "Email", "email"],
      ["message", "Message", "textarea"],
      ["service_id", "Linked service", "services"],
      ["status", "Status", "active"],
    ],
  },
  tasks: {
    label: "Tasks",
    icon: ClipboardList,
    fields: [
      ["title", "Title", "required"],
      ["assigned_staff_id", "Assigned staff", "staff"],
      ["project_id", "Project", "projects"],
      ["due_date", "Due date", "date"],
      ["status", "Status", "active"],
    ],
  },
  website: {
    label: "Website text",
    icon: Settings,
    fields: [
      ["hero_heading", "Hero heading", "required"],
      ["hero_text", "Hero text", "textarea"],
      ["about_heading", "About heading"],
      ["about_text", "About text", "textarea"],
      ["status", "Status", "active"],
    ],
  },
};
const defaultForm = (section) =>
  Object.fromEntries(
    defs[section].fields.map(([k, , type]) => [
      k,
      type === "boolean" ? false : type === "project-stage" ? "Live" : type === "published"
        ? "Draft"
        : type === "active" || type === "category-status"
          ? "Active"
          : type === "category"
            ? "Websites"
            : type === "number"
              ? 0
              : "",
    ]),
  );
export default function AdminWorkspace({ dark, setDark }) {
  const [session, setSession] = useState(null),
    [checking, setChecking] = useState(true),
    [loginError, setLoginError] = useState("");
  useEffect(() => {
    if (!supabase) {
      setChecking(false);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setChecking(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, s) =>
      setSession(s),
    );
    return () => data.subscription.unsubscribe();
  }, []);
  if (checking) return <div className="admin-login">Loading…</div>;
  if (!supabase)
    return (
      <div className="admin-login">
        Configure frontend Supabase environment variables first.
      </div>
    );
  if (!session) return <Login onError={setLoginError} error={loginError} />;
  return (
    <Dashboard
      token={session.access_token}
      dark={dark}
      setDark={setDark}
      signOut={() => supabase.auth.signOut()}
    />
  );
}
function Login({ error, onError }) {
  const [loading, setLoading] = useState(false);
  async function submit(e) {
    e.preventDefault();
    onError("");
    setLoading(true);
    const f = new FormData(e.currentTarget);
    const { error } = await supabase.auth.signInWithPassword({
      email: String(f.get("email")),
      password: String(f.get("password")),
    });
    if (error) onError(error.message);
    setLoading(false);
  }
  return (
    <div className="admin-login">
      <form className="admin-login-card" onSubmit={submit}>
        <img src="/images/logo.webp" alt="Xyphora Prime" width="55" />
        <span className="admin-kicker">XYPHORA PRIME / WORKSPACE</span>
        <h1>Welcome back.</h1>
        <p>Sign in with your authorised administrator account.</p>
        <label>
          Email
          <input name="email" type="email" required autoComplete="username" />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            required
            autoComplete="current-password"
          />
        </label>
        {error && (
          <p role="alert" className="admin-error">
            {error}
          </p>
        )}
        <button className="admin-primary" disabled={loading}>
          {loading ? "Signing in…" : "Sign in"}
        </button>
        <Link className="back-login" to="/">
          ← Back to website
        </Link>
      </form>
    </div>
  );
}
function Dashboard({ token, dark, setDark, signOut }) {
  const [tab, setTab] = useState("overview"),
    [statusFilter, setStatusFilter] = useState("All"),
    [records, setRecords] = useState([]),
    [lookup, setLookup] = useState({}),
    [query, setQuery] = useState(""),
    [form, setForm] = useState(null),
    [edit, setEdit] = useState(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [flash, setFlash] = useState(""),
    [open, setOpen] = useState(false),
    [permitted, setPermitted] = useState(null);
  const cfg = defs[tab];
  const loadSeq = useRef(0);
  useEffect(() => {
    let alive = true;
    api("/api/admin/session", { token })
      .then(() => {
        if (alive) setPermitted(true);
      })
      .catch((e) => {
        if (alive) {
          setPermitted(false);
          setError(e.message);
        }
      });
    return () => {
      alive = false;
    };
  }, [token]);
  async function load() {
    const seq = ++loadSeq.current;
    setError("");
    setBusy(true);
    try {
      const names =
        tab === "overview"
          ? ["staff", "clients", "projects", "blog", "news"]
          : ["clients", "staff", "projects", "services", "categories", tab];
      const unique = [...new Set(names)];
      const pairs = await Promise.all(
        unique.map(async (n) => [
          n,
          (await api("/api/admin/" + n, { token })).data,
        ]),
      );
      const obj = Object.fromEntries(pairs);
      if (seq !== loadSeq.current) return;
      setLookup(obj);
      setRecords(obj[tab] || []);
    } catch (e) {
      if (seq === loadSeq.current) setError(e.message);
    } finally {
      if (seq === loadSeq.current) setBusy(false);
    }
  }
  useEffect(() => {
    if (permitted) load();
  }, [tab, token, permitted]);
  function choose(t) {
    loadSeq.current++;
    setRecords([]);
    setFlash("");
    setTab(t);
    setQuery("");
    setStatusFilter("All");
    setOpen(false);
    setForm(null);
  }
  async function addCategory() {
    const result = await Swal.fire({
      title: "New project category",
      input: "text",
      inputLabel: "Category name",
      inputPlaceholder: "e.g. eCommerce",
      showCancelButton: true,
      confirmButtonColor: "#7943df",
      inputValidator: (v) =>
        !v?.trim() ? "Enter a category name." : undefined,
    });
    if (!result.isConfirmed) return;
    const name = result.value.trim(),
      slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    if (!slug) {
      setError("Use English letters or numbers in the category name.");
      return;
    }
    try {
      const response = await api("/api/admin/categories", {
        token,
        method: "POST",
        body: { name, slug, status: "Active" },
      });
      setLookup((x) => ({
        ...x,
        categories: [...(x.categories || []), response.data],
      }));
      setForm((x) => ({ ...x, category: name }));
    } catch (e) {
      setError(e.message);
    }
  }
  function start(row) {
    setError("");
    setFlash("");
    setEdit(row?.id || null);
    let defaults = defaultForm(tab);
    setForm(
      row
        ? Object.fromEntries(
            cfg.fields.map(([k]) => [k, row[k] ?? defaults[k]]),
          )
        : defaults,
    );
  }
  async function save(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const fields = Object.fromEntries(
        cfg.fields.map(([k, , type]) => [
          k,
          form[k] === "" &&
          ([
            "clients",
            "staff",
            "projects",
            "services",
            "projects-required",
            "date",
          ].includes(type) ||
            (k === "slug" && !["services", "categories"].includes(tab)))
            ? null
            : form[k],
        ]),
      );
      if(tab === "news" && !fields.published_at) delete fields.published_at;
      await api(
        "/api/admin/" + tab + (edit ? "/" + encodeURIComponent(edit) : ""),
        { token, method: edit ? "PATCH" : "POST", body: fields },
      );
      setForm(null);
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Saved successfully",
        showConfirmButton: false,
        timer: 2200,
      });
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function remove(row) {
    const choice = await Swal.fire({
      title: "Delete this record?",
      text: "This action cannot be undone. A category in use cannot be deleted.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete record",
      confirmButtonColor: "#dc354f",
      cancelButtonColor: "#6b647b",
    });
    if (!choice.isConfirmed) return;
    setBusy(true);
    try {
      await api("/api/admin/" + tab + "/" + encodeURIComponent(row.id), {
        token,
        method: "DELETE",
      });
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Record deleted",
        showConfirmButton: false,
        timer: 2200,
      });
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function upload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      const f = new FormData();
      f.append("image", file);
      const result = await api("/api/media", {
        token,
        method: "POST",
        file: f,
      });
      setForm((x) => ({ ...x, image_url: result.url }));
      setFlash("Image uploaded. Save the record to attach it.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  const filtered = records.filter(
    (r) =>
      (statusFilter === "All" || r.status === statusFilter) &&
      Object.values(r).some((v) =>
        String(v ?? "")
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
  );
  const tabs = [
    ["overview", "Overview", LayoutDashboard],
    ...Object.entries(defs).map(([k, v]) => [k, v.label, v.icon]),
  ];
  if (permitted === false)
    return (
      <div className="admin-login">
        <div className="admin-login-card">
          <h1>Access denied</h1>
          <p>{error}</p>
          <p>
            Ask an existing administrator to add your Auth user ID to the
            admin_users table.
          </p>
          <button className="admin-outline" onClick={signOut}>
            Sign out
          </button>
        </div>
      </div>
    );
  if (!permitted)
    return <div className="admin-login">Checking administrator access…</div>;
  return (
    <div className="admin-shell">
      <aside className={"admin-sidebar " + (open ? "is-open" : "")}>
        <Link className="admin-brand" to="/">
          <img src="/images/logo.webp" alt="" />
          <span>
            XYPHORA <b>PRIME</b>
            <small>STUDIO WORKSPACE</small>
          </span>
        </Link>
        <div className="side-label">MANAGE WORKSPACE</div>
        <nav>
          {tabs.map(([key, label, Icon]) => (
            <button
              key={key}
              onClick={() => choose(key)}
              className={tab === key ? "selected" : ""}
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </nav>
        <div className="side-footer">
          <span className="avatar">XP</span>
          <span>Admin workspace</span>
        </div>
        <Link className="back-site" to="/">
          ← Back to website
        </Link>
        <button className="admin-outline" onClick={signOut}>
          Sign out
        </button>
      </aside>
      {open && (
        <button
          className="sidebar-overlay"
          onClick={() => setOpen(false)}
          aria-label="Close navigation"
        />
      )}
      <div className="admin-body">
        <header className="admin-topbar">
          <div>
            <button
              className="admin-menu"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
            >
              <Menu />
            </button>
            <span className="breadcrumbs">
              Workspace / {cfg?.label || "Overview"}
            </span>
          </div>
          <button
            className="admin-icon"
            onClick={() => setDark(!dark)}
            aria-label="Toggle colour theme"
          >
            {dark ? <Sun size={19} /> : <Moon size={19} />}
          </button>
        </header>
        <main className="admin-content">
          <div className="admin-heading">
            <div>
              <div className="admin-kicker">XYPHORA PRIME / WORKSPACE</div>
              <h1>{cfg?.label || "Welcome back ✦"}</h1>
              <p>Manage your website and company records.</p>
            </div>
            {cfg && (tab !== "website" || records.length === 0) && (
              <button className="admin-primary" onClick={() => start()}>
                <Plus size={18} /> Add {cfg.label}
              </button>
            )}
          </div>
          {error && (
            <div role="alert" className="admin-error">
              {error}
            </div>
          )}
          {flash && (
            <div role="status" className="admin-flash">
              {flash}
            </div>
          )}
          {tab === "overview" ? (
            <>
              <div className="admin-stat-grid">
                {["staff", "clients", "projects", "blog", "news"].map((t) => {
                  const Icon = defs[t].icon;
                  return (
                    <button
                      className="stat-card"
                      key={t}
                      onClick={() => choose(t)}
                    >
                      <span className="stat-icon">
                        <Icon />
                      </span>
                      <small>{defs[t].label}</small>
                      <strong>{lookup[t]?.length ?? "—"}</strong>
                      <span>View →</span>
                    </button>
                  );
                })}
              </div>
              <section className="admin-overview-grid">
                <div className="admin-panel overview-projects">
                  <div className="panel-title">
                    <h2>Recent projects</h2>
                    <button
                      className="admin-outline"
                      onClick={() => choose("projects")}
                    >
                      View projects ↗
                    </button>
                  </div>
                  {(lookup.projects || []).slice(0, 4).map((p) => (
                    <div className="overview-row" key={p.id}>
                      {p.image_url && <img src={p.image_url} alt="" />}
                      <div>
                        <strong>{p.name}</strong>
                        <small>{p.category}</small>
                      </div>
                      <span className="status-pill">{p.status}</span>
                    </div>
                  ))}
                  {!lookup.projects?.length && (
                    <p>Add a project to start building your portfolio.</p>
                  )}
                </div>
                <div className="admin-panel quick-panel">
                  <span className="admin-kicker">MAKE YOUR NEXT MOVE</span>
                  <h2>
                    Your website,
                    <br />
                    always evolving.
                  </h2>
                  <p>
                    Publish a story, introduce a service, or show your latest
                    work.
                  </p>
                  <button
                    className="admin-primary"
                    onClick={() => choose("blog")}
                  >
                    Manage blog <ArrowUpRight size={16} />
                  </button>
                  <button
                    className="admin-outline"
                    onClick={() => choose("services")}
                  >
                    Manage services
                  </button>
                </div>
              </section>
            </>
          ) : (
            <section className="admin-panel">
              <div className="table-toolbar">
                <label className="search-box">
                  <Search size={17} />
                  <input
                    aria-label="Search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={"Search " + cfg.label}
                  />
                </label>
                <select
                  className="status-filter"
                  aria-label="Filter by status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  {[
                    "All",
                    ...new Set(records.map((r) => r.status).filter(Boolean)),
                  ].map((s) => (
                    <option key={s} value={s}>
                      {s === "All" ? "All statuses" : s}
                    </option>
                  ))}
                </select>
                <span>{busy ? "Loading…" : `${filtered.length} records`}</span>
              </div>
              {filtered.length ? (
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        {cfg.fields
                          .filter(([key]) => key !== "status")
                          .slice(0, 3)
                          .map(([k, l]) => (
                            <th key={k}>{l}</th>
                          ))}
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((row) => (
                        <tr key={row.id}>
                          {cfg.fields
                            .filter(([key]) => key !== "status")
                            .slice(0, 3)
                            .map(([k]) => (
                              <td key={k}>{row[k] || "—"}</td>
                            ))}
                          <td>
                            <span
                              className={
                                "status-pill status-" +
                                (row.status || "")
                                  .toLowerCase()
                                  .replaceAll(" ", "-")
                              }
                            >
                              {row.status || "—"}
                            </span>
                          </td>
                          <td>
                            <div className="row-actions">
                              <button
                                className="action-edit"
                                disabled={busy}
                                onClick={() => start(row)}
                                aria-label="Edit"
                              >
                                <Pencil size={16} />
                              </button>
                              <button
                                className="action-delete"
                                disabled={busy}
                                onClick={() => remove(row)}
                                aria-label="Delete"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="admin-empty">
                  <strong>{busy ? "Loading…" : "No records found"}</strong>
                  <p>Use the add button to create one.</p>
                </div>
              )}
            </section>
          )}
        </main>
      </div>
      {form && (
        <div className="modal-backdrop">
          <div
            className="admin-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-title"
          >
            <div className="modal-title">
              <div>
                <span className="admin-kicker">{cfg.label.toUpperCase()}</span>
                <h2 id="edit-title">
                  {edit ? "Edit record" : "Create a record"}
                </h2>
              </div>
              <button onClick={() => setForm(null)} aria-label="Close">
                <X />
              </button>
            </div>
            <form onSubmit={save}>
              {cfg.fields.map(([key, label, type]) => (
                <label key={key}>
                  {label}
                  {["required", "projects-required", "image-required"].includes(
                    type,
                  )
                    ? " *"
                    : ""}
                  {type === "boolean" ? (
                    <input type="checkbox" checked={!!form[key]} onChange={e=>setForm({...form,[key]:e.target.checked})} style={{width:"auto"}}/>
                  ) : type === "project-stage" ? (
                    <select value={form[key]||"Live"} onChange={e=>setForm({...form,[key]:e.target.value})}>{["Live","Ongoing","Upcoming"].map(x=><option key={x}>{x}</option>)}</select>
                  ) : type === "active" ||
                  type === "category-status" ||
                  type === "published" ||
                  type === "category" ? (
                    <select
                      value={form[key] || ""}
                      onChange={(e) =>
                        setForm({ ...form, [key]: e.target.value })
                      }
                    >
                      {(type === "active"
                        ? active
                        : type === "category-status"
                          ? ["Active", "Inactive"]
                          : type === "published"
                            ? published
                            : [
                                ...new Set(
                                  [
                                    form[key],
                                    ...(lookup.categories || [])
                                      .filter((c) => c.status === "Active")
                                      .map((c) => c.name),
                                  ].filter(Boolean),
                                ),
                              ]
                      ).map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  ) : [
                      "clients",
                      "staff",
                      "projects",
                      "services",
                      "projects-required",
                    ].includes(type) ? (
                    <select
                      required={type === "projects-required"}
                      value={form[key] || ""}
                      onChange={(e) =>
                        setForm({ ...form, [key]: e.target.value })
                      }
                    >
                      <option value="">Select…</option>
                      {(
                        lookup[
                          type === "projects-required" ? "projects" : type
                        ] || []
                      ).map((x) => (
                        <option key={x.id} value={x.id}>
                          {x.name || x.title}
                        </option>
                      ))}
                    </select>
                  ) : type === "textarea" ? (
                    <textarea
                      rows="4"
                      value={form[key] || ""}
                      onChange={(e) =>
                        setForm({ ...form, [key]: e.target.value })
                      }
                    />
                  ) : (
                    <input
                      type={
                        ["email", "url", "date", "number"].includes(type)
                          ? type
                          : "text"
                      }
                      required={["required", "image-required"].includes(type)}
                      value={form[key] ?? ""}
                      onChange={(e) =>
                        setForm({ ...form, [key]: e.target.value })
                      }
                    />
                  )}
                  {type === "category" && (
                    <button
                      type="button"
                      className="inline-category"
                      onClick={addCategory}
                    >
                      ＋ Add a category
                    </button>
                  )}
                </label>
              ))}
              {cfg.fields.some(([k]) => k === "image_url") && (
                <div className="image-field">
                  <label>
                    Upload image to R2
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={busy}
                      onChange={upload}
                    />
                  </label>
                  <small>JPG, PNG or WebP, maximum 5 MB.</small>
                  {form.image_url && (
                    <div>
                      <img src={form.image_url} alt="Selected preview" />
                      <button
                        type="button"
                        className="admin-outline"
                        onClick={() => setForm({ ...form, image_url: "" })}
                      >
                        Remove from form
                      </button>
                    </div>
                  )}
                </div>
              )}
              {error && (
                <p className="admin-error" role="alert">
                  {error}
                </p>
              )}
              <div className="modal-actions">
                <button
                  type="button"
                  className="admin-outline"
                  onClick={() => setForm(null)}
                >
                  Cancel
                </button>
                <button className="admin-primary" disabled={busy}>
                  {busy ? "Saving…" : "Save record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
