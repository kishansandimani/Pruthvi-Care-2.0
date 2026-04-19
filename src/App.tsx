/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from "react";
import { GoogleGenAI } from "@google/genai";
import { User, CarbonRecord, LeaderboardEntry } from "./types";
import Auth from "./components/Auth";
import Dashboard from "./components/Dashboard";
import Visualizer from "./components/Visualizer";
import Leaderboard from "./components/Leaderboard";
import HistoryChart from "./components/HistoryChart";
import { Leaf, LogOut, Quote, Sparkles, TreeDeciduous } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [history, setHistory] = useState<CarbonRecord[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [dailyThought, setDailyThought] = useState("");
  const [aiSuggestion, setAiSuggestion] = useState("");
  const [currentScore, setCurrentScore] = useState(0);

  const ai = useMemo(() => new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }), []);

  useEffect(() => {
    if (user) {
      fetchHistory();
      fetchLeaderboard();
      generateDailyThought();
    }
  }, [user]);

  const fetchHistory = async () => {
    if (!user) return;
    const res = await fetch(`/api/carbon/history/${user.id}`);
    const data = await res.json();
    setHistory(data);
    if (data.length > 0) {
      setCurrentScore(data[data.length - 1].total_carbon);
    }
  };

  const fetchLeaderboard = async (filter?: string, value?: string) => {
    let url = "/api/leaderboard";
    if (filter && value) url += `?filter=${filter}&value=${value}`;
    const res = await fetch(url);
    const data = await res.json();
    setLeaderboard(data);
  };

  const generateDailyThought = async () => {
    try {
      const date = new Date().toDateString();
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Generate a short, inspiring "Eco Thought of the Day" for ${date}. Keep it under 15 words.`,
      });
      setDailyThought(response.text || "Small steps lead to big changes for our planet.");
    } catch (error) {
      console.error("AI Error:", error);
      setDailyThought("Every small action counts towards a greener future.");
    }
  };

  const generateSuggestion = async (totalCarbon: number) => {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `A user just produced ${totalCarbon.toFixed(2)} kg of carbon today. Give one specific, actionable, and encouraging tip to reduce this. Keep it under 20 words.`,
      });
      setAiSuggestion(response.text || "Try walking for short distances to reduce your footprint!");
    } catch (error) {
      setAiSuggestion("Great job tracking! Try reducing meat consumption to lower your score further.");
    }
  };

  const handleCalculate = async (data: any) => {
    if (!user) return;
    const res = await fetch("/api/carbon/record", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, userId: user.id, date: new Date().toISOString() })
    });
    if (res.ok) {
      setCurrentScore(data.totalCarbon);
      fetchHistory();
      fetchLeaderboard();
      generateSuggestion(data.totalCarbon);
    }
  };

  if (!user) {
    return <Auth onLogin={setUser} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-sky-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/60 backdrop-blur-xl p-6 rounded-[32px] border border-white/40 shadow-xl">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-200">
              <Leaf className="text-white w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-emerald-900">EcoVision</h1>
              <p className="text-sm font-bold text-emerald-700">Welcome, {user.username} <span className="text-emerald-400">| {user.department}</span></p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center gap-3 bg-emerald-100/50 px-4 py-2 rounded-2xl border border-emerald-200">
              <Quote className="w-4 h-4 text-emerald-600" />
              <p className="text-xs font-bold text-emerald-800 italic">"{dailyThought}"</p>
            </div>
            <button 
              onClick={() => setUser(null)}
              className="p-3 bg-white hover:bg-red-50 text-red-500 rounded-2xl border border-red-100 transition-all active:scale-95"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Input & History */}
          <div className="lg:col-span-2 space-y-8">
            <Dashboard onCalculate={handleCalculate} />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <HistoryChart data={history} />
              <div className="bg-emerald-600 rounded-3xl p-6 text-white shadow-xl flex flex-col justify-between relative overflow-hidden">
                <TreeDeciduous className="absolute -right-4 -bottom-4 w-32 h-32 opacity-20 rotate-12" />
                <div>
                  <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
                    <Sparkles className="w-5 h-5" /> AI Suggestion
                  </h3>
                  <p className="text-emerald-50 font-medium leading-relaxed">
                    {aiSuggestion || "Start tracking your daily activities to get personalized eco-tips!"}
                  </p>
                </div>
                <div className="mt-4 pt-4 border-t border-emerald-500/50">
                  <p className="text-xs font-bold uppercase tracking-wider opacity-70">Current Status</p>
                  <p className="text-2xl font-black">
                    {currentScore < 10 ? "Eco Hero 🟢" : currentScore < 25 ? "Eco Intermediate 🟡" : "Eco Beginner 🔴"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Visualizer & Leaderboard */}
          <div className="space-y-8">
            <div className="bg-white/60 backdrop-blur-xl p-6 rounded-[32px] border border-white/40 shadow-xl">
              <h3 className="text-lg font-bold text-emerald-900 mb-4">Virtual Environment</h3>
              <Visualizer carbonScore={currentScore} />
              <p className="mt-4 text-xs text-emerald-700 font-medium text-center opacity-70">
                Your environment heals as your carbon footprint decreases.
              </p>
            </div>

            <Leaderboard 
              entries={leaderboard} 
              onFilterChange={(f, v) => fetchLeaderboard(f, v)} 
            />
          </div>

        </div>
      </div>
    </div>
  );
}

