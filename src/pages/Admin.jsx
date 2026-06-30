import { useState, useEffect } from "react";
import {
  getSubjects, addSubject, updateSubject, deleteSubject,
  slugify, uid,
} from "../utils/storage";

const BRANCHES = ["Computer Science and Engineering","Mathematics and Computing","Electronics and Communication Engineering","Electrical Engineering","Chemical Engineering","Engineering Physics","Mechanical Engineering","Civil Engineering","Material Science and Engineering"];
const SEMESTERS = ["1","2","3","4","5","6","7","8"];
const EMOJIS = ["💻","🧮","🔈","⚡️","🧪","🔭","🔧","👷🏻","🌋"];

// ── Reusable tiny components ──────────────────────────────────
function Badge({ children, color = "emerald" }) {
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full font-medium bg-${color}-100 text-${color}-700`}>
      {children}
    </span>
  );
}

function SectionCard({ title, children }) {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
      <h3 className="text-lg font-bold mb-4 text-gray-800">{title}</h3>
      {children}
    </div>
  );
}

function InputRow({ label, children }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</label>
      {children}
    </div>
  );
}

const inputCls = "border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400";

// ── Main Admin Component ──────────────────────────────────────
function Admin() {
  // View: "list" | "add" | "manage"
  const [view, setView]                   = useState("list");
  const [subjects, setSubjects]           = useState([]);
  const [selectedSubject, setSelected]    = useState(null);
  const [toast, setToast]                 = useState("");

  // Add-subject form
  const [form, setForm] = useState({
    name: "", code: "", branch: "Computer Science and Engineering", semester: "1", emoji: "💻",
  });

  // Manage-subject sub-states
  const [chapterInput, setChapterInput]   = useState("");
  const [activeSection, setActiveSection] = useState("chapters"); // chapters | books | pyqs | practicals | chapterRes
  const [resourceForm, setResourceForm]   = useState({ title: "", url: "", author: "", year: "", chapterId: "" });
  const [chapterResType, setChapterResType] = useState("notes"); // notes | videos | practice | cheatsheet

  // ── helpers ──────────────────────────────
  const reload = async () => {
    const list = await getSubjects();
    setSubjects(list);
    if (selectedSubject) {
      const refreshed = list.find((s) => s.id === selectedSubject.id);
      setSelected(refreshed || null);
    }
  };

  useEffect(() => { reload(); }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const resetResourceForm = () =>
    setResourceForm({ title: "", url: "", author: "", year: "", chapterId: "" });

  // ── Add subject ───────────────────────────
  const handleAddSubject = async () => {
    if (!form.name.trim() || !form.code.trim()) {
      showToast("⚠️ Subject name and code are required.");
      return;
    }
    const id = slugify(`${form.branch}-${form.semester}-${form.name}`);
    if (subjects.find((s) => s.id === id)) {
      showToast("⚠️ A subject with this name already exists for this branch & semester.");
      return;
    }
    const newSubject = {
      id,
      name: form.name.trim(),
      code: form.code.trim().toUpperCase(),
      branch: form.branch,
      semester: form.semester,
      emoji: form.emoji,
      chapters: [],
      books: [],
      pyqs: [],
      practicals: [],
      createdAt: new Date().toISOString(),
    };
    try {
      await addSubject(newSubject);
      await reload();
      setForm({ name: "", code: "", branch: "Computer Science and Engineering", semester: "1", emoji: "💻" });
      showToast("✅ Subject added successfully!");
      setView("list");
    } catch (err) {
      showToast("❌ Failed to add subject.");
    }
  };

  // ── Add chapter ───────────────────────────
  const handleAddChapter = async () => {
    if (!chapterInput.trim()) return;
    const updated = {
      ...selectedSubject,
      chapters: [
        ...selectedSubject.chapters,
        { id: slugify(chapterInput), name: chapterInput.trim(), notes: [], videos: [], practice: [], cheatsheet: [] },
      ],
    };
    try {
      await updateSubject(selectedSubject.id, updated);
      setChapterInput("");
      await reload();
      showToast("✅ Chapter added!");
    } catch (err) {
      showToast("❌ Failed to add chapter.");
    }
  };

  const handleDeleteChapter = async (chId) => {
    const updated = { ...selectedSubject, chapters: selectedSubject.chapters.filter((c) => c.id !== chId) };
    try {
      await updateSubject(selectedSubject.id, updated);
      await reload();
      showToast("🗑️ Chapter deleted.");
    } catch (err) {
      showToast("❌ Failed to delete chapter.");
    }
  };

  // ── Add resource (books / pyqs / practicals) ──
  const handleAddSubjectResource = async (type) => {
    if (!resourceForm.title.trim() || !resourceForm.url.trim()) {
      showToast("⚠️ Title and URL are required.");
      return;
    }
    const item = { id: uid(), title: resourceForm.title.trim(), url: resourceForm.url.trim() };
    if (type === "books") item.author = resourceForm.author.trim();
    if (type === "pyqs")  item.year   = resourceForm.year.trim();
    const updated = { ...selectedSubject, [type]: [...(selectedSubject[type] || []), item] };
    try {
      await updateSubject(selectedSubject.id, updated);
      resetResourceForm();
      await reload();
      showToast("✅ Resource added!");
    } catch (err) {
      showToast("❌ Failed to add resource.");
    }
  };

  const handleDeleteSubjectResource = async (type, id) => {
    const updated = { ...selectedSubject, [type]: selectedSubject[type].filter((r) => r.id !== id) };
    try {
      await updateSubject(selectedSubject.id, updated);
      await reload();
      showToast("🗑️ Resource deleted.");
    } catch (err) {
      showToast("❌ Failed to delete resource.");
    }
  };

  // ── Add chapter resource (notes / videos / practice / cheatsheet) ──
  const handleAddChapterResource = async () => {
    if (!resourceForm.chapterId || !resourceForm.title.trim() || !resourceForm.url.trim()) {
      showToast("⚠️ Select a chapter, and enter title + URL.");
      return;
    }
    const item = { id: uid(), title: resourceForm.title.trim(), url: resourceForm.url.trim() };
    const updated = {
      ...selectedSubject,
      chapters: selectedSubject.chapters.map((ch) =>
        ch.id === resourceForm.chapterId
          ? { ...ch, [chapterResType]: [...(ch[chapterResType] || []), item] }
          : ch
      ),
    };
    try {
      await updateSubject(selectedSubject.id, updated);
      resetResourceForm();
      await reload();
      showToast("✅ Chapter resource added!");
    } catch (err) {
      showToast("❌ Failed to add chapter resource.");
    }
  };

  const handleDeleteChapterResource = async (chId, type, resId) => {
    const updated = {
      ...selectedSubject,
      chapters: selectedSubject.chapters.map((ch) =>
        ch.id === chId ? { ...ch, [type]: ch[type].filter((r) => r.id !== resId) } : ch
      ),
    };
    try {
      await updateSubject(selectedSubject.id, updated);
      await reload();
      showToast("🗑️ Resource deleted.");
    } catch (err) {
      showToast("❌ Failed to delete resource.");
    }
  };

  // ── Delete subject ────────────────────────
  const handleDeleteSubject = async (id) => {
    if (!window.confirm("Delete this subject and all its resources?")) return;
    try {
      await deleteSubject(id);
      await reload();
      showToast("🗑️ Subject deleted.");
    } catch (err) {
      showToast("❌ Failed to delete subject.");
    }
  };

  // ── Open manage view ──────────────────────
  const openManage = (subject) => {
    setSelected(subject);
    setActiveSection("chapters");
    setView("manage");
  };

  // ──────────────────────────────────────────
  //  RENDER (Rest of the render is untouched)
  // ──────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-50">

      {/* Toast */}
      {toast && (
        <div className="fixed top-20 right-6 z-50 bg-gray-900 text-white text-sm px-5 py-3 rounded-xl shadow-xl transition">
          {toast}
        </div>
      )}

      {/* Page Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-5">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">⚙️ Admin Panel</h1>
            <p className="text-sm text-gray-500 mt-0.5">Manage all academic resources for NIT Hamirpur</p>
          </div>
          <div className="flex gap-3">
            {view !== "list" && (
              <button
                onClick={() => { setView("list"); setSelected(null); }}
                className="text-sm text-gray-500 hover:text-gray-800 border border-gray-200 px-4 py-2 rounded-lg transition"
              >
                ← Back to Subjects
              </button>
            )}
            {view === "list" && (
              <button
                onClick={() => setView("add")}
                className="bg-emerald-700 text-white text-sm font-semibold px-5 py-2 rounded-xl hover:bg-emerald-800 transition"
              >
                + Add Subject
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">

        {/* VIEW: SUBJECTS LIST */}
        {view === "list" && (
          <>
            {subjects.length === 0 ? (
              <div className="text-center py-24">
                <p className="text-6xl mb-4">📭</p>
                <h3 className="text-lg font-semibold text-gray-600">No subjects yet</h3>
                <p className="text-gray-400 text-sm mt-1">Click "+ Add Subject" to get started.</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {subjects.map((s) => (
                  <div key={s.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition">
                    <div className="flex items-start justify-between mb-3">
                      <span className="text-3xl">{s.emoji}</span>
                      <button
                        onClick={() => handleDeleteSubject(s.id)}
                        className="text-red-400 hover:text-red-600 text-xs transition"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                    <h3 className="font-bold text-gray-800 text-base">{s.name}</h3>
                    <p className="text-xs text-gray-400 font-mono mt-0.5">{s.code}</p>
                    <div className="flex gap-2 mt-2 flex-wrap">
                      <Badge color="emerald">{s.branch}</Badge>
                      <Badge color="slate">Sem {s.semester}</Badge>
                    </div>
                    <div className="flex gap-3 text-xs text-gray-400 mt-3">
                      <span>📖 {s.chapters?.length || 0} ch</span>
                      <span>📚 {s.books?.length || 0} bk</span>
                      <span>📝 {s.pyqs?.length || 0} pyq</span>
                    </div>
                    <button
                      onClick={() => openManage(s)}
                      className="mt-4 w-full bg-emerald-50 text-emerald-700 text-sm font-semibold py-2 rounded-lg hover:bg-emerald-100 transition"
                    >
                      Manage →
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* VIEW: ADD SUBJECT */}
        {view === "add" && (
          <div className="max-w-2xl">
            <SectionCard title="➕ Add New Subject">
              <div className="grid sm:grid-cols-2 gap-4">

                <div className="sm:col-span-2">
                  <InputRow label="Subject Name">
                    <input className={inputCls} placeholder="e.g. Data Structures"
                      value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  </InputRow>
                </div>

                <InputRow label="Subject Code">
                  <input className={inputCls} placeholder="e.g. CS-214"
                    value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
                </InputRow>

                <InputRow label="Branch">
                  <select className={inputCls} value={form.branch}
                    onChange={(e) => setForm({ ...form, branch: e.target.value })}>
                    {BRANCHES.map((b) => <option key={b} value={b}>{b}</option>)}
                  </select>
                </InputRow>

                <InputRow label="Semester">
                  <select className={inputCls} value={form.semester}
                    onChange={(e) => setForm({ ...form, semester: e.target.value })}>
                    {SEMESTERS.map((s) => <option key={s} value={s}>Semester {s}</option>)}
                  </select>
                </InputRow>

                <InputRow label="Icon Emoji">
                  <div className="flex flex-wrap gap-2">
                    {EMOJIS.map((e) => (
                      <button key={e} type="button" onClick={() => setForm({ ...form, emoji: e })}
                        className={`text-2xl p-1.5 rounded-lg transition ${form.emoji === e ? "bg-emerald-100 ring-2 ring-emerald-500" : "hover:bg-gray-100"}`}>
                        {e}
                      </button>
                    ))}
                  </div>
                </InputRow>

              </div>

              <div className="flex gap-3 mt-6">
                <button onClick={handleAddSubject}
                  className="bg-emerald-700 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-emerald-800 transition">
                  ✅ Create Subject
                </button>
                <button onClick={() => setView("list")}
                  className="text-gray-500 border border-gray-200 px-6 py-2.5 rounded-xl text-sm hover:bg-gray-50 transition">
                  Cancel
                </button>
              </div>
            </SectionCard>
          </div>
        )}

        {/* VIEW: MANAGE SUBJECT */}
        {view === "manage" && selectedSubject && (
          <div>
            {/* Subject header */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm mb-6">
              <div className="flex items-center gap-4">
                <span className="text-5xl">{selectedSubject.emoji}</span>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{selectedSubject.name}</h2>
                  <p className="text-gray-400 font-mono text-sm">{selectedSubject.code}</p>
                  <div className="flex gap-2 mt-1">
                    <Badge color="emerald">{selectedSubject.branch}</Badge>
                    <Badge color="slate">Sem {selectedSubject.semester}</Badge>
                  </div>
                </div>
              </div>
            </div>

            {/* Section tabs */}
            <div className="flex flex-wrap gap-2 mb-6">
              {[
                { id: "chapters",   label: "📖 Chapters" },
                { id: "books",      label: "📚 Books" },
                { id: "pyqs",       label: "📝 PYQs" },
                { id: "practicals", label: "🧪 Practicals" },
                { id: "chapterRes", label: "🎯 Chapter Resources" },
              ].map((tab) => (
                <button key={tab.id} onClick={() => setActiveSection(tab.id)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
                    activeSection === tab.id
                      ? "bg-emerald-700 text-white"
                      : "bg-white border border-gray-200 text-gray-600 hover:border-emerald-400"
                  }`}>
                  {tab.label}
                </button>
              ))}
            </div>

            {/* CHAPTERS */}
            {activeSection === "chapters" && (
              <SectionCard title="📖 Chapters">
                <div className="flex gap-2 mb-5">
                  <input className={`${inputCls} flex-1`} placeholder="Chapter name, e.g. Arrays"
                    value={chapterInput}
                    onChange={(e) => setChapterInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAddChapter()} />
                  <button onClick={handleAddChapter}
                    className="bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-emerald-800 transition">
                    Add
                  </button>
                </div>

                {selectedSubject.chapters.length === 0 ? (
                  <p className="text-gray-400 text-sm">No chapters yet. Add the first one above.</p>
                ) : (
                  <div className="space-y-2">
                    {selectedSubject.chapters.map((ch, i) => (
                      <div key={ch.id} className="flex items-center justify-between bg-slate-50 rounded-xl px-4 py-3">
                        <span className="text-sm font-medium text-gray-700">{i + 1}. {ch.name}</span>
                        <button onClick={() => handleDeleteChapter(ch.id)}
                          className="text-red-400 hover:text-red-600 text-xs transition">
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </SectionCard>
            )}

            {/* BOOKS */}
            {activeSection === "books" && (
              <SectionCard title="📚 Books">
                <div className="grid sm:grid-cols-3 gap-3 mb-4">
                  <input className={inputCls} placeholder="Title" value={resourceForm.title}
                    onChange={(e) => setResourceForm({ ...resourceForm, title: e.target.value })} />
                  <input className={inputCls} placeholder="Author (optional)" value={resourceForm.author}
                    onChange={(e) => setResourceForm({ ...resourceForm, author: e.target.value })} />
                  <input className={inputCls} placeholder="URL (Drive / PDF link)" value={resourceForm.url}
                    onChange={(e) => setResourceForm({ ...resourceForm, url: e.target.value })} />
                </div>
                <button onClick={() => handleAddSubjectResource("books")}
                  className="bg-emerald-700 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-emerald-800 transition mb-5">
                  + Add Book
                </button>
                <ResourceList items={selectedSubject.books} onDelete={(id) => handleDeleteSubjectResource("books", id)}
                  renderExtra={(item) => item.author && <span className="text-gray-400"> by {item.author}</span>} />
              </SectionCard>
            )}

            {/* PYQs */}
            {activeSection === "pyqs" && (
              <SectionCard title="📝 Previous Year Questions">
                <div className="grid sm:grid-cols-3 gap-3 mb-4">
                  <input className={inputCls} placeholder="Title, e.g. End Sem 2023" value={resourceForm.title}
                    onChange={(e) => setResourceForm({ ...resourceForm, title: e.target.value })} />
                  <input className={inputCls} placeholder="Year, e.g. 2023" value={resourceForm.year}
                    onChange={(e) => setResourceForm({ ...resourceForm, year: e.target.value })} />
                  <input className={inputCls} placeholder="URL (Drive / PDF link)" value={resourceForm.url}
                    onChange={(e) => setResourceForm({ ...resourceForm, url: e.target.value })} />
                </div>
                <button onClick={() => handleAddSubjectResource("pyqs")}
                  className="bg-emerald-700 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-emerald-800 transition mb-5">
                  + Add PYQ
                </button>
                <ResourceList items={selectedSubject.pyqs} onDelete={(id) => handleDeleteSubjectResource("pyqs", id)}
                  renderExtra={(item) => item.year && <span className="text-gray-400"> • {item.year}</span>} />
              </SectionCard>
            )}

            {/* PRACTICALS */}
            {activeSection === "practicals" && (
              <SectionCard title="🧪 Practical Files">
                <div className="grid sm:grid-cols-2 gap-3 mb-4">
                  <input className={inputCls} placeholder="Title, e.g. Lab Manual Unit 1" value={resourceForm.title}
                    onChange={(e) => setResourceForm({ ...resourceForm, title: e.target.value })} />
                  <input className={inputCls} placeholder="URL (Drive / PDF link)" value={resourceForm.url}
                    onChange={(e) => setResourceForm({ ...resourceForm, url: e.target.value })} />
                </div>
                <button onClick={() => handleAddSubjectResource("practicals")}
                  className="bg-emerald-700 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-emerald-800 transition mb-5">
                  + Add Practical
                </button>
                <ResourceList items={selectedSubject.practicals}
                  onDelete={(id) => handleDeleteSubjectResource("practicals", id)} />
              </SectionCard>
            )}

            {/* CHAPTER RESOURCES */}
            {activeSection === "chapterRes" && (
              <SectionCard title="🎯 Chapter Resources (Notes, Videos, Practice)">
                {selectedSubject.chapters.length === 0 ? (
                  <p className="text-gray-400 text-sm">Add chapters first from the Chapters tab.</p>
                ) : (
                  <>
                    {/* Form */}
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
                      <select className={inputCls} value={resourceForm.chapterId}
                        onChange={(e) => setResourceForm({ ...resourceForm, chapterId: e.target.value })}>
                        <option value="">Select Chapter</option>
                        {selectedSubject.chapters.map((ch) => (
                          <option key={ch.id} value={ch.id}>{ch.name}</option>
                        ))}
                      </select>
                      <select className={inputCls} value={chapterResType}
                        onChange={(e) => setChapterResType(e.target.value)}>
                        <option value="notes">📄 Notes</option>
                        <option value="videos">🎥 YouTube / Video</option>
                        <option value="practice">💻 Practice Problems</option>
                        <option value="cheatsheet">📝 Cheat Sheet</option>
                      </select>
                      <input className={inputCls} placeholder="Title" value={resourceForm.title}
                        onChange={(e) => setResourceForm({ ...resourceForm, title: e.target.value })} />
                      <input className={inputCls} placeholder="URL" value={resourceForm.url}
                        onChange={(e) => setResourceForm({ ...resourceForm, url: e.target.value })} />
                    </div>
                    <button onClick={handleAddChapterResource}
                      className="bg-emerald-700 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-emerald-800 transition mb-6">
                      + Add Resource
                    </button>

                    {/* View all chapters with their resources */}
                    <div className="space-y-4">
                      {selectedSubject.chapters.map((ch) => {
                        const total = (ch.notes?.length || 0) + (ch.videos?.length || 0) +
                          (ch.practice?.length || 0) + (ch.cheatsheet?.length || 0);
                        return (
                          <div key={ch.id} className="bg-slate-50 rounded-xl p-4">
                            <p className="font-semibold text-gray-800 mb-2">
                              {ch.name}
                              <span className="ml-2 text-xs text-gray-400">{total} resource{total !== 1 ? "s" : ""}</span>
                            </p>
                            {[
                              { key: "notes",      label: "📄 Notes" },
                              { key: "videos",     label: "🎥 Videos" },
                              { key: "practice",   label: "💻 Practice" },
                              { key: "cheatsheet", label: "📝 Cheat Sheet" },
                            ].map(({ key, label }) =>
                              ch[key]?.length > 0 && (
                                <div key={key} className="mb-2">
                                  <p className="text-xs text-gray-400 mb-1">{label}</p>
                                  {ch[key].map((r) => (
                                    <div key={r.id} className="flex items-center justify-between bg-white rounded-lg px-3 py-2 mb-1 text-sm">
                                      <a href={r.url} target="_blank" rel="noreferrer"
                                        className="text-emerald-700 hover:underline truncate max-w-xs">
                                        🔗 {r.title}
                                      </a>
                                      <button onClick={() => handleDeleteChapterResource(ch.id, key, r.id)}
                                        className="text-red-400 hover:text-red-600 text-xs ml-4 shrink-0">
                                        Remove
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </SectionCard>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Resource list (reused across sections) ────
function ResourceList({ items = [], onDelete, renderExtra }) {
  if (items.length === 0)
    return <p className="text-gray-400 text-sm">Nothing added yet.</p>;
  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div key={item.id} className="flex items-center justify-between bg-slate-50 rounded-xl px-4 py-3">
          <div className="text-sm">
            <a href={item.url} target="_blank" rel="noreferrer"
              className="text-emerald-700 font-medium hover:underline">
              🔗 {item.title}
            </a>
            {renderExtra?.(item)}
          </div>
          <button onClick={() => onDelete(item.id)}
            className="text-red-400 hover:text-red-600 text-xs ml-4 shrink-0 transition">
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}

export default Admin;