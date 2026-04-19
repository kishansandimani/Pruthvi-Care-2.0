export interface User {
  id: number;
  username: string;
  department: string;
  team: string;
}

export interface CarbonRecord {
  id: number;
  user_id: number;
  date: string;
  total_carbon: number;
  transport_data: string;
  food_data: string;
  electricity: number;
  lpg: number;
}

export interface LeaderboardEntry {
  user_id: number;
  score: number;
  badge: string;
  username: string;
  department: string;
  team: string;
}

export interface TransportInputs {
  car: number;
  bike: number;
  bus: number;
  train: number;
  aircraft: number;
}

export interface FoodInputs {
  veg: number;
  nonVeg: number;
  processed: number;
}
