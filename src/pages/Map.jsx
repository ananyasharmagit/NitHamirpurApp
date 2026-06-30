import { useState, useRef } from "react";
import campusMapImg from "../assets/campusmap.png";

// ── Location data with approximate % positions on the map image ──
const LOCATIONS = [
  // Hostels
  { id: "dholadhari",   name: "Dhauladhar Boys Hostel",  category: "Hostel",     x: 10, y: 9 },
  { id: "neelkanth",    name: "Neelkanth Boys Hostel",   category: "Hostel",     x: 8,  y: 15 },
  { id: "kailash",      name: "Kailash Boys Hostel",     category: "Hostel",     x: 37, y: 11 },
  { id: "indramepal",   name: "Vidyanchal Boys Hostel",  category: "Hostel",     x: 60, y: 8  },
  { id: "funaachi",     name: "Himadri Boys Hostel",    category: "Hostel",     x: 10, y: 35 },
  { id: "hingri",       name: "Himgiri Boys Hostel",      category: "Hostel",     x: 10, y: 39 },
  { id: "giri",         name: "Giri Boys Hostel",        category: "Hostel",     x: 5,  y: 48 },
  { id: "bhakapur",     name: "Bhakapur Girls Hostel",   category: "Hostel",     x: 62, y: 72 },
  { id: "ambika",       name: "Ambika Girls Hostel",     category: "Hostel",     x: 40, y: 82 },

  // Academic Departments
  { id: "arch-dept",    name: "Architecture Department",  category: "Academic",  x: 18, y: 22 },
  { id: "mech-dept",    name: "Mechanical Department",    category: "Academic",  x: 48, y: 22 },
  { id: "civil-dept",   name: "Civil Department",         category: "Academic",  x: 75, y: 22 },
  { id: "cse-dept",     name: "CSE Department",           category: "Academic",  x: 48, y: 30 },
  { id: "ece-dept",     name: "ECE Department",           category: "Academic",  x: 35, y: 35 },
  { id: "elec-dept",    name: "Electrical Department",    category: "Academic",  x: 62, y: 35 },
  { id: "chem-dept",    name: "Chemical Department",      category: "Academic",  x: 25, y: 38 },

  // Key Facilities
  { id: "library",      name: "Library",                  category: "Facility",  x: 50, y: 50 },
  { id: "auditorium",   name: "Auditorium",               category: "Facility",  x: 62, y: 54 },
  { id: "central-hall", name: "Central Hall",              category: "Facility",  x: 38, y: 45 },
  { id: "admin-block",  name: "Administrative Block",     category: "Facility",  x: 82, y: 30 },
  { id: "central-block",name: "Central Block",            category: "Facility",  x: 78, y: 38 },
  { id: "comp-center",  name: "New Computer Center",      category: "Facility",  x: 30, y: 52 },
  { id: "sac",          name: "SAC",                      category: "Facility",  x: 20, y: 45 },
  { id: "theater",      name: "Theater Centre",           category: "Facility",  x: 68, y: 64 },

  // Food & Shops
  { id: "nescafe-top",  name: "Nescafé (Top)",            category: "Food",      x: 12, y: 2  },
  { id: "nescafe-mid",  name: "Nescafé (Middle)",         category: "Food",      x: 82, y: 48 },
  { id: "hitesh",       name: "Hitesh Technical Store",   category: "Food",      x: 40, y: 14 },
  { id: "confectionery",name: "Confectionary Shop",       category: "Food",      x: 45, y: 95 },
  { id: "indu-plaza",   name: "Indu Plaza",               category: "Food",      x: 5,  y: 35 },
  { id: "af-dormitory", name: "4H Food Court",          category: "Food",        x: 40, y: 4  },

  // Sports & Others
  { id: "ground",       name: "Ground",                   category: "Sports",    x: 18, y: 60 },
  { id: "oat",          name: "OAT (Open Air Theatre)",   category: "Sports",    x: 25, y: 68 },
  { id: "students-park",name: "Students' Park",           category: "Sports",    x: 88, y: 52 },
  { id: "sbi",          name: "State Bank of India",      category: "Facility",  x: 42, y: 16 },
  { id: "gate1",        name: "Gate 1 (Main Gate)",       category: "Facility",  x: 10, y: 95 },
  { id: "faculty-res1", name: "Faculty Residence (West)", category: "Facility",  x: 10, y: 78 },
  { id: "faculty-res2", name: "Faculty Residence (East)", category: "Facility",  x: 75, y: 85 },
];

const CATEGORIES = [
  { id: "All",      label: "All",        color: "gray",    emoji: "📍" },
  { id: "Hostel",   label: "Hostels",    color: "blue",    emoji: "🏠" },
  { id: "Academic", label: "Academics",  color: "violet",  emoji: "🎓" },
  { id: "Facility", label: "Facilities", color: "amber",   emoji: "🏛️" },
  { id: "Food",     label: "Food & Shops", color: "rose",  emoji: "🍕" },
  { id: "Sports",   label: "Sports",     color: "green",   emoji: "⚽" },
];

const PIN_COLORS = {
  Hostel:   { bg: "bg-blue-500",   ring: "ring-blue-200",   text: "text-blue-700",   bgLight: "bg-blue-50",   border: "border-blue-200" },
  Academic: { bg: "bg-violet-500", ring: "ring-violet-200", text: "text-violet-700", bgLight: "bg-violet-50", border: "border-violet-200" },
  Facility: { bg: "bg-amber-500",  ring: "ring-amber-200",  text: "text-amber-700",  bgLight: "bg-amber-50",  border: "border-amber-200" },
  Food:     { bg: "bg-rose-500",   ring: "ring-rose-200",   text: "text-rose-700",   bgLight: "bg-rose-50",   border: "border-rose-200" },
  Sports:   { bg: "bg-green-500",  ring: "ring-green-200",  text: "text-green-700",  bgLight: "bg-green-50",  border: "border-green-200" },
};

function Map() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch]                 = useState("");
  const [hoveredPin, setHoveredPin]         = useState(null);
  const [selectedPin, setSelectedPin]       = useState(null);
  const mapRef = useRef(null);

  const filtered = LOCATIONS.filter((loc) => {
    const matchCat = activeCategory === "All" || loc.category === activeCategory;
    const matchSearch = !search ||
      loc.name.toLowerCase().includes(search.toLowerCase()) ||
      loc.category.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const handlePinClick = (loc) => {
    setSelectedPin(selectedPin?.id === loc.id ? null : loc);
  };

  const handleListClick = (loc) => {
    setSelectedPin(loc);
    setActiveCategory("All");
    setSearch("");
    mapRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <div>
      {/* ── Hero ─────────────────────────────── */}
      <div className="bg-emerald-700 text-white py-8">
        <div className="max-w-7xl mx-auto px-6">
          <h1 className="text-4xl font-bold">🗺️ Campus Map</h1>
          <p className="mt-2 text-emerald-100">
            Explore NIT Hamirpur — find hostels, departments, facilities & more
          </p>

          {/* Search */}
          <div className="mt-5 max-w-md">
            <input
              type="text"
              placeholder="🔍  Search locations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-4 py-3 rounded-xl text-gray-800 shadow-md outline-none focus:ring-2 focus:ring-emerald-300 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">

        {/* ── Category Filters ────────────────── */}
        <div className="flex flex-wrap gap-2 mb-6">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => { setActiveCategory(cat.id); setSelectedPin(null); }}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold border transition ${
                activeCategory === cat.id
                  ? "bg-emerald-700 text-white border-emerald-700"
                  : "bg-white text-gray-600 border-gray-200 hover:border-emerald-400"
              }`}
            >
              <span>{cat.emoji}</span>
              <span>{cat.label}</span>
              <span className={`text-xs ml-1 px-1.5 py-0.5 rounded-full ${
                activeCategory === cat.id ? "bg-emerald-600" : "bg-gray-100 text-gray-500"
              }`}>
                {cat.id === "All" ? LOCATIONS.length : LOCATIONS.filter(l => l.category === cat.id).length}
              </span>
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-4 gap-6">

          {/* ── Map Image with Pins ───────────── */}
          <div className="lg:col-span-3" ref={mapRef}>
            <div className="relative rounded-2xl overflow-hidden shadow-xl border-2 border-gray-100 bg-white">

              {/* Map image */}
              <img
                src={campusMapImg}
                alt="NIT Hamirpur Campus Map"
                className="w-full h-auto block"
                draggable={false}
              />

              {/* Overlay pins */}
              {filtered.map((loc) => {
                const colors = PIN_COLORS[loc.category];
                const isActive = selectedPin?.id === loc.id || hoveredPin === loc.id;

                return (
                  <button
                    key={loc.id}
                    onClick={() => handlePinClick(loc)}
                    onMouseEnter={() => setHoveredPin(loc.id)}
                    onMouseLeave={() => setHoveredPin(null)}
                    className="absolute group"
                    style={{
                      left: `${loc.x}%`,
                      top: `${loc.y}%`,
                      transform: "translate(-50%, -100%)",
                    }}
                    title={loc.name}
                  >
                    {/* Pin body */}
                    <div className={`relative transition-all duration-200 ${isActive ? "scale-125 -translate-y-1" : "scale-100"}`}>
                      {/* Pulse ring for active */}
                      {isActive && (
                        <span className={`absolute inset-0 rounded-full ${colors.bg} opacity-30 animate-ping`} />
                      )}

                      {/* Pin dot */}
                      <div className={`w-4 h-4 rounded-full ${colors.bg} ring-2 ${colors.ring} shadow-lg cursor-pointer
                        ${isActive ? "ring-4" : ""}`}
                      />
                    </div>

                    {/* Tooltip */}
                    {isActive && (
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-20 pointer-events-none">
                        <div className={`${colors.bgLight} ${colors.border} border rounded-lg px-3 py-1.5 shadow-lg whitespace-nowrap`}>
                          <p className={`text-xs font-bold ${colors.text}`}>{loc.name}</p>
                          <p className="text-[10px] text-gray-400">{loc.category}</p>
                        </div>
                        {/* Arrow */}
                        <div className="w-0 h-0 mx-auto border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-gray-200" />
                      </div>
                    )}
                  </button>
                );
              })}

              {/* ── Map legend ───────────────────── */}
              <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm rounded-xl px-4 py-3 shadow-lg border border-gray-100">
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Legend</p>
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                  {CATEGORIES.filter(c => c.id !== "All").map((cat) => (
                    <div key={cat.id} className="flex items-center gap-1.5">
                      <div className={`w-2.5 h-2.5 rounded-full ${PIN_COLORS[cat.id].bg}`} />
                      <span className="text-[10px] text-gray-600">{cat.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ── Side Panel — Location List ─────── */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden sticky top-20">

              <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
                <h3 className="text-sm font-bold text-gray-700">
                  📍 Locations
                  <span className="ml-2 text-xs font-normal text-gray-400">
                    {filtered.length} shown
                  </span>
                </h3>
              </div>

              <div className="max-h-[65vh] overflow-y-auto">
                {filtered.length === 0 ? (
                  <p className="text-gray-400 text-sm text-center py-10">No locations found.</p>
                ) : (
                  filtered.map((loc) => {
                    const colors = PIN_COLORS[loc.category];
                    const isActive = selectedPin?.id === loc.id;
                    return (
                      <button
                        key={loc.id}
                        onClick={() => handleListClick(loc)}
                        className={`w-full text-left px-4 py-3 flex items-center gap-3 transition border-l-4 ${
                          isActive
                            ? `${colors.bgLight} ${colors.border}`
                            : "border-transparent hover:bg-gray-50"
                        }`}
                      >
                        <div className={`w-3 h-3 rounded-full shrink-0 ${colors.bg}`} />
                        <div>
                          <p className={`text-sm font-medium ${isActive ? colors.text : "text-gray-700"}`}>
                            {loc.name}
                          </p>
                          <p className="text-[10px] text-gray-400">{loc.category}</p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Map;