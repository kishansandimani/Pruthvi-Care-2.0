import React from "react";
import { LeaderboardEntry } from "../types";
import { Trophy, Medal, Award } from "lucide-react";

interface LeaderboardProps {
  entries: LeaderboardEntry[];
  onFilterChange: (filter: string, value: string) => void;
}

export default function Leaderboard({ entries, onFilterChange }: LeaderboardProps) {
  return (
    <div className="bg-white/40 backdrop-blur-md rounded-3xl p-6 border border-white/20">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-bold text-emerald-900 flex items-center gap-2">
          <Trophy className="w-6 h-6 text-yellow-500" /> Eco Leaderboard
        </h3>
        <div className="flex gap-2">
          <select 
            onChange={(e) => onFilterChange("department", e.target.value)}
            className="bg-white/50 border border-emerald-100 rounded-lg px-2 py-1 text-xs outline-none"
          >
            <option value="">All Depts</option>
            <option value="IT">IT</option>
            <option value="HR">HR</option>
            <option value="Sales">Sales</option>
          </select>
        </div>
      </div>

      <div className="space-y-3">
        {entries.map((entry, i) => (
          <div 
            key={entry.user_id} 
            className="flex items-center justify-between p-4 bg-white/60 rounded-2xl border border-emerald-50 transition-all hover:translate-x-1"
          >
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 flex items-center justify-center font-bold text-emerald-700 bg-emerald-100 rounded-full">
                {i + 1}
              </div>
              <div>
                <p className="font-bold text-emerald-900">{entry.username}</p>
                <p className="text-xs text-emerald-600 opacity-70">{entry.department} • {entry.team}</p>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-1 justify-end">
                {entry.badge === "Eco Hero" && <Medal className="w-4 h-4 text-emerald-500" />}
                {entry.badge === "Eco Intermediate" && <Award className="w-4 h-4 text-blue-500" />}
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                  entry.badge === "Eco Hero" ? "bg-emerald-100 text-emerald-700" :
                  entry.badge === "Eco Intermediate" ? "bg-blue-100 text-blue-700" :
                  "bg-slate-100 text-slate-700"
                }`}>
                  {entry.badge}
                </span>
              </div>
              <p className="text-sm font-mono font-bold text-emerald-800">{entry.score.toFixed(2)} kg</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
