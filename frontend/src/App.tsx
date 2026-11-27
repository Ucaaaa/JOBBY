
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./contexts/Auth";
import Layout from "./components/Layout";
import AuthPage from "./pages/Auth";
import Overview from "./pages/Overview";
import Applications from "./pages/Applications";
import Tracker from "./pages/Tracker";
import CalendarPage from "./pages/Calendar";
import Companies from "./pages/Companies";
import Notes from "./pages/Notes";
import Telegram from "./pages/Telegram";
import Recovery from "./pages/Recovery";
import Profile from "./pages/Profile";
import { Sparkles } from "lucide-react";

function Protected() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="sky-bg grid min-h-screen place-items-center p-6">
        <div className="text-center">
          <div className="mx-auto grid h-16 w-16 animate-bounce place-items-center rounded-2xl border-2 border-choc bg-butter shadow-[4px_4px_0px_#49352c]">
            <Sparkles size={28} className="text-choc" />
          </div>
          <h2 className="mt-5 font-head text-2xl font-extrabold text-choc">
            Getting things ready!
          </h2>
          <p className="mt-2 text-sm text-choc/55">
            Your career space is loading...
          </p>
          <div className="mx-auto mt-5 h-2 w-40 overflow-hidden rounded-full border border-choc bg-paper">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-coral" />
          </div>
        </div>
      </div>
    );
  }

  return user ? <Layout /> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      <Route path="/forgot-password" element={<Recovery mode="forgot" />} />
      <Route path="/reset-password" element={<Recovery mode="reset" />} />

      <Route element={<Protected />}>
        <Route path="/" element={<Overview />} />
        <Route path="/applications" element={<Applications />} />
        <Route path="/tracker" element={<Tracker />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/companies" element={<Companies />} />
        <Route path="/notes" element={<Notes />} />
        <Route path="/telegram" element={<Telegram />} />
        <Route path="/profile" element={<Profile />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}