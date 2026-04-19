import React from "react";
import { motion } from "framer-motion";
import { Bird, Sun, Cloud, TreePine, Waves } from "lucide-react";

interface VisualizerProps {
  carbonScore: number; // 0 to 50+
}

export default function Visualizer({ carbonScore }: VisualizerProps) {
  // Determine environment state
  const isLow = carbonScore < 10;
  const isMedium = carbonScore >= 10 && carbonScore < 25;
  const isHigh = carbonScore >= 25;

  // Visual parameters
  const treeCount = Math.max(0, 10 - Math.floor(carbonScore / 5));
  const skyColor = isHigh ? "bg-slate-500" : isMedium ? "bg-blue-200" : "bg-sky-300";
  const waterColor = isHigh ? "text-slate-600" : isMedium ? "text-blue-400" : "text-cyan-400";
  const hazeOpacity = Math.min(0.8, carbonScore / 60);

  return (
    <div className={`relative w-full h-64 rounded-2xl overflow-hidden transition-colors duration-1000 ${skyColor}`}>
      {/* Sun/Smog */}
      <motion.div 
        animate={{ 
          scale: isHigh ? 0.8 : 1,
          opacity: isHigh ? 0.3 : 1,
          y: [0, -10, 0]
        }}
        transition={{ duration: 4, repeat: Infinity }}
        className="absolute top-6 right-10"
      >
        <Sun className={`w-16 h-16 ${isHigh ? "text-orange-200" : "text-yellow-400"} fill-current`} />
      </motion.div>

      {/* Haze/Smoke Layer */}
      <div 
        className="absolute inset-0 bg-slate-900 pointer-events-none transition-opacity duration-1000"
        style={{ opacity: hazeOpacity }}
      />

      {/* Clouds/Smoke */}
      <div className="absolute top-10 left-0 w-full flex justify-around opacity-60">
        {[1, 2, 3].map((i) => (
          <motion.div
            key={i}
            animate={{ x: [-20, 20, -20] }}
            transition={{ duration: 5 + i, repeat: Infinity }}
          >
            <Cloud className={`w-12 h-12 ${isHigh ? "text-slate-400" : "text-white"} fill-current`} />
          </motion.div>
        ))}
      </div>

      {/* Birds (only for low/medium) */}
      {!isHigh && (
        <div className="absolute top-20 left-1/4">
          <motion.div
            animate={{ 
              x: [0, 100, 0],
              y: [0, -20, 0],
              rotate: [0, 10, -10, 0]
            }}
            transition={{ duration: 10, repeat: Infinity }}
          >
            <Bird className="w-6 h-6 text-slate-700" />
          </motion.div>
        </div>
      )}

      {/* Ground/Grass */}
      <div className={`absolute bottom-0 w-full h-24 transition-colors duration-1000 ${isHigh ? "bg-stone-700" : isMedium ? "bg-green-700" : "bg-emerald-500"}`}>
        <div className="flex justify-center items-end h-full px-4 gap-2">
          {Array.from({ length: treeCount }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: i * 0.1 }}
            >
              <TreePine className={`w-12 h-12 ${isHigh ? "text-stone-800" : "text-green-900"} fill-current`} />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Water */}
      <div className="absolute bottom-0 right-0 w-1/3 h-12">
        <motion.div
          animate={{ x: [-5, 5, -5] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <Waves className={`w-full h-full ${waterColor} fill-current`} />
        </motion.div>
      </div>

      {/* Score Overlay */}
      <div className="absolute top-4 left-4 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full border border-white/30">
        <span className="text-sm font-bold text-white">
          Trees: {treeCount} | Carbon: {carbonScore.toFixed(1)} kg
        </span>
      </div>
    </div>
  );
}
