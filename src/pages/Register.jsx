import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [branch, setBranch] = useState("Computer Science and Engineering");
  const [semester, setSemester] = useState("1");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [success, setSuccess] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!name || !email || !password || !branch || !semester) {
      return setError("Please fill in all fields");
    }

    if (password.length < 6) {
      return setError("Password should be at least 6 characters");
    }

    try {
      setError("");
      setSuccess(false);
      setLoading(true);
      await register(email, password, name, branch, semester);
      setSuccess(true);
      // Clear form inputs
      setName("");
      setEmail("");
      setPassword("");
    } catch (err) {
      console.error(err);
      if (err.code === "auth/email-already-in-use") {
        setError("This email is already registered");
      } else if (err.code === "auth/invalid-email") {
        setError("Invalid email format");
      } else if (err.code === "auth/weak-password") {
        setError("Password is too weak");
      } else {
        setError("Failed to create an account. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-emerald-700 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-xl shadow-xl w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-6 text-gray-800">
          Nit Hamirpur Registration
        </h1>

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-600 px-4 py-3 rounded-lg text-sm mb-4">
            ⚠️ {error}
          </div>
        )}

        {success && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-lg text-sm mb-4">
            🎉 Account successfully created! Please{" "}
            <Link to="/" className="font-bold underline hover:text-emerald-800">
              Login here
            </Link>
            .
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border p-3 rounded-lg outline-none focus:ring-2 focus:ring-emerald-400 transition"
            disabled={loading}
          />

          <input
            type="email"
            placeholder="College Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border p-3 rounded-lg outline-none focus:ring-2 focus:ring-emerald-400 transition"
            disabled={loading}
          />

          <input
            type="password"
            placeholder="Password (Min 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border p-3 rounded-lg outline-none focus:ring-2 focus:ring-emerald-400 transition"
            disabled={loading}
          />

          <select 
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            className="w-full border p-3 rounded-lg outline-none focus:ring-2 focus:ring-emerald-400 transition"
            disabled={loading}
          >
            <option value="Computer Science and Engineering">Computer Science and Engineering</option>
            <option value="Electronics and Communication Engineering">Electronics and Communication Engineering</option>
            <option value="Mathematics and Computing">Mathematics and Computing</option>
            <option value="Electrical Engineering">Electrical Engineering</option>
            <option value="Engineering Physics">Engineering Physics</option>
            <option value="Mechanical Engineering">Mechanical Engineering</option>
            <option value="Civil Engineering">Civil Engineering</option>
            <option value="Chemical Engineering">Chemical Engineering</option>
            <option value="Material Science and Engineering">Material Science and Engineering</option>
          </select>

          <input
            type="number"
            placeholder="Semester"
            min="1"
            max="8"
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            className="w-full border p-3 rounded-lg outline-none focus:ring-2 focus:ring-emerald-400 transition"
            disabled={loading}
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-700 text-white p-3 rounded-lg hover:bg-emerald-800 font-semibold transition disabled:opacity-50"
          >
            {loading ? "Creating Account..." : "Register"}
          </button>
        </form>

        <p className="text-center mt-5 text-sm text-gray-600">
          Already have an account?{" "}
          <Link to="/" className="text-emerald-700 font-semibold hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
