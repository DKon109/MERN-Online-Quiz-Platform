import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AdminRoute from "./components/AdminRoute.jsx";
import GuestOnlyRoute from "./components/GuestOnlyRoute.jsx";
import Home from "./pages/Home.jsx";
import Admin from "./pages/Admin.jsx";
import NotFound from "./pages/NotFound.jsx";
import Login from "./components/Login.jsx";
import Register from "./components/Register.jsx";
import Quiz from "./components/Quiz.jsx";
import Leaderboard from "./components/Leaderboard.jsx";
import Attempts from "./components/Attempts.jsx";

// Decorative Kahoot-style shapes scattered around the viewport edges.
// Kept near the margins so the centred content cards stay clear.
const BG_SHAPES = [
  { type: "triangle", size: 74, color: "var(--k-red)", op: 0.9, rot: -12, top: "7%", left: "5%" },
  { type: "circle", outline: true, size: 66, color: "var(--k-yellow)", op: 0.85, top: "16%", left: "17%" },
  { type: "diamond", size: 58, color: "var(--k-blue)", op: 0.9, rot: 8, top: "9%", right: "7%" },
  { type: "square", size: 52, color: "var(--k-green)", op: 0.85, rot: -10, top: "22%", right: "17%" },
  { type: "circle", size: 40, color: "var(--k-pink)", op: 0.9, top: "40%", left: "4%" },
  { type: "triangle", size: 60, color: "var(--k-teal)", op: 0.85, rot: 18, top: "60%", left: "8%" },
  { type: "diamond", size: 50, color: "var(--k-yellow)", op: 0.9, rot: -6, top: "80%", left: "6%" },
  { type: "square", outline: true, size: 60, color: "var(--k-red)", op: 0.85, rot: 12, top: "44%", right: "5%" },
  { type: "circle", size: 46, color: "var(--k-green)", op: 0.9, top: "64%", right: "8%" },
  { type: "triangle", size: 56, color: "var(--k-pink)", op: 0.85, rot: -20, top: "83%", right: "12%" },
  { type: "square", size: 44, color: "var(--k-blue)", op: 0.9, rot: 16, bottom: "6%", left: "22%" },
  { type: "circle", outline: true, size: 50, color: "var(--k-yellow)", op: 0.85, bottom: "9%", left: "42%" },
  { type: "diamond", size: 48, color: "var(--k-red)", op: 0.9, rot: 10, bottom: "11%", right: "30%" },
];

function BackgroundShapes() {
  return (
    <div className="bg-layer" aria-hidden="true">
      {BG_SHAPES.map((s, i) => (
        <span
          key={i}
          className={`bg-shape ${s.type}${s.outline ? " outline" : ""}`}
          style={{
            "--size": `${s.size}px`,
            "--shape-color": s.color,
            "--op": s.op,
            "--rot": `${s.rot ?? 0}deg`,
            top: s.top,
            bottom: s.bottom,
            left: s.left,
            right: s.right,
          }}
        />
      ))}
    </div>
  );
}

export default function App() {
  return (
    <div style={{ padding: "1rem 1.5rem" }}>
      <BackgroundShapes />
      <Navbar />
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route
          path="/login"
          element={
            <GuestOnlyRoute>
              <Login />
            </GuestOnlyRoute>
          }
        />
        <Route
          path="/register"
          element={
            <GuestOnlyRoute>
              <Register />
            </GuestOnlyRoute>
          }
        />

        {/* Authenticated routes */}
        <Route
          path="/play"
          element={
            <ProtectedRoute>
              <Quiz />
            </ProtectedRoute>
          }
        />
        <Route
          path="/leaderboard"
          element={
            <ProtectedRoute>
              <Leaderboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/history"
          element={
            <ProtectedRoute>
              <Attempts />
            </ProtectedRoute>
          }
        />

        {/* Admin-only route */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <Admin />
            </AdminRoute>
          }
        />

        {/* Catch-all 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}
