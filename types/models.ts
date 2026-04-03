export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  location: string;
  address?: string;
  farmName?: string; // If they're selling produce
  businessName?: string; // If they're buying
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

export interface ClusterInfo {
  id: string;
  name: string;
  location: string;
  farmCount: number;
  radiusKm: number;
  totalVolumeKg: number;
  viabilityScore: number;
  centroid: { latitude: number; longitude: number };
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
}

export interface ChatThread {
  threadId: string;
  matchId: string;
  lastActive: string;
  unread: number;
  lastMessage: string;
}

export interface StatisticCard {
  title: string;
  value: number;
  subtitle: string;
}
