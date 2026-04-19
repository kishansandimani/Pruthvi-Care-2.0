import React, { useState } from "react";
import { User } from "../types";
import { LogIn, UserPlus, Leaf } from "lucide-react";

interface AuthProps {
  onLogin: (user: User) => void;
}

export default function Auth({ onLogin }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [department, setDepartment] = useState("IT");
  const [team, setTeam] = useState("Alpha");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    const endpoint = isLogin ? "/api/auth/login" : "/api/auth/signup";
    const body = isLogin ? { username, password } : { username, password, department, team };

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (data.success) {
        onLogin(isLogin ? data.user : { id: data.userId, username, department, team });
      } else {
        setError(data.error || "Something went wrong");
      }
    } catch (err) {
      setError("Server connection failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-400 via-teal-300 to-sky-400 p-6">
      <div className="w-full max-w-md bg-white/30 backdrop-blur-2xl p-8 rounded-[40px] border border-white/40 shadow-2xl">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-200 mb-4">
            <Leaf className="text-white w-10 h-10" />
          </div>
          <h1 className="text-3xl font-black text-emerald-900 tracking-tight">EcoVision</h1>
          <p className="text-emerald-800/60 font-medium">Visualize your footprint</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-white/50 border border-white/20 rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-emerald-500 transition-all placeholder:text-emerald-800/40"
              required
            />
          </div>
          <div>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white/50 border border-white/20 rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-emerald-500 transition-all placeholder:text-emerald-800/40"
              required
            />
          </div>

          {!isLogin && (
            <div className="grid grid-cols-2 gap-4">
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="bg-white/50 border border-white/20 rounded-2xl px-4 py-4 outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="IT">IT</option>
                <option value="HR">HR</option>
                <option value="Sales">Sales</option>
              </select>
              <select
                value={team}
                onChange={(e) => setTeam(e.target.value)}
                className="bg-white/50 border border-white/20 rounded-2xl px-4 py-4 outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="Alpha">Alpha</option>
                <option value="Beta">Beta</option>
                <option value="Gamma">Gamma</option>
              </select>
            </div>
          )}

          {error && <p className="text-red-600 text-sm font-bold text-center">{error}</p>}

          <button
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-200 transition-all transform active:scale-95 flex items-center justify-center gap-2"
          >
            {isLogin ? <LogIn className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
            {isLogin ? "Sign In" : "Create Account"}
          </button>
        </form>

        <div className="mt-8 text-center">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-emerald-900 font-bold hover:underline"
          >
            {isLogin ? "New here? Create an account" : "Already have an account? Sign in"}
          </button>
        </div>
      </div>
    </div>
  );
}
