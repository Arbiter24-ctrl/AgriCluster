export type UserRole = 'farmer' | 'buyer' | null;

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'farmer' | 'buyer';
  phone?: string;
  location: string;
  address?: string;
  businessType?: string;
  farmName?: string;
  password?: string;
}

export type FarmerProfile = UserProfile;
export type BuyerProfile = UserProfile;

export interface ProduceItem {
  id: string;
  cropName: string;
  volumeKg: number;
  harvestDate: string;
  location: string;
  price?: number;
  bestBefore?: string;
  quality?: string;
  description?: string;
  certifications?: string[];
}

export interface RequirementItem {
  id: string;
  commodity: string;
  volumeKg: number;
  preferredDate: string;
  radiusKm: number;
  location: string;
}

export interface MatchItem {
  id: string;
  name: string;
  businessType: string;
  crop: string;
  volumeKg: number;
  distanceKm: number;
  similarityScore: number;
  location: string;
  type: 'farm' | 'buyer';
  imageUrl?: string;
}

export interface StatisticCard {
  title: string;
  value: number;
  subtitle: string;
}
