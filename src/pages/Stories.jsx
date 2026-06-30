import { useState, useEffect } from "react";
import { db } from "../firebase";
import { 
  collection, 
  addDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  doc, 
  orderBy, 
  query 
} from "firebase/firestore";

// ── Constants ──────────────────────────────────────────────────
const CATEGORIES = [
  "Campus Life", "Placement Experience", "Internship Guide",
  "Club & Society", "Freshers Guide", "Exam Tips", "Hostel Life",
  "Tech & Coding", "Travel & Trips", "Personal Growth",
];

const CATEGORY_EMOJIS = {
  "Campus Life": "🏫", "Placement Experience": "💼", "Internship Guide": "🧑‍💻",
  "Club & Society": "🎭", "Freshers Guide": "🌱", "Exam Tips": "📝",
  "Hostel Life": "🏠", "Tech & Coding": "💻", "Travel & Trips": "🏔️",
  "Personal Growth": "🌟",
};

const EMPTY_FORM = {
  title: "", category: "Campus Life", author: "",
  content: "", tags: "",
};

// ══════════════════════════════════════════════════════════════
//  Main Component
// ══════════════════════════════════════════════════════════════
function Stories() {
  const [stories,    setStories]    = useState([]);
  const [filter,     setFilter]     = useState("All");
  const [search,     setSearch]     = useState("");
  const [showModal,  setShowModal]  = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [form,       setForm]       = useState(EMPTY_FORM);
  const [errors,     setErrors]     = useState({});
  const [toast,      setToast]      = useState("");
  const [loading,    setLoading]    = useState(true);

  // Fetch stories from Firestore on mount
  const fetchStories = async () => {
    try {
      setLoading(true);
      const storiesQuery = query(collection(db, "stories"), orderBy("postedAt", "desc"));
      const querySnapshot = await getDocs(storiesQuery);
      const storiesList = [];
      querySnapshot.forEach((doc) => {
        storiesList.push({ id: doc.id, ...doc.data() });
      });
      setStories(storiesList);
    } catch (error) {
      console.error("Error fetching stories: ", error);
      showToast("❌ Failed to load stories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStories();
  }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  // ── Filtered list ─────────────────────────────────────────────
  const filtered = stories.filter((s) => {
    const matchCat = filter === "All" || s.category === filter;
    const matchSearch = !search ||
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.author.toLowerCase().includes(search.toLowerCase()) ||
      s.content.toLowerCase().includes(search.toLowerCase()) ||
      (s.tags || []).some((t) => t.toLowerCase().includes(search.toLowerCase()));
    return matchCat && matchSearch;
  });

  // ── Validation ────────────────────────────────────────────────
  const validate = () => {
    const e = {};
    if (!form.title.trim())   e.title   = "Required";
    if (!form.author.trim())  e.author  = "Required";
    if (!form.content.trim()) e.content = "Required";
    if (form.content.trim().length < 50) e.content = "Write at least 50 characters";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // ── Submit ────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!validate()) return;
    const tags = form.tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
      
    const newStory = {
      title: form.title.trim(),
      category: form.category,
      author: form.author.trim(),
      content: form.content.trim(),
      tags,
      likes: 0,
      postedAt: new Date().toISOString(),
    };

    try {
      await addDoc(collection(db, "stories"), newStory);
      setForm(EMPTY_FORM);
      setErrors({});
      setShowModal(false);
      showToast("✅ Story published!");
      fetchStories(); // Refresh list
    } catch (error) {
      console.error("Error writing story to Firestore: ", error);
      showToast("❌ Failed to publish story.");
    }
  };

  // ── Like ──────────────────────────────────────────────────────
  const handleLike = async (id, currentLikes) => {
    try {
      const storyRef = doc(db, "stories", id);
      await updateDoc(storyRef, {
        likes: (currentLikes || 0) + 1
      });
      // Update locally for instant feedback
      setStories(stories.map((s) =>
        s.id === id ? { ...s, likes: (s.likes || 0) + 1 } : s
      ));
    } catch (error) {
      console.error("Error liking story: ", error);
    }
  };

  // ── Delete ────────────────────────────────────────────────────
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this story?")) return;
    try {
      await deleteDoc(doc(db, "stories", id));
      setStories(stories.filter((s) => s.id !== id));
      showToast("🗑️ Story deleted.");
    } catch (error) {
      console.error("Error deleting story: ", error);
      showToast("❌ Failed to delete story.");
    }
  };

  // ── Helpers ───────────────────────────────────────────────────
  const formatDate = (d) => {
    if (!d) return "";
    return new Date(d).toLocaleDateString("en-IN", {
      day: "numeric", month: "short", year: "numeric",
    });
  };

  const readTime = (content) => {
    const words = content.split(/\s+/).length;
    return Math.max(1, Math.ceil(words / 200));
  };

  const inputCls = (field) =>
    `border rounded-xl px-3 py-2.5 text-sm w-full outline-none transition focus:ring-2 focus:ring-emerald-400 ${
      errors[field] ? "border-rose-400 bg-rose-50" : "border-gray-200"
    }`;

  // ══════════════════════════════════════════════════════════════
  return (
    <div>

      {/* Toast */}
      {toast && (
        <div className="fixed top-20 right-6 z-50 bg-gray-900 text-white text-sm px-5 py-3 rounded-xl shadow-xl">
          {toast}
        </div>
      )}

      {/* ── Hero ───────────────────────────────────────────────── */}
      <div className="bg-emerald-700 text-white py-10">
        <div className="max-w-5xl mx-auto px-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold">✍️ Stories &amp; Blogs</h1>
            <p className="mt-2 text-emerald-100">
              Experiences, guides, and campus tales from NIT Hamirpur students
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="bg-white text-emerald-700 font-bold px-6 py-3 rounded-xl hover:bg-emerald-50 transition shadow text-sm shrink-0"
          >
            + Write a Story
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">

        {/* ── Search ────────────────────────────────────────────── */}
        <input
          type="text"
          placeholder="🔍  Search stories, authors, tags..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-md border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-400 mb-5"
        />

        {/* ── Category Filter ───────────────────────────────────── */}
        <div className="flex flex-wrap gap-2 mb-8">
          <button
            onClick={() => setFilter("All")}
            className={`px-4 py-2 rounded-full text-xs font-semibold border transition ${
              filter === "All"
                ? "bg-emerald-700 text-white border-emerald-700"
                : "bg-white text-gray-500 border-gray-200 hover:border-emerald-400"
            }`}
          >
            All
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`flex items-center gap-1 px-4 py-2 rounded-full text-xs font-semibold border transition ${
                filter === cat
                  ? "bg-emerald-700 text-white border-emerald-700"
                  : "bg-white text-gray-500 border-gray-200 hover:border-emerald-400"
              }`}
            >
              <span>{CATEGORY_EMOJIS[cat]}</span>
              <span>{cat}</span>
            </button>
          ))}
        </div>

        {/* ── Stories List ───────────────────────────────────────── */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-emerald-700 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-6xl mb-4">📝</p>
            <h3 className="text-xl font-semibold text-gray-600">
              {stories.length === 0 ? "No stories yet" : "No matching stories"}
            </h3>
            <p className="text-gray-400 text-sm mt-2">
              {stories.length === 0
                ? "Be the first to share your NIT Hamirpur experience!"
                : "Try changing the category or search term."}
            </p>
            {stories.length === 0 && (
              <button
                onClick={() => setShowModal(true)}
                className="mt-5 bg-emerald-700 text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-emerald-800 transition"
              >
                + Write a Story
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {filtered.map((story) => {
              const isExpanded = expandedId === story.id;
              const isLong = story.content.length > 300;

              return (
                <article
                  key={story.id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all duration-200"
                >
                  {/* Category strip */}
                  <div className="h-1 bg-emerald-500" />

                  <div className="p-6">

                    {/* Header */}
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3">
                        {/* Avatar */}
                        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-sm shrink-0">
                          {story.author.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-800">{story.author}</p>
                          <div className="flex items-center gap-2 text-xs text-gray-400">
                            <span>{formatDate(story.postedAt)}</span>
                            <span>·</span>
                            <span>{readTime(story.content)} min read</span>
                          </div>
                        </div>
                      </div>

                      {/* Category badge */}
                      <span className="text-xs font-medium bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full shrink-0">
                        {CATEGORY_EMOJIS[story.category]} {story.category}
                      </span>
                    </div>

                    {/* Title */}
                    <h2 className="text-xl font-bold text-gray-900 mb-3 leading-snug">
                      {story.title}
                    </h2>

                    {/* Content */}
                    <div className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                      {isLong && !isExpanded
                        ? story.content.slice(0, 300) + "..."
                        : story.content}
                    </div>

                    {isLong && (
                      <button
                        onClick={() => setExpandedId(isExpanded ? null : story.id)}
                        className="mt-2 text-emerald-700 text-sm font-semibold hover:underline"
                      >
                        {isExpanded ? "Show less ↑" : "Read more →"}
                      </button>
                    )}

                    {/* Tags */}
                    {story.tags && story.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-4">
                        {story.tags.map((tag, i) => (
                          <span
                            key={i}
                            className="text-xs bg-gray-100 text-gray-500 px-2.5 py-1 rounded-full"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center gap-5 mt-5 pt-4 border-t border-gray-100">
                      <button
                        onClick={() => handleLike(story.id, story.likes)}
                        className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-rose-500 transition"
                      >
                        <span className="text-lg">❤️</span>
                        <span className="font-medium">{story.likes || 0}</span>
                      </button>

                      <button
                        onClick={() => setExpandedId(isExpanded ? null : story.id)}
                        className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-emerald-600 transition"
                      >
                        <span className="text-lg">💬</span>
                        <span className="font-medium">Read</span>
                      </button>

                      <button
                        onClick={() => handleDelete(story.id)}
                        className="ml-auto text-xs text-gray-300 hover:text-red-400 transition"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* MODAL — Write a Story */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowModal(false)}
          />

          {/* Modal */}
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">

            {/* Header */}
            <div className="sticky top-0 bg-white px-6 pt-6 pb-4 border-b border-gray-100 flex items-center justify-between z-10">
              <h2 className="text-xl font-bold text-gray-900">✍️ Write a Story</h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-700 text-2xl leading-none"
              >
                ×
              </button>
            </div>

            <div className="px-6 py-5 space-y-4">

              {/* Title */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">
                  Title *
                </label>
                <input
                  className={inputCls("title")}
                  placeholder="Give your story a catchy title..."
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
                {errors.title && <p className="text-xs text-rose-500 mt-1">{errors.title}</p>}
              </div>

              {/* Author + Category */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">
                    Your Name *
                  </label>
                  <input
                    className={inputCls("author")}
                    placeholder="Full name"
                    value={form.author}
                    onChange={(e) => setForm({ ...form, author: e.target.value })}
                  />
                  {errors.author && <p className="text-xs text-rose-500 mt-1">{errors.author}</p>}
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">
                    Category *
                  </label>
                  <select
                    className={inputCls("category")}
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Content */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">
                  Your Story *
                </label>
                <textarea
                  className={`${inputCls("content")} resize-none`}
                  rows={8}
                  placeholder="Share your experience, guide, tips, or story. Write from the heart — fellow NITHians want to hear it!&#10;&#10;You can write about placement prep, hostel hacks, club experiences, travel from campus, coding journey, and more..."
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                />
                <div className="flex items-center justify-between mt-1">
                  {errors.content && <p className="text-xs text-rose-500">{errors.content}</p>}
                  <p className="text-xs text-gray-400 ml-auto">
                    {form.content.length} characters · ~{readTime(form.content)} min read
                  </p>
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">
                  Tags (optional)
                </label>
                <input
                  className={inputCls("tags")}
                  placeholder="e.g. placement, cse, hostel6 — separate with commas"
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                />
                <p className="text-xs text-gray-400 mt-1">Comma-separated. Helps others find your story.</p>
              </div>

              {/* Submit */}
              <button
                onClick={handleSubmit}
                className="w-full bg-emerald-700 text-white font-bold py-3 rounded-xl hover:bg-emerald-800 transition mt-2"
              >
                🚀 Publish Story
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Stories;
