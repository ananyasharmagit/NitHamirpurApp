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
  query,
  arrayUnion
} from "firebase/firestore";

// Generate unique ID
const uid = () => Math.random().toString(36).slice(2, 9);

// ── Constants ──────────────────────────────────────────────────
const CATEGORIES = ["Academics", "Events", "Hostel", "Lost & Found", "Buy/Sell", "Placements", "Clubs", "General"];

const CATEGORY_EMOJIS = {
  Academics: "📚", Events: "🎉", Hostel: "🏠", "Lost & Found": "🔍",
  "Buy/Sell": "🛒", Placements: "💼", Clubs: "🎭", General: "💬",
};

const EMPTY_FORM = { title: "", content: "", category: "General", author: "" };

// ══════════════════════════════════════════════════════════════
//  Main Component
// ══════════════════════════════════════════════════════════════
function Community() {
  const [posts,       setPosts]       = useState([]);
  const [search,      setSearch]      = useState("");
  const [category,    setCategory]    = useState("All");
  const [showModal,   setShowModal]   = useState(false);
  const [form,        setForm]        = useState(EMPTY_FORM);
  const [errors,      setErrors]      = useState({});
  const [toast,       setToast]       = useState("");
  const [commentOpen, setCommentOpen] = useState(null);
  const [commentText, setCommentText] = useState("");
  const [commentName, setCommentName] = useState("");
  const [loading, setLoading]         = useState(true);

  // Fetch posts from Firestore on mount
  const fetchPosts = async () => {
    try {
      setLoading(true);
      const postsQuery = query(collection(db, "community_posts"), orderBy("postedAt", "desc"));
      const querySnapshot = await getDocs(postsQuery);
      const postsList = [];
      querySnapshot.forEach((doc) => {
        postsList.push({ id: doc.id, ...doc.data() });
      });
      setPosts(postsList);
    } catch (error) {
      console.error("Error fetching posts: ", error);
      showToast("❌ Failed to load posts.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  // ── Time formatting ───────────────────────────────────────────
  const timeAgo = (iso) => {
    const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
    if (diff < 60) return "Just now";
    if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  };

  // ── Filtered posts ────────────────────────────────────────────
  const filtered = posts.filter((post) => {
    const matchCat = category === "All" || post.category === category;
    const matchSearch = !search ||
      post.title.toLowerCase().includes(search.toLowerCase()) ||
      post.content.toLowerCase().includes(search.toLowerCase()) ||
      post.author.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  // ── Validation ────────────────────────────────────────────────
  const validate = () => {
    const e = {};
    if (!form.title.trim())   e.title   = "Required";
    if (!form.content.trim()) e.content = "Required";
    if (!form.author.trim())  e.author  = "Required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // ── Create Post in Firestore ──────────────────────────────────
  const handleCreate = async () => {
    if (!validate()) return;
    const newPost = {
      author: form.author.trim(),
      category: form.category,
      title: form.title.trim(),
      content: form.content.trim(),
      likes: 0,
      comments: [],
      postedAt: new Date().toISOString(),
    };

    try {
      await addDoc(collection(db, "community_posts"), newPost);
      setForm(EMPTY_FORM);
      setErrors({});
      setShowModal(false);
      showToast("✅ Post published!");
      fetchPosts(); // Refresh list
    } catch (error) {
      console.error("Error writing post to Firestore: ", error);
      showToast("❌ Failed to publish post.");
    }
  };

  // ── Like Post in Firestore ────────────────────────────────────
  const handleLike = async (id, currentLikes) => {
    try {
      const postRef = doc(db, "community_posts", id);
      await updateDoc(postRef, {
        likes: (currentLikes || 0) + 1
      });
      // Update local state for immediate feedback
      setPosts(posts.map(p => p.id === id ? { ...p, likes: (p.likes || 0) + 1 } : p));
    } catch (error) {
      console.error("Error liking post: ", error);
    }
  };

  // ── Add Comment to Firestore ──────────────────────────────────
  const handleAddComment = async (postId) => {
    if (!commentText.trim() || !commentName.trim()) return;
    const comment = { 
      id: uid(), 
      author: commentName.trim(), 
      text: commentText.trim(), 
      time: "Just now" 
    };

    try {
      const postRef = doc(db, "community_posts", postId);
      await updateDoc(postRef, {
        comments: arrayUnion(comment)
      });
      
      // Update local state for immediate feedback
      setPosts(posts.map(p => 
        p.id === postId ? { ...p, comments: [...(p.comments || []), comment] } : p
      ));
      setCommentText("");
      setCommentName("");
    } catch (error) {
      console.error("Error adding comment: ", error);
      showToast("❌ Failed to post comment.");
    }
  };

  // ── Delete Post from Firestore ────────────────────────────────
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this post?")) return;
    try {
      await deleteDoc(doc(db, "community_posts", id));
      setPosts(posts.filter((p) => p.id !== id));
      showToast("🗑️ Post deleted.");
    } catch (error) {
      console.error("Error deleting post: ", error);
      showToast("❌ Failed to delete post.");
    }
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
      <div className="bg-emerald-700 text-white py-8">
        <div className="max-w-5xl mx-auto px-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold">💬 Community</h1>
            <p className="mt-2 text-emerald-100">
              Connect with students across NIT Hamirpur
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="bg-white text-emerald-700 font-bold px-6 py-3 rounded-xl hover:bg-emerald-50 transition shadow text-sm shrink-0"
          >
            + Create Post
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">

        {/* ── Search ────────────────────────────────────────────── */}
        <input
          type="text"
          placeholder="🔍  Search posts, authors..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-md border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-400 mb-5"
        />

        {/* ── Category Filter ───────────────────────────────────── */}
        <div className="flex flex-wrap gap-2 mb-8">
          <button
            onClick={() => setCategory("All")}
            className={`px-4 py-2 rounded-full text-sm font-medium border transition ${
              category === "All"
                ? "bg-emerald-700 text-white border-emerald-700"
                : "bg-white text-gray-600 border-gray-300 hover:border-emerald-500"
            }`}
          >
            All
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`flex items-center gap-1 px-4 py-2 rounded-full text-sm font-medium border transition ${
                category === cat
                  ? "bg-emerald-700 text-white border-emerald-700"
                  : "bg-white text-gray-600 border-gray-300 hover:border-emerald-500"
              }`}
            >
              <span>{CATEGORY_EMOJIS[cat]}</span>
              <span>{cat}</span>
            </button>
          ))}
        </div>

        {/* ── Posts ──────────────────────────────────────────────── */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-emerald-700 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-6xl mb-4">💬</p>
            <h3 className="text-xl font-semibold text-gray-600">
              {posts.length === 0 ? "No posts yet" : "No matching posts"}
            </h3>
            <p className="text-gray-400 text-sm mt-2">
              {posts.length === 0
                ? "Be the first to start a conversation!"
                : "Try changing the filter or search term."}
            </p>
            {posts.length === 0 && (
              <button
                onClick={() => setShowModal(true)}
                className="mt-5 bg-emerald-700 text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-emerald-800 transition"
              >
                + Create Post
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            {filtered.map((post) => {
              const isCommentOpen = commentOpen === post.id;

              return (
                <div key={post.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition">

                  <div className="p-6">

                    {/* Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {/* Avatar */}
                        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-sm shrink-0">
                          {post.author.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h2 className="font-bold text-gray-800 text-sm">{post.author}</h2>
                          <p className="text-gray-400 text-xs">{timeAgo(post.postedAt)}</p>
                        </div>
                      </div>

                      <span className="text-xs font-medium bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full shrink-0">
                        {CATEGORY_EMOJIS[post.category] || "💬"} {post.category}
                      </span>
                    </div>

                    {/* Content */}
                    <h3 className="text-lg font-bold text-gray-900 mt-4">{post.title}</h3>
                    <p className="text-sm text-gray-600 mt-2 leading-relaxed">{post.content}</p>

                    {/* Action Bar */}
                    <div className="flex items-center gap-5 mt-5 pt-4 border-t border-gray-100">
                      <button
                        onClick={() => handleLike(post.id, post.likes)}
                        className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-rose-500 transition"
                      >
                        <span className="text-base">❤️</span>
                        <span className="font-medium">{post.likes || 0}</span>
                      </button>

                      <button
                        onClick={() => setCommentOpen(isCommentOpen ? null : post.id)}
                        className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-emerald-600 transition"
                      >
                        <span className="text-base">💬</span>
                        <span className="font-medium">{post.comments?.length || 0}</span>
                      </button>

                      <button
                        onClick={() => handleDelete(post.id)}
                        className="ml-auto text-xs text-gray-300 hover:text-red-400 transition"
                      >
                        Delete
                      </button>
                    </div>

                    {/* Comments Section */}
                    {isCommentOpen && (
                      <div className="mt-4 pt-4 border-t border-gray-100">

                        {/* Existing comments */}
                        {post.comments && post.comments.length > 0 && (
                          <div className="space-y-3 mb-4">
                            {post.comments.map((c) => (
                              <div key={c.id} className="flex gap-3">
                                <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 font-bold text-xs shrink-0">
                                  {c.author?.charAt(0).toUpperCase() || "?"}
                                </div>
                                <div className="bg-slate-50 rounded-xl px-3 py-2 flex-1">
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs font-semibold text-gray-700">{c.author}</span>
                                    <span className="text-[10px] text-gray-400">{c.time}</span>
                                  </div>
                                  <p className="text-sm text-gray-600 mt-0.5">{c.text}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Add comment form */}
                        <div className="flex flex-col gap-2">
                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="Your name"
                              value={commentName}
                              onChange={(e) => setCommentName(e.target.value)}
                              className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-400 w-36"
                            />
                            <input
                              type="text"
                              placeholder="Write a comment..."
                              value={commentText}
                              onChange={(e) => setCommentText(e.target.value)}
                              onKeyDown={(e) => e.key === "Enter" && handleAddComment(post.id)}
                              className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-400"
                            />
                            <button
                              onClick={() => handleAddComment(post.id)}
                              className="bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-emerald-800 transition shrink-0"
                            >
                              Post
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* MODAL — Create Post */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowModal(false)}
          />

          {/* Modal */}
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">

            {/* Header */}
            <div className="sticky top-0 bg-white px-6 pt-6 pb-4 border-b border-gray-100 flex items-center justify-between z-10">
              <h2 className="text-xl font-bold text-gray-900">💬 Create Post</h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-700 text-2xl leading-none"
              >
                ×
              </button>
            </div>

            <div className="px-6 py-5 space-y-4">

              {/* Your Name */}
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

              {/* Category */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">
                  Category *
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setForm({ ...form, category: cat })}
                      className={`py-2 rounded-xl text-xs font-medium border transition ${
                        form.category === cat
                          ? "bg-emerald-700 text-white border-emerald-700"
                          : "bg-white text-gray-500 border-gray-200 hover:border-emerald-400"
                      }`}
                    >
                      {CATEGORY_EMOJIS[cat]} {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">
                  Title *
                </label>
                <input
                  className={inputCls("title")}
                  placeholder="What's your post about?"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
                {errors.title && <p className="text-xs text-rose-500 mt-1">{errors.title}</p>}
              </div>

              {/* Content */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">
                  Content *
                </label>
                <textarea
                  className={`${inputCls("content")} resize-none`}
                  rows={5}
                  placeholder="Share details, ask questions, or start a discussion..."
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                />
                {errors.content && <p className="text-xs text-rose-500 mt-1">{errors.content}</p>}
              </div>

              {/* Submit */}
              <button
                onClick={handleCreate}
                className="w-full bg-emerald-700 text-white font-bold py-3 rounded-xl hover:bg-emerald-800 transition mt-2"
              >
                🚀 Publish Post
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Community;