import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { getSubjectById } from "../../utils/storage";

function Subject() {
  const { subjectId } = useParams();
  const [subject, setSubject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSubject() {
      const data = await getSubjectById(subjectId);
      setSubject(data);
      setLoading(false);
    }
    fetchSubject();
  }, [subjectId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <p className="text-gray-400">Loading...</p>
      </div>
    );
  }

  if (!subject) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <p className="text-5xl mb-4">🔍</p>
        <h1 className="text-2xl font-bold text-gray-700">Subject Not Found</h1>
        <p className="text-gray-400 mt-2 text-sm">This subject hasn't been added to the system yet.</p>
        <Link to="/resources" className="mt-5 bg-emerald-700 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-emerald-800 transition">
          ← Back to Resources
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">

      {/* Breadcrumb */}
      <Link to="/resources" className="text-emerald-700 text-sm font-medium hover:underline">
        ← Back to Resources
      </Link>

      {/* Header */}
      <div className="mt-5 flex items-center gap-4">
        <span className="text-6xl">{subject.emoji || "📘"}</span>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{subject.name}</h1>
          <p className="text-gray-400 font-mono mt-1">{subject.code}</p>
          <div className="flex gap-2 mt-2">
            <span className="text-xs bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full font-medium">{subject.branch}</span>
            <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-medium">Semester {subject.semester}</span>
          </div>
        </div>
      </div>

      {/* ── Chapters ──────────────────────────────── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mt-8">
        <h2 className="text-xl font-bold mb-5">📖 Chapters</h2>

        {!subject.chapters || subject.chapters.length === 0 ? (
          <p className="text-gray-400 text-sm">No chapters added yet.</p>
        ) : (
          <div className="space-y-2">
            {subject.chapters.map((chapter, i) => {
              const resCount = (chapter.notes?.length || 0) + (chapter.videos?.length || 0) +
                (chapter.practice?.length || 0) + (chapter.cheatsheet?.length || 0);
              return (
                <Link
                  key={chapter.id}
                  to={`/resources/${subjectId}/${chapter.id}`}
                  className="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:bg-emerald-50 hover:border-emerald-200 transition group"
                >
                  <span className="text-sm font-medium text-gray-700 group-hover:text-emerald-700">
                    {i + 1}. {chapter.name}
                  </span>
                  <span className="text-xs text-gray-400">
                    {resCount > 0 ? `${resCount} resource${resCount !== 1 ? "s" : ""}` : "No resources yet"} →
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Books ──────────────────────────────────── */}
      <ResourceSection
        title="📚 Books"
        items={subject.books}
        renderItem={(item) => (
          <>
            <a href={item.url} target="_blank" rel="noreferrer"
              className="text-emerald-700 font-medium text-sm hover:underline">
              🔗 {item.title}
            </a>
            {item.author && <p className="text-xs text-gray-400 mt-0.5">by {item.author}</p>}
          </>
        )}
      />

      {/* ── PYQs ───────────────────────────────────── */}
      <ResourceSection
        title="📝 Previous Year Questions"
        items={subject.pyqs}
        renderItem={(item) => (
          <>
            <a href={item.url} target="_blank" rel="noreferrer"
              className="text-emerald-700 font-medium text-sm hover:underline">
              🔗 {item.title}
            </a>
            {item.year && <p className="text-xs text-gray-400 mt-0.5">{item.year}</p>}
          </>
        )}
      />

      {/* ── Practicals ─────────────────────────────── */}
      <ResourceSection
        title="🧪 Practical Files"
        items={subject.practicals}
        renderItem={(item) => (
          <a href={item.url} target="_blank" rel="noreferrer"
            className="text-emerald-700 font-medium text-sm hover:underline">
            🔗 {item.title}
          </a>
        )}
      />

    </div>
  );
}

// ── Reusable resource section ──────────────────
function ResourceSection({ title, items = [], renderItem }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mt-5">
      <h2 className="text-xl font-bold mb-4">{title}</h2>
      {items.length === 0 ? (
        <p className="text-gray-400 text-sm">No content added yet.</p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="bg-slate-50 rounded-xl px-4 py-3">
              {renderItem(item)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Subject;