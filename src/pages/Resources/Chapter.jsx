import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { getSubjectById } from "../../utils/storage";

function Chapter() {
  const { subjectId, chapterId } = useParams();
  const [chapter, setChapter]   = useState(null);
  const [subject, setSubject]   = useState(null);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    async function fetchChapterData() {
      const subjectData = await getSubjectById(subjectId);
      setSubject(subjectData);
      if (subjectData) {
        const chapterData = subjectData.chapters?.find((c) => c.id === chapterId);
        setChapter(chapterData || null);
      }
      setLoading(false);
    }
    fetchChapterData();
  }, [subjectId, chapterId]);

  if (loading) {
    return <div className="flex justify-center py-32"><p className="text-gray-400">Loading...</p></div>;
  }

  if (!chapter) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <p className="text-5xl mb-4">🔍</p>
        <h1 className="text-2xl font-bold text-gray-700">Chapter Not Found</h1>
        <Link to={`/resources/${subjectId}`}
          className="mt-5 bg-emerald-700 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-emerald-800 transition">
          ← Back to Subject
        </Link>
      </div>
    );
  }

  const sections = [
    { key: "notes",      icon: "📄", title: "Notes" },
    { key: "videos",     icon: "🎥", title: "YouTube / Playlists" },
    { key: "practice",   icon: "💻", title: "Practice Problems" },
    { key: "cheatsheet", icon: "📝", title: "Cheat Sheet" },
  ];

  const totalResources = sections.reduce((acc, s) => acc + (chapter[s.key]?.length || 0), 0);

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-400 mb-5">
        <Link to="/resources" className="hover:text-emerald-700 transition">Resources</Link>
        <span>/</span>
        <Link to={`/resources/${subjectId}`} className="hover:text-emerald-700 transition">
          {subject?.name || subjectId}
        </Link>
        <span>/</span>
        <span className="text-gray-700 font-medium">{chapter.name}</span>
      </div>

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">📖 {chapter.name}</h1>
        <p className="text-gray-400 text-sm mt-1">
          {totalResources > 0
            ? `${totalResources} resource${totalResources !== 1 ? "s" : ""} available`
            : "No resources uploaded yet for this chapter."}
        </p>
      </div>

      {/* Resource Sections */}
      <div className="space-y-5">
        {sections.map(({ key, icon, title }) => (
          <div key={key} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold mb-4">{icon} {title}</h2>

            {!chapter[key] || chapter[key].length === 0 ? (
              <p className="text-gray-400 text-sm">No {title.toLowerCase()} uploaded yet.</p>
            ) : (
              <div className="space-y-2">
                {chapter[key].map((item) => (
                  <a
                    key={item.id}
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 bg-slate-50 hover:bg-emerald-50 border border-transparent hover:border-emerald-200 rounded-xl px-4 py-3 transition group"
                  >
                    <span className="text-emerald-600 text-lg">🔗</span>
                    <span className="text-sm font-medium text-gray-700 group-hover:text-emerald-700 transition">
                      {item.title}
                    </span>
                    <span className="ml-auto text-xs text-gray-400 group-hover:text-emerald-500">Open →</span>
                  </a>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

    </div>
  );
}

export default Chapter;