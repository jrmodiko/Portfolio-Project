"use client";

import { useState, useEffect, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/components/auth-provider";
import Reveal from "@/app/components/reveal";
import type { Project } from "@/lib/data";
import BgElements from "@/app/components/bg-elements";

type Mode = "list" | "form";
type Tab = "projects" | "messages" | "about";

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  created_at: string;
  read: boolean;
}

interface AboutContent {
  bio: string;
  skills: string[];
  education: Array<{ year: string; school: string; degree: string }>;
  certifications: Array<{ name: string; date: string }>;
}

export default function Admin() {
  const { session, loading: authLoading } = useAuth();
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [tab, setTab] = useState<Tab>("projects");
  const [mode, setMode] = useState<Mode>("list");
  const [editing, setEditing] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const form = {
    title: "",
    summary: "",
    tech: "",
    order: "0",
    imageUrl: "",
    githubUrl: "",
    liveUrl: "",
  };

  const [aboutForm, setAboutForm] = useState<{
    bio: string;
    skills: string[];
    education: Array<{ year: string; school: string; degree: string }>;
    certifications: Array<{ name: string; date: string }>;
  }>({
    bio: "",
    skills: [],
    education: [],
    certifications: [],
  });

  // Temporary inputs for adding new items
  const [newSkill, setNewSkill] = useState("");
  const [newEduYear, setNewEduYear] = useState("");
  const [newEduDegree, setNewEduDegree] = useState("");
  const [newEduSchool, setNewEduSchool] = useState("");
  const [newCertName, setNewCertName] = useState("");
  const [newCertDate, setNewCertDate] = useState("");

  useEffect(() => {
    fetchProjects();
    fetchMessages();
    fetchAboutContent();
  }, []);

  // Redirect unauthenticated users to login. This must run in an effect
  // (not during render) because router.push() triggers a state update, and
  // React forbids updating another component while `Admin` is rendering.
  // We wait until authLoading is false so we don't bounce a logged-in user
  // back to /login before the session has been populated.
  useEffect(() => {
    if (!authLoading && !session) {
      router.replace("/login");
    }
  }, [session, authLoading, router]);

  async function fetchProjects() {
    setLoading(true);
    try {
      const res = await fetch("/api/projects");
      const data = await res.json();
      setProjects(data);
    } catch {
      setError("Failed to load projects.");
    } finally {
      setLoading(false);
    }
  }

  async function fetchMessages() {
    try {
      const res = await fetch("/api/contact-messages");
      const data = await res.json();
      setMessages(data);
    } catch {
      console.error("Failed to load contact messages.");
    }
  }

  async function fetchAboutContent() {
    try {
      const res = await fetch("/api/about");
      const content = await res.json();
      setAboutForm({
        bio: content.bio ?? "",
        skills: typeof content.skills === "string" ? JSON.parse(content.skills) : (Array.isArray(content.skills) ? content.skills : []),
        education: typeof content.education === "string" ? JSON.parse(content.education) : (Array.isArray(content.education) ? content.education : []),
        certifications: typeof content.certifications === "string" ? JSON.parse(content.certifications) : (Array.isArray(content.certifications) ? content.certifications : []),
      });
    } catch {
      console.error("Failed to load about content.");
    }
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    const tech = form.tech
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const links: any[] = [];
    if (form.githubUrl) links.push({ type: "github", url: form.githubUrl });
    if (form.liveUrl) links.push({ type: "live", url: form.liveUrl });
    if (form.imageUrl) links.push({ type: "image", url: form.imageUrl });

    const body = {
      title: form.title,
      summary: form.summary,
      tech_stack: tech.join(","),
      links: links.length > 0 ? links : [],
      "order": parseInt(form.order) || 0,
    };

    try {
      if (editing) {
        await fetch(`/api/projects/${editing.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
      } else {
        await fetch("/api/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
      }
      resetForm();
      setMode("list");
      await fetchProjects();
    } catch {
      setError("Failed to save project.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this project?")) return;
    setLoading(true);
    try {
      await fetch(`/api/projects/${id}`, { method: "DELETE" });
      await fetchProjects();
    } catch {
      setError("Failed to delete project.");
    } finally {
      setLoading(false);
    }
  }

  async function saveAboutContent() {
    setLoading(true);
    try {
      await Promise.all([
        fetch("/api/about", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ key: "bio", value: aboutForm.bio }),
        }),
        fetch("/api/about", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ key: "skills", value: JSON.stringify(aboutForm.skills) }),
        }),
        fetch("/api/about", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ key: "education", value: JSON.stringify(aboutForm.education) }),
        }),
        fetch("/api/about", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ key: "certifications", value: JSON.stringify(aboutForm.certifications) }),
        }),
      ]);

      setError(null);
    } catch {
      setError("Failed to save about content.");
    } finally {
      setLoading(false);
    }
  }

  // ---- Skill helpers ----
  function addSkill() {
    const trimmed = newSkill.trim();
    if (!trimmed || aboutForm.skills.includes(trimmed)) return;
    setAboutForm({ ...aboutForm, skills: [...aboutForm.skills, trimmed] });
    setNewSkill("");
  }

  function removeSkill(skill: string) {
    setAboutForm({
      ...aboutForm,
      skills: aboutForm.skills.filter((s) => s !== skill),
    });
  }

  // ---- Education helpers ----
  function addEducation() {
    if (!newEduYear.trim() || !newEduDegree.trim() || !newEduSchool.trim()) return;
    const entry = { year: newEduYear.trim(), degree: newEduDegree.trim(), school: newEduSchool.trim() };
    setAboutForm({ ...aboutForm, education: [...aboutForm.education, entry] });
    setNewEduYear("");
    setNewEduDegree("");
    setNewEduSchool("");
  }

  function removeEducation(index: number) {
    setAboutForm({
      ...aboutForm,
      education: aboutForm.education.filter((_, i) => i !== index),
    });
  }

  // ---- Certification helpers ----
  function addCertification() {
    if (!newCertName.trim() || !newCertDate.trim()) return;
    const entry = { name: newCertName.trim(), date: newCertDate.trim() };
    setAboutForm({ ...aboutForm, certifications: [...aboutForm.certifications, entry] });
    setNewCertName("");
    setNewCertDate("");
  }

  function removeCertification(index: number) {
    setAboutForm({
      ...aboutForm,
      certifications: aboutForm.certifications.filter((_, i) => i !== index),
    });
  }

  function resetForm() {
    setEditing(null);
    form.title = "";
    form.summary = "";
    form.tech = "";
    form.order = "0";
    form.imageUrl = "";
    form.githubUrl = "";
    form.liveUrl = "";
  }

  if (authLoading || loading) {
    return (
      <main className="flex-1 flex items-center justify-center bg-background">
        <div className="stars" aria-hidden="true" />
        <p className="relative text-muted animate-pulse twinkle">Loading…</p>
      </main>
    );
  }

  if (!session) {
    return null;
  }

  const unreadCount = messages.filter((m) => !m.read).length;

  return (
    <main className="flex-1 relative bg-grid overflow-hidden">
      <BgElements />
      <section className="relative px-4 pt-20 pb-24 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8 animate-fade-in">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                Admin Dashboard
              </h1>
              <p className="mt-2 text-muted">
                Manage your portfolio projects — full CRUD.
              </p>
            </div>
            <Link
              href="/"
              className="rounded-xl glass-modern px-4 py-2 text-sm font-medium text-foreground hover:bg-white/[0.05] transition-colors"
            >
              ← Back to site
            </Link>
          </div>

          {error && (
            <div className="mb-6 rounded-xl glass-modern border border-red-500/30 px-4 py-3 text-sm text-red-400 animate-fade-in">
              {error}
            </div>
          )}

          {/* Tabs */}
          <div className="flex gap-2 mb-8 animate-fade-in">
            <button
              onClick={() => setTab("projects")}
              className={`px-6 py-2 rounded-xl text-sm font-medium transition-all ${
                tab === "projects"
                  ? "bg-primary text-white shadow-glow"
                  : "text-muted hover:text-foreground bg-white/[0.03] hover:bg-white/[0.05]"
              }`}
            >
              Projects ({projects.length})
            </button>
            <button
              onClick={() => setTab("messages")}
              className={`px-6 py-2 rounded-xl text-sm font-medium transition-all ${
                tab === "messages"
                  ? "bg-primary text-white shadow-glow"
                  : `text-muted hover:text-foreground bg-white/[0.03] hover:bg-white/[0.05] ${unreadCount > 0 ? "relative" : ""}`
              }`}
            >
              Messages {unreadCount > 0 ? <span className="ml-1 inline-block px-2 py-0.5 rounded-full bg-red-500 text-[10px] font-bold text-white">{unreadCount}</span> : null}
            </button>
            <button
              onClick={() => setTab("about")}
              className={`px-6 py-2 rounded-xl text-sm font-medium transition-all ${
                tab === "about"
                  ? "bg-primary text-white shadow-glow"
                  : "text-muted hover:text-foreground bg-white/[0.03] hover:bg-white/[0.05]"
              }`}
            >
              About Content
            </button>
          </div>

          {mode === "list" ? (
            tab === "projects" ? (
            <div className="animate-fade-in">
              <div className="flex items-center justify-between mb-4">
                <button
                  onClick={() => setMode("form")}
                  className="btn-cosmic px-4 py-2 text-sm font-semibold text-white shadow-glow hover:opacity-90 transition-all"
                >
                  + Add Project
                </button>
              </div>
              <div className="rounded-xl glass-card overflow-hidden border border-card-border">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-card-border bg-card">
                      <th className="px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider">
                        Title
                      </th>
                      <th className="px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider">
                        Tech
                      </th>
                      <th className="px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.map((p) => (
                      <tr
                        key={p.id}
                        className="border-b border-card-border hover:bg-white/[0.02] transition-colors"
                      >
                        <td className="px-6 py-4 text-foreground font-medium">
                          {p.title}
                        </td>
                        <td className="px-6 py-4 text-muted text-sm">
                          {p.tech.slice(0, 3).join(", ")}
                          {p.tech.length > 3 && ` +${p.tech.length - 3}`}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => {
                              form.title = p.title;
                              form.summary = p.shortDescription;
                              form.tech = p.tech.join(", ");
                              form.order = String(p.order ?? 0);
                              form.imageUrl = p.image ?? "";
                              form.githubUrl = p.githubUrl ?? "";
                              form.liveUrl = p.liveUrl ?? "";
                              setEditing(p);
                              setMode("form");
                            }}
                            className="mr-3 text-xs font-medium text-primary hover:underline"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(p.id)}
                            className="text-xs font-medium text-accent hover:underline"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                    {projects.length === 0 && (
                      <tr>
                        <td colSpan={3} className="px-6 py-8 text-center text-muted">
                          No projects yet. Add one above.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : tab === "messages" ? (
            <div className="animate-fade-in">
              <div className="rounded-xl glass-card overflow-hidden border border-card-border">
                {messages.length === 0 ? (
                  <div className="px-6 py-8 text-center text-muted">
                    No contact messages yet.
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-card-border bg-card">
                        <th className="px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider">
                          From
                        </th>
                        <th className="px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider">
                          Email
                        </th>
                        <th className="px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider">
                          Message
                        </th>
                        <th className="px-6 py-3 text-xs font-semibold text-muted uppercase tracking-wider text-right">
                          Received
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {messages.map((m) => (
                        <tr
                          key={m.id}
                          className={`border-b border-card-border hover:bg-white/[0.02] transition-colors ${
                            !m.read ? "bg-card" : ""
                          }`}
                        >
                          <td className="px-6 py-4 text-foreground font-medium">
                            {m.name}
                          </td>
                          <td className="px-6 py-4 text-muted text-sm">
                            {m.email}
                          </td>
                          <td className="px-6 py-4 text-sm text-muted max-w-xs truncate">
                            {m.message}
                          </td>
                          <td className="px-6 py-4 text-right text-xs text-muted">
                            {new Date(m.created_at).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
              <p className="mt-4 text-center text-xs text-muted">
                {unreadCount > 0
                  ? `${unreadCount} unread message${unreadCount > 1 ? "s" : ""}`
                  : "All messages read."}
              </p>
            </div>
          ) : (
            <div className="animate-fade-in">
              <div className="rounded-xl glass-card overflow-hidden border border-card-border">
                <h2 className="px-6 py-4 mb-6 text-xl font-bold text-foreground border-b border-card-border">
                  About Content
                </h2>
                <form onSubmit={(e) => { e.preventDefault(); saveAboutContent(); }} className="p-6 space-y-8">
                  <div>
                    <label className="block text-xs font-semibold text-muted uppercase tracking-wider mb-2">
                      Bio
                    </label>
                    <textarea
                      value={aboutForm.bio}
                      onChange={(e) => (aboutForm.bio = e.target.value)}
                      className="w-full rounded-xl border border-white/[0.1] bg-white/[0.03] px-4 py-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all glass-modern"
                      rows={8}
                      placeholder="Tell us about yourself..."
                    />
                  </div>
                  {/* Skills */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <label className="block text-xs font-semibold text-muted uppercase tracking-wider">
                        Skills
                      </label>
                      <span className="text-xs font-semibold text-muted uppercase tracking-wider px-3 py-1 rounded-full bg-white/[0.03] border border-white/[0.05]">
                        {aboutForm.skills.length}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {aboutForm.skills.map((skill) => (
                        <div
                          key={skill}
                          className="inline-flex items-center gap-2 rounded-lg border border-white/[0.1] bg-white/[0.03] px-3 py-1.5 text-xs text-foreground"
                        >
                          <span>{skill}</span>
                          <button
                            onClick={() => removeSkill(skill)}
                            className="text-red-400 hover:text-red-300"
                            aria-label={`Remove ${skill}`}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                      {aboutForm.skills.length === 0 && (
                        <span className="text-xs text-muted/50 italic">No skills yet</span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <input
                        value={newSkill}
                        onChange={(e) => setNewSkill(e.target.value)}
                        onKeyPress={(e) => e.key === "Enter" && addSkill()}
                        className="flex-1 rounded-xl border border-white/[0.1] bg-white/[0.03] px-4 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all glass-modern"
                        placeholder="Add a skill…"
                      />
                      <button
                        type="button"
                        onClick={addSkill}
                        disabled={!newSkill.trim() || aboutForm.skills.includes(newSkill.trim())}
                        className="rounded-xl px-4 py-2.5 text-xs font-semibold text-white bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                  {/* Education */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <label className="block text-xs font-semibold text-muted uppercase tracking-wider">
                        Education
                      </label>
                      <span className="text-xs font-semibold text-muted uppercase tracking-wider px-3 py-1 rounded-full bg-white/[0.03] border border-white/[0.05]">
                        {aboutForm.education.length}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {aboutForm.education.map((edu, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-3 rounded-lg border border-white/[0.1] bg-white/[0.03] px-3 py-2"
                        >
                          <span className="w-8 text-xs font-bold text-primary">{edu.year}</span>
                          <div className="flex-1">
                            <p className="text-xs text-foreground font-medium">{edu.degree}</p>
                            <p className="text-[10px] text-muted">{edu.school}</p>
                          </div>
                          <button
                            onClick={() => removeEducation(i)}
                            className="text-red-400 hover:text-red-300"
                            aria-label="Remove education"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                      {aboutForm.education.length === 0 && (
                        <p className="text-xs text-muted/50 italic">No education entries yet</p>
                      )}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                      <input
                        value={newEduYear}
                        onChange={(e) => setNewEduYear(e.target.value)}
                        className="rounded-xl border border-white/[0.1] bg-white/[0.03] px-3 py-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all glass-modern"
                        placeholder="Year"
                      />
                      <input
                        value={newEduDegree}
                        onChange={(e) => setNewEduDegree(e.target.value)}
                        className="rounded-xl border border-white/[0.1] bg-white/[0.03] px-3 py-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all glass-modern"
                        placeholder="Degree"
                      />
                      <input
                        value={newEduSchool}
                        onChange={(e) => setNewEduSchool(e.target.value)}
                        className="rounded-xl border border-white/[0.1] bg-white/[0.03] px-3 py-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all glass-modern"
                        placeholder="School"
                      />
                      <button
                        type="button"
                        onClick={addEducation}
                        disabled={!newEduYear.trim() || !newEduDegree.trim() || !newEduSchool.trim()}
                        className="rounded-xl px-3 py-2.5 text-xs font-semibold text-white bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                  {/* Certifications */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <label className="block text-xs font-semibold text-muted uppercase tracking-wider">
                        Certifications
                      </label>
                      <span className="text-xs font-semibold text-muted uppercase tracking-wider px-3 py-1 rounded-full bg-white/[0.03] border border-white/[0.05]">
                        {aboutForm.certifications.length}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {aboutForm.certifications.map((cert, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-3 rounded-lg border border-white/[0.1] bg-white/[0.03] px-3 py-2"
                        >
                          <div className="flex-1">
                            <p className="text-xs text-foreground font-medium">{cert.name}</p>
                            <p className="text-[10px] text-muted">{cert.date}</p>
                          </div>
                          <button
                            onClick={() => removeCertification(i)}
                            className="text-red-400 hover:text-red-300"
                            aria-label="Remove certification"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                      {aboutForm.certifications.length === 0 && (
                        <p className="text-xs text-muted/50 italic">No certifications yet</p>
                      )}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                      <input
                        value={newCertName}
                        onChange={(e) => setNewCertName(e.target.value)}
                        className="rounded-xl border border-white/[0.1] bg-white/[0.03] px-3 py-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all glass-modern"
                        placeholder="Certification name"
                      />
                      <input
                        value={newCertDate}
                        onChange={(e) => setNewCertDate(e.target.value)}
                        className="rounded-xl border border-white/[0.1] bg-white/[0.03] px-3 py-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all glass-modern"
                        placeholder="Date"
                      />
                      <button
                        type="button"
                        onClick={addCertification}
                        disabled={!newCertName.trim() || !newCertDate.trim()}
                        className="rounded-xl px-3 py-2.5 text-xs font-semibold text-white bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                  <div className="flex justify-end pt-4">
                    <button
                      type="submit"
                      className="btn-cosmic rounded-xl px-5 py-2 text-sm font-semibold text-white shadow-glow disabled:opacity-50"
                      disabled={loading}
                    >
                      {loading ? "Saving…" : "Save About Content"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )) : (
            <div className="max-w-xl animate-fade-in">
              <h2 className="text-2xl font-bold text-foreground mb-6">
                {editing ? "Edit Project" : "Add Project"}
              </h2>
              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label
                    className="block text-xs font-semibold text-muted uppercase tracking-wider mb-1.5"
                  >
                    Title
                  </label>
                  <input
                    className="w-full rounded-xl border border-white/[0.1] bg-white/[0.03] px-4 py-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all glass-modern"
                    value={form.title}
                    onChange={(e) => (form.title = e.target.value)}
                    required
                    placeholder="e.g. Portfolio Site"
                  />
                </div>
                <div>
                  <label
                    className="block text-xs font-semibold text-muted uppercase tracking-wider mb-1.5"
                  >
                    Summary
                  </label>
                  <input
                    className="w-full rounded-xl border border-white/[0.1] bg-white/[0.03] px-4 py-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all glass-modern"
                    value={form.summary}
                    onChange={(e) => (form.summary = e.target.value)}
                    required
                    placeholder="e.g. Modern portfolio with admin CRUD"
                  />
                </div>
                <div>
                  <label
                    className="block text-xs font-semibold text-muted uppercase tracking-wider mb-1.5"
                  >
                    Order (display position)
                  </label>
                  <input
                    type="number"
                    className="w-full rounded-xl border border-white/[0.1] bg-white/[0.03] px-4 py-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all glass-modern"
                    value={form.order}
                    onChange={(e) => (form.order = e.target.value)}
                    placeholder="0"
                  />
                </div>
                <div>
                  <label
                    className="block text-xs font-semibold text-muted uppercase tracking-wider mb-1.5"
                  >
                    Image URL
                  </label>
                  <input
                    className="w-full rounded-xl border border-white/[0.1] bg-white/[0.03] px-4 py-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all glass-modern"
                    value={form.imageUrl}
                    onChange={(e) => (form.imageUrl = e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                  />
                </div>
                <div>
                  <label
                    className="block text-xs font-semibold text-muted uppercase tracking-wider mb-1.5"
                  >
                    Tech (comma separated)
                  </label>
                  <input
                    className="w-full rounded-xl border border-white/[0.1] bg-white/[0.03] px-4 py-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all glass-modern"
                    value={form.tech}
                    onChange={(e) => (form.tech = e.target.value)}
                    placeholder="e.g. Next.js, Tailwind, TypeScript"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label
                      className="block text-xs font-semibold text-muted uppercase tracking-wider mb-1.5"
                    >
                      GitHub URL
                    </label>
                    <input
                      className="w-full rounded-xl border border-white/[0.1] bg-white/[0.03] px-4 py-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all glass-modern"
                      value={form.githubUrl}
                      onChange={(e) => (form.githubUrl = e.target.value)}
                      placeholder="https://github.com/..."
                    />
                  </div>
                  <div>
                    <label
                      className="block text-xs font-semibold text-muted uppercase tracking-wider mb-1.5"
                    >
                      Live URL
                    </label>
                    <input
                      className="w-full rounded-xl border border-white/[0.1] bg-white/[0.03] px-4 py-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all glass-modern"
                      value={form.liveUrl}
                      onChange={(e) => (form.liveUrl = e.target.value)}
                      placeholder="https://..."
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      resetForm();
                      setMode("list");
                    }}
                    className="glass-modern rounded-xl px-4 py-2 text-sm font-medium text-muted transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-cosmic rounded-xl px-5 py-2 text-sm font-semibold text-white shadow-glow disabled:opacity-50"
                    disabled={loading}
                  >
                    {loading ? "Saving…" : editing ? "Update" : "Create"}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

