import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getSubjects } from "../../utils/storage";

const BRANCHES = [
  { id: "All",  label: "All Branches" },
  { id: "CSE",  label: "Computer Science and Engineering" },
  { id: "ECE",  label: "Electronics and Communication Engineering" },
  { id: "EE",   label: "Electrical Engineering" },
  { id: "ME",   label: "Mechanical Engineering" },
  { id: "CE",   label: "Civil Engineering" },
  { id: "EP",   label: "Engineering Physics" },
  { id: "CH",   label: "Chemical Engineering" },
  { id: "MS",   label: "Material Science and Engineering" },
  { id: "MC",   label: "Mathematics and Computing" },
];

const SEMESTERS = ["All", "1", "2", "3", "4", "5", "6", "7", "8"];

function Resources() {
  const [subjects, setSubjects]   = useState([]);
  const [branch, setBranch]       = useState("All");
  const [semester, setSemester]   = useState("All");
  const [search, setSearch]       = useState("");

  useEffect(() => {
    async function fetchSubjects() {
      const data = await getSubjects();
      setSubjects(data);
    }
    fetchSubjects();
  }, []);

  const filtered = subjects.filter((s) => {
    const matchBranch  = branch   === "All" || s.branch   === branch;
    const matchSem     = semester === "All" || s.semester === semester;
    const matchSearch  =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.code.toLowerCase().includes(search.toLowerCase());
    return matchBranch && matchSem && matchSearch;
  });

  return (
    <div>
      {/* ── Hero ─────────────────────────────── */}
      <div className="bg-emerald-700 text-white py-10">
        <div className="max-w-6xl mx-auto px-6">
          <h1 className="text-4xl font-bold">📚 Resources</h1>
          <p className="mt-2 text-emerald-100 text-lg">
            Notes, Books, PYQs &amp; more — curated for NIT Hamirpur students
          </p>

          <div className="mt-6 flex gap-3 flex-col sm:flex-row">
            <input
              type="text"
              placeholder="🔍  Search subjects or codes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full max-w-md px-4 py-3 rounded-xl text-gray-800 shadow-md outline-none focus:ring-2 focus:ring-emerald-300"
            />
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">

        {/* ── Branch Filter ──────────────────── */}
        <div className="flex flex-wrap gap-2 mb-5">
          {BRANCHES.map((b) => (
            <button
              key={b.id}
              onClick={() => setBranch(b.id)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium border transition ${
                branch === b.id
                  ? "bg-emerald-700 text-white border-emerald-700"
                  : "bg-white text-gray-600 border-gray-300 hover:border-emerald-500"
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>

        {/* ── Semester Filter ────────────────── */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
          <span className="text-sm text-gray-500 font-medium mr-1">Sem:</span>
          {SEMESTERS.map((s) => (
            <button
              key={s}
              onClick={() => setSemester(s)}
              className={`w-10 h-10 rounded-lg text-sm font-semibold border transition ${
                semester === s
                  ? "bg-emerald-700 text-white border-emerald-700"
                  : "bg-white text-gray-600 border-gray-300 hover:border-emerald-500"
              }`}
            >
              {s === "All" ? "✦" : s}
            </button>
          ))}
        </div>

        {/* ── Subjects Grid ──────────────────── */}
        {filtered.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-6xl mb-4">📭</p>
            <h3 className="text-xl font-semibold text-gray-700">No subjects found</h3>
            <p className="text-gray-400 mt-2 text-sm">
              {subjects.length === 0
                ? "Admin hasn't uploaded any subjects yet."
                : "Try changing the branch or semester filter."}
            </p>
            {subjects.length === 0 && (
              <Link
                to="/admin"
                className="mt-5 inline-block bg-emerald-700 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-emerald-800 transition"
              >
                ⚙️ Go to Admin Panel →
              </Link>
            )}
          </div>
        ) : (
          <>
            <p className="text-sm text-gray-400 mb-4">{filtered.length} subject{filtered.length !== 1 ? "s" : ""} found</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((subject) => (
                <Link
                  key={subject.id}
                  to={`/resources/${subject.id}`}
                  className="bg-white rounded-2xl shadow hover:shadow-xl p-6 transition-all duration-200 group border border-transparent hover:border-emerald-200"
                >
                  <div className="text-4xl mb-3">{subject.emoji || "📘"}</div>
                  <h3 className="text-lg font-bold text-gray-800 group-hover:text-emerald-700 transition">
                    {subject.name}
                  </h3>
                  <p className="text-gray-400 text-sm mt-1 font-mono">{subject.code}</p>

                  <div className="flex flex-wrap gap-2 mt-3">
                    <span className="text-xs bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full font-medium">
                      {subject.branch}
                    </span>
                    <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-medium">
                      Sem {subject.semester}
                    </span>
                  </div>

                  <div className="flex gap-4 mt-4 text-xs text-gray-400">
                    <span>📖 {subject.chapters?.length || 0} chapters</span>
                    <span>📚 {subject.books?.length || 0} books</span>
                    <span>📝 {subject.pyqs?.length || 0} PYQs</span>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Resources;