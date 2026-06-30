import { Link } from "react-router-dom";

function Dashboard() {
  return (
    <div className="max-w-6xl mx-auto p-8">

      <h2 className="text-2xl font-bold mb-2">Welcome back! 👋</h2>
      <p className="text-gray-500 mb-8">NIT Hamirpur Student Portal</p>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

          <Link
            to="/resources"
            className="bg-white p-6 rounded-xl shadow hover:shadow-lg"
          >
            <h3 className="text-xl font-bold">
              📚 Resources
            </h3>

            <p className="text-gray-500 mt-2">
              Notes, Books, PYQs, Practical Files
            </p>
          </Link>

          <Link
            to="/community"
            className="bg-white p-6 rounded-xl shadow hover:shadow-lg"
          >
            <h3 className="text-xl font-bold">
              💬 Community
            </h3>

            <p className="text-gray-500 mt-2">
              Student discussions and posts
            </p>
          </Link>

          <Link
            to="/lostfound"
            className="bg-white p-6 rounded-xl shadow hover:shadow-lg"
          >
            <h3 className="text-xl font-bold">
              🔍 Lost & Found
            </h3>

            <p className="text-gray-500 mt-2">
              Report and recover items
            </p>
          </Link>

          <Link
            to="/stories"
            className="bg-white p-6 rounded-xl shadow hover:shadow-lg"
          >
            <h3 className="text-xl font-bold">
              ✍️ Stories & Blogs
            </h3>

            <p className="text-gray-500 mt-2">
              Experiences and guides
            </p>
          </Link>

          <Link
            to="/map"
            className="bg-white p-6 rounded-xl shadow hover:shadow-lg"
          >
            <h3 className="text-xl font-bold">
              🗺️ Campus Map
            </h3>

            <p className="text-gray-500 mt-2">
              Explore NIT Hamirpur
            </p>
          </Link>

          <Link
            to="/admin"
            className="bg-white p-6 rounded-xl shadow hover:shadow-lg"
          >
            <h3 className="text-xl font-bold">
              ⚙️ Admin
            </h3>

            <p className="text-gray-500 mt-2">
              Resource Management
            </p>
          </Link>

        </div>

    </div>
  );
}

export default Dashboard;