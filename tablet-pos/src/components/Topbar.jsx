import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Topbar() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const now = new Date();
  const time = now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  const date = now.toLocaleDateString("id-ID", { weekday: "short", month: "short", day: "numeric" });

  const handleLogout = async () => {
    if (window.confirm("Apakah Anda yakin ingin logout?")) {
      try {
        await logout();
        navigate("/login");
      } catch (err) {
        console.error("Logout error:", err);
      }
    }
  };

  return (
    <header className="flex items-center justify-between gap-4 mb-8 px-6 py-4 bg-white/40 backdrop-blur border border-white/20 rounded-xl shadow-sm">
      <div>
        <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
          Selamat Datang
        </div>
        <div className="text-sm text-slate-500">{date} • {time}</div>
      </div>

      <div className="flex items-center gap-4">
        <div className="text-right">
          <div className="text-sm font-medium text-slate-700">
            {user?.name || "Admin"}
          </div>
          <div className="text-xs text-slate-500">Online</div>
        </div>
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-bold shadow-md">
          {user?.name ? user.name.charAt(0).toUpperCase() : "A"}
        </div>
        <button
          onClick={handleLogout}
          className="ml-4 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition-colors"
          title="Logout"
        >
          Logout
        </button>
      </div>
    </header>
  );
}