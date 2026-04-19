import React, { useState } from "react";
import { TransportInputs, FoodInputs } from "../types";
import { Car, Bike, Bus, Train, Plane, Leaf, Zap, Flame } from "lucide-react";
import { cn } from "../lib/utils";

interface DashboardProps {
  onCalculate: (data: {
    totalCarbon: number;
    transportData: TransportInputs;
    foodData: FoodInputs;
    electricity: number;
    lpg: number;
  }) => void;
}

const EMISSION_FACTORS = {
  transport: {
    car: 0.21,
    bike: 0.1,
    bus: 0.05,
    train: 0.04,
    aircraft: 0.255
  },
  food: {
    veg: 2,
    nonVeg: 7,
    processed: 5
  },
  electricity: 0.82,
  lpg: 2.98
};

export default function Dashboard({ onCalculate }: DashboardProps) {
  const [transport, setTransport] = useState<TransportInputs>({ car: 0, bike: 0, bus: 0, train: 0, aircraft: 0 });
  const [food, setFood] = useState<FoodInputs>({ veg: 0, nonVeg: 0, processed: 0 });
  const [electricity, setElectricity] = useState(0);
  const [lpg, setLpg] = useState(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const transportEmission = 
      transport.car * EMISSION_FACTORS.transport.car +
      transport.bike * EMISSION_FACTORS.transport.bike +
      transport.bus * EMISSION_FACTORS.transport.bus +
      transport.train * EMISSION_FACTORS.transport.train +
      transport.aircraft * EMISSION_FACTORS.transport.aircraft;

    const foodEmission = 
      food.veg * EMISSION_FACTORS.food.veg +
      food.nonVeg * EMISSION_FACTORS.food.nonVeg +
      food.processed * EMISSION_FACTORS.food.processed;

    const electricityEmission = electricity * EMISSION_FACTORS.electricity;
    const lpgEmission = lpg * EMISSION_FACTORS.lpg;

    const totalCarbon = transportEmission + foodEmission + electricityEmission + lpgEmission;

    onCalculate({
      totalCarbon,
      transportData: transport,
      foodData: food,
      electricity,
      lpg
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 bg-white/50 backdrop-blur-xl p-8 rounded-3xl border border-white/20 shadow-2xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Transportation */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold flex items-center gap-2 text-emerald-800">
            <Car className="w-6 h-6" /> Transportation (km)
          </h3>
          <div className="grid grid-cols-2 gap-4">
            {Object.keys(transport).map((key) => (
              <div key={key} className="space-y-1">
                <label className="text-xs font-semibold uppercase text-emerald-600 opacity-70">{key}</label>
                <input
                  type="number"
                  min="0"
                  value={(transport as any)[key]}
                  onChange={(e) => setTransport({ ...transport, [key]: parseInt(e.target.value) || 0 })}
                  className="w-full bg-white/50 border border-emerald-100 rounded-xl px-4 py-2 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Food */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold flex items-center gap-2 text-emerald-800">
            <Leaf className="w-6 h-6" /> Food (days/quantity)
          </h3>
          <div className="grid grid-cols-1 gap-4">
            {Object.keys(food).map((key) => (
              <div key={key} className="flex items-center justify-between gap-4">
                <label className="text-sm font-medium text-emerald-700 capitalize">{key.replace(/([A-Z])/g, ' $1')}</label>
                <input
                  type="number"
                  min="0"
                  value={(food as any)[key]}
                  onChange={(e) => setFood({ ...food, [key]: parseInt(e.target.value) || 0 })}
                  className="w-32 bg-white/50 border border-emerald-100 rounded-xl px-4 py-2 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Utilities */}
        <div className="space-y-4 md:col-span-2">
          <h3 className="text-xl font-bold flex items-center gap-2 text-emerald-800">
            <Zap className="w-6 h-6" /> Utilities
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-sm font-medium text-emerald-700 flex items-center gap-2">
                <Zap className="w-4 h-4 text-yellow-500" /> Electricity (Units)
              </label>
              <input
                type="number"
                min="0"
                value={electricity}
                onChange={(e) => setElectricity(parseInt(e.target.value) || 0)}
                className="w-full bg-white/50 border border-emerald-100 rounded-xl px-4 py-2 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-emerald-700 flex items-center gap-2">
                <Flame className="w-4 h-4 text-orange-500" /> LPG Usage (kg)
              </label>
              <input
                type="number"
                min="0"
                value={lpg}
                onChange={(e) => setLpg(parseInt(e.target.value) || 0)}
                className="w-full bg-white/50 border border-emerald-100 rounded-xl px-4 py-2 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              />
            </div>
          </div>
        </div>
      </div>

      <button
        type="submit"
        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-200 transition-all transform hover:scale-[1.02] active:scale-95"
      >
        Calculate Carbon Footprint
      </button>
    </form>
  );
}
