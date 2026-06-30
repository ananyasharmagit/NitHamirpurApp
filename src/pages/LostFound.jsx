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
const CATEGORIES = ["Electronics", "Books", "ID Card / Roll Card", "Keys", "Wallet", "Clothing", "Bottle", "Sports", "Other"];

const LOCATIONS = [
  "LHC Block", "NLH", "Library", "Hostel 1", "Hostel 2", "Hostel 3",
  "Hostel 4", "Hostel 5", "Hostel 6", "Girls Hostel", "Cafeteria",
  "Football Ground", "Basketball Court", "Admin Block", "Workshop", "Other",
];

const EMPTY_FORM = {
  type: "lost", title: "", category: "Electronics",
  description: "", location: "LHC Block", date: "", name: "", contact: "",
};

// ── Badge component ────────────────────────────────────────────
function TypeBadge({ type }) {
  return type === "lost"
    ? <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-rose-100 text-rose-600">🔴 LOST</span>
    : <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700">🟢 FOUND</span>;
}

// ══════════════════════════════════════════════════════════════
//  Main Component
// ══════════════════════════════════════════════════════════════
function LostFound() {
  const [items,      setItems]      = useState([]);
  const [filter,     setFilter]     = useState("all");    // all | lost | found
  const [category,   setCategory]   = useState("All");
  const [search,     setSearch]     = useState("");
  const [showModal,  setShowModal]  = useState(false);
  const [showContact, setShowContact] = useState(null);   // item id
  const [form,       setForm]       = useState(EMPTY_FORM);
  const [errors,     setErrors]     = useState({});
  const [toast,      setToast]      = useState("");
  const [loading,    setLoading]    = useState(true);

  // Fetch items from Firestore on mount
  const fetchItems = async () => {
    try {
      setLoading(true);
      const itemsQuery = query(collection(db, "lostfound_items"), orderBy("postedAt", "desc"));
      const querySnapshot = await getDocs(itemsQuery);
      const itemsList = [];
      querySnapshot.forEach((doc) => {
        itemsList.push({ id: doc.id, ...doc.data() });
      });
      setItems(itemsList);
    } catch (error) {
      console.error("Error fetching lost/found items: ", error);
      showToast("❌ Failed to load items.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  // ── Toast helper ─────────────────────────────────────────────
  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  // ── Filtered list ─────────────────────────────────────────────
  const filtered = items.filter((item) => {
    if (filter !== "all" && item.type !== filter) return false;
    if (category !== "All" && item.category !== category) return false;
    if (search && !item.title.toLowerCase().includes(search.toLowerCase()) &&
        !item.description.toLowerCase().includes(search.toLowerCase()) &&
        !item.location.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const open  = filtered.filter((i) => i.status === "open");
  const resolved = filtered.filter((i) => i.status === "resolved");

  // ── Form validation ───────────────────────────────────────────
  const validate = () => {
    const e = {};
    if (!form.title.trim())    e.title    = "Required";
    if (!form.description.trim()) e.description = "Required";
    if (!form.date)            e.date     = "Required";
    if (!form.name.trim())     e.name     = "Required";
    if (!form.contact.trim())  e.contact  = "Required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // ── Submit ────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!validate()) return;
    const newItem = {
      ...form,
      status: "open",
      postedAt: new Date().toISOString(),
    };

    try {
      await addDoc(collection(db, "lostfound_items"), newItem);
      setForm(EMPTY_FORM);
      setErrors({});
      setShowModal(false);
      showToast("✅ Item reported successfully!");
      fetchItems(); // Refresh items list
    } catch (error) {
      console.error("Error writing item to Firestore: ", error);
      showToast("❌ Failed to report item.");
    }
  };

  // ── Mark resolved ─────────────────────────────────────────────
  const handleResolve = async (id) => {
    try {
      const itemRef = doc(db, "lostfound_items", id);
      await updateDoc(itemRef, {
        status: "resolved"
      });
      // Update locally for instant feedback
      setItems(items.map((i) => i.id === id ? { ...i, status: "resolved" } : i));
      showToast("✅ Marked as resolved!");
    } catch (error) {
      console.error("Error updating item status: ", error);
      showToast("❌ Failed to resolve item.");
    }
  };

  // ── Delete ────────────────────────────────────────────────────
  const handleDelete = async (id) => {
    if (!window.confirm("Remove this item?")) return;
    try {
      await deleteDoc(doc(db, "lostfound_items", id));
      setItems(items.filter((i) => i.id !== id));
      showToast("🗑️ Item removed.");
    } catch (error) {
      console.error("Error deleting item: ", error);
      showToast("❌ Failed to remove item.");
    }
  };

  const inputCls = (field) =>
    `border rounded-xl px-3 py-2.5 text-sm w-full outline-none transition focus:ring-2 focus:ring-emerald-400 ${
      errors[field] ? "border-rose-400 bg-rose-50" : "border-gray-200"
    }`;

  // ──────────────────────────────────────────────────────────────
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
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold">🔍 Lost &amp; Found</h1>
            <p className="mt-2 text-emerald-100">
              Lost something? Found something? Post it here.
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="bg-white text-emerald-700 font-bold px-6 py-3 rounded-xl hover:bg-emerald-50 transition shadow text-sm shrink-0"
          >
            + Report an Item
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">

        {/* ── Search + Filters ──────────────────────────────────── */}
        <div className="flex flex-col md:flex-row gap-3 mb-6">
          <input
            type="text"
            placeholder="🔍  Search items, locations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-400"
          />
        </div>

        {/* Type filter */}
        <div className="flex gap-3 mb-5">
          {[
            { id: "all",   label: "All Items",    count: items.filter(i=>i.status==="open").length },
            { id: "lost",  label: "🔴 Lost",      count: items.filter(i=>i.type==="lost"&&i.status==="open").length },
            { id: "found", label: "🟢 Found",     count: items.filter(i=>i.type==="found"&&i.status==="open").length },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-5 py-2 rounded-xl text-sm font-semibold border transition ${
                filter === f.id
                  ? "bg-emerald-700 text-white border-emerald-700"
                  : "bg-white text-gray-600 border-gray-200 hover:border-emerald-400"
              }`}
            >
              {f.label}
              <span className={`ml-2 text-xs px-1.5 py-0.5 rounded-full ${filter === f.id ? "bg-emerald-600" : "bg-gray-100 text-gray-500"}`}>
                {f.count}
              </span>
            </button>
          ))}
        </div>

        {/* Category filter */}
        <div className="flex flex-wrap gap-2 mb-8">
          {["All", ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                category === cat
                  ? "bg-emerald-700 text-white border-emerald-700"
                  : "bg-white text-gray-500 border-gray-200 hover:border-emerald-400"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* ── Items Grid ────────────────────────────────────────── */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-emerald-700 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : open.length === 0 && resolved.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-6xl mb-4">🕵️</p>
            <h3 className="text-xl font-semibold text-gray-600">No items reported yet</h3>
            <p className="text-gray-400 text-sm mt-2">Lost or found something? Be the first to post!</p>
            <button
              onClick={() => setShowModal(true)}
              className="mt-5 bg-emerald-700 text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-emerald-800 transition"
            >
              + Report an Item
            </button>
          </div>
        ) : (
          <>
            {/* Open items */}
            {open.length > 0 && (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
                {open.map((item) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    showContact={showContact === item.id}
                    onToggleContact={() => setShowContact(showContact === item.id ? null : item.id)}
                    onResolve={() => handleResolve(item.id)}
                    onDelete={() => handleDelete(item.id)}
                  />
                ))}
              </div>
            )}

            {/* Resolved items */}
            {resolved.length > 0 && (
              <>
                <h2 className="text-lg font-bold text-gray-500 mb-4 mt-4">✅ Resolved ({resolved.length})</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 opacity-60">
                  {resolved.map((item) => (
                    <ItemCard
                      key={item.id}
                      item={item}
                      showContact={false}
                      onToggleContact={() => {}}
                      onResolve={null}
                      onDelete={() => handleDelete(item.id)}
                    />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>

      {/* MODAL — Report Item */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowModal(false)}
          />

          {/* Modal card */}
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">

            {/* Modal header */}
            <div className="sticky top-0 bg-white px-6 pt-6 pb-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Report an Item</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-700 text-2xl leading-none">
                ×
              </button>
            </div>

            <div className="px-6 py-5 space-y-4">

              {/* Type toggle */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                  I am reporting a...
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {["lost", "found"].map((t) => (
                    <button
                      key={t}
                      onClick={() => setForm({ ...form, type: t })}
                      className={`py-3 rounded-xl font-bold text-sm transition border-2 ${
                        form.type === t
                          ? t === "lost"
                            ? "bg-rose-50 border-rose-400 text-rose-600"
                            : "bg-emerald-50 border-emerald-500 text-emerald-700"
                          : "bg-gray-50 border-gray-200 text-gray-500"
                      }`}
                    >
                      {t === "lost" ? "🔴 Lost Item" : "🟢 Found Item"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Item Name */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">Item Name *</label>
                <input
                  className={inputCls("title")}
                  placeholder="e.g. Black iPhone 14, Blue Water Bottle"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
                {errors.title && <p className="text-xs text-rose-500 mt-1">{errors.title}</p>}
              </div>

              {/* Category */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">Category *</label>
                <select className={inputCls("category")} value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>

              {/* Description */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">Description *</label>
                <textarea
                  className={`${inputCls("description")} resize-none`}
                  rows={3}
                  placeholder="Describe the item — color, size, any identifiable marks..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
                {errors.description && <p className="text-xs text-rose-500 mt-1">{errors.description}</p>}
              </div>

              {/* Location + Date */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">Location *</label>
                  <select className={inputCls("location")} value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}>
                    {LOCATIONS.map((l) => <option key={l}>{l}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">Date *</label>
                  <input type="date" className={inputCls("date")} value={form.date}
                    max={new Date().toISOString().split("T")[0]}
                    onChange={(e) => setForm({ ...form, date: e.target.value })} />
                  {errors.date && <p className="text-xs text-rose-500 mt-1">{errors.date}</p>}
                </div>
              </div>

              {/* Your Name + Contact */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">Your Name *</label>
                  <input className={inputCls("name")} placeholder="Full name"
                    value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name}</p>}
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">Contact *</label>
                  <input className={inputCls("contact")} placeholder="Phone / WhatsApp"
                    value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} />
                  {errors.contact && <p className="text-xs text-rose-500 mt-1">{errors.contact}</p>}
                </div>
              </div>

              {/* Submit */}
              <button
                onClick={handleSubmit}
                className="w-full bg-emerald-700 text-white font-bold py-3 rounded-xl hover:bg-emerald-800 transition mt-2"
              >
                Submit Report
              </button>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  Item Card
// ══════════════════════════════════════════════════════════════
function ItemCard({ item, showContact, onToggleContact, onResolve, onDelete }) {
  const isLost     = item.type === "lost";
  const isResolved = item.status === "resolved";

  const borderColor = isResolved
    ? "border-gray-200"
    : isLost
    ? "border-rose-200 hover:border-rose-300"
    : "border-emerald-200 hover:border-emerald-300";

  const formatDate = (d) => {
    if (!d) return "";
    const date = new Date(d);
    return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  };

  return (
    <div className={`bg-white rounded-2xl border-2 shadow-sm transition-all duration-200 overflow-hidden ${borderColor}`}>

      {/* Card top strip */}
      <div className={`h-1.5 w-full ${isResolved ? "bg-gray-200" : isLost ? "bg-rose-400" : "bg-emerald-500"}`} />

      <div className="p-5">
        {/* Header row */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <TypeBadge type={item.type} />
          {isResolved && (
            <span className="text-xs font-semibold bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">Resolved</span>
          )}
          <span className="text-xs text-gray-400 ml-auto shrink-0">
            {formatDate(item.date)}
          </span>
        </div>

        {/* Title + Category */}
        <h3 className="font-bold text-gray-900 text-base leading-snug">{item.title}</h3>
        <span className="inline-block mt-1 text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
          {item.category}
        </span>

        {/* Description */}
        <p className="text-sm text-gray-500 mt-3 line-clamp-2 leading-relaxed">
          {item.description}
        </p>

        {/* Location */}
        <p className="text-xs text-gray-400 mt-3 flex items-center gap-1">
          <span>📍</span> {item.location}
        </p>

        {/* Posted by */}
        <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
          <span>👤</span> {item.name}
        </p>

        {/* Contact reveal */}
        {showContact && (
          <div className="mt-3 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5 text-sm text-emerald-800 font-medium">
            📞 {item.contact}
          </div>
        )}

        {/* Action buttons */}
        {!isResolved && (
          <div className="flex gap-2 mt-4">
            <button
              onClick={onToggleContact}
              className={`flex-1 py-2 rounded-xl text-xs font-semibold transition border ${
                showContact
                  ? "bg-emerald-700 text-white border-emerald-700"
                  : "bg-white text-emerald-700 border-emerald-300 hover:bg-emerald-50"
              }`}
            >
              {showContact ? "Hide Contact" : "📞 Contact"}
            </button>
            {onResolve && (
              <button
                onClick={onResolve}
                className="flex-1 py-2 rounded-xl text-xs font-semibold bg-white text-gray-600 border border-gray-200 hover:bg-gray-50 transition"
              >
                ✅ Resolved
              </button>
            )}
          </div>
        )}

        {/* Delete */}
        <button
          onClick={onDelete}
          className="mt-2 text-xs text-gray-300 hover:text-red-400 transition w-full text-center"
        >
          Remove post
        </button>
      </div>
    </div>
  );
}

export default LostFound;