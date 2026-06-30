import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";

import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";

import Dashboard from "./pages/Dashboard";

import Resources from "./pages/Resources/Resources";
import Subject from "./pages/Resources/Subject";
import Chapter from "./pages/Resources/Chapter";

import Community from "./pages/Community";
import LostFound from "./pages/LostFound";
import Map from "./pages/Map";
import Admin from "./pages/Admin";
import Stories from "./pages/Stories";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>

          {/* Public Authentication Pages */}
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Authenticated Pages — Protected by ProtectedRoute */}
          <Route element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            <Route path="/dashboard" element={<Dashboard />} />

            <Route path="/resources" element={<Resources />} />
            <Route path="/resources/:subjectId" element={<Subject />} />
            <Route path="/resources/:subjectId/:chapterId" element={<Chapter />} />

            <Route path="/community" element={<Community />} />
            <Route path="/lostfound" element={<LostFound />} />
            <Route path="/map" element={<Map />} />
            <Route path="/stories" element={<Stories />} />
            <Route path="/admin" element={
              <ProtectedRoute adminOnly={true}>
                <Admin />
              </ProtectedRoute>
            } />
          </Route>

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;