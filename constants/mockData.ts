import {
    MatchItem,
    ProduceItem,
    RequirementItem,
    UserProfile,
} from "../types/models";

export const farmers: UserProfile[] = [
  {
    id: "farm01",
    name: "Maria Santos Farm",
    email: "maria@santosfarmph.com",
    location: "Tagum City",
    phone: "+63-82-123-4567",
    farmName: "Maria Santos Farm",
    password: "password123",
  },
  {
    id: "farm02",
    name: "Flores Valley Cacao",
    email: "contact@floresvalley.ph",
    location: "Mawao, Tagum",
    phone: "+63-96-234-5678",
    farmName: "Flores Valley Cacao",
    password: "password123",
  },
];

export const buyers: UserProfile[] = [
  {
    id: "buyer01",
    name: "Mindanao Fresh Traders",
    email: "sales@mindanaofresh.ph",
    location: "Davao City",
    phone: "+63-82-111-2222",
    businessName: "Mindanao Fresh Traders",
    password: "password123",
  },
  {
    id: "buyer02",
    name: "Angel Farms Distribution",
    email: "procurement@angelfarms.ph",
    location: "Tagum City",
    phone: "+63-82-333-4444",
    businessName: "Angel Farms Distribution",
    password: "password123",
  },
];

export const produceItems: ProduceItem[] = [
  {
    id: "produce01",
    cropName: "Cacao",
    volumeKg: 1200,
    harvestDate: "2026-09-15",
    location: "Tagum City",
  },
  {
    id: "produce02",
    cropName: "Mango",
    volumeKg: 2400,
    harvestDate: "2026-07-20",
    location: "Mawao",
  },
];

export const requirementItems: RequirementItem[] = [
  {
    id: "req01",
    commodity: "Cacao",
    volumeKg: 1500,
    preferredDate: "2026-10-01",
    radiusKm: 50,
    location: "Tagum City",
  },
  {
    id: "req02",
    commodity: "Mango",
    volumeKg: 2000,
    preferredDate: "2026-08-15",
    radiusKm: 100,
    location: "Davao City",
  },
];

export const matchItems: MatchItem[] = [
  {
    id: "match01",
    name: "Mindanao Fresh Traders",
    businessType: "Commodity Trader",
    crop: "Cacao",
    volumeKg: 1500,
    distanceKm: 45,
    similarityScore: 87,
    location: "Davao City",
    type: "buyer",
    imageUrl:
      "https://images.unsplash.com/photo-1505740106531-4243f3831e3e?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "match02",
    name: "Angel Farms Distribution",
    businessType: "Distribution Center",
    crop: "Mango",
    volumeKg: 1800,
    distanceKm: 12,
    similarityScore: 78,
    location: "Tagum City",
    type: "buyer",
    imageUrl:
      "https://images.unsplash.com/photo-1506806732259-39c2d0268443?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "match03",
    name: "Maria Santos Farm",
    businessType: "Organic Farm",
    crop: "Cacao",
    volumeKg: 1200,
    distanceKm: 8,
    similarityScore: 92,
    location: "Tagum City",
    type: "farm",
    imageUrl:
      "https://images.unsplash.com/photo-1470259078422-826894a1a55f?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "match04",
    name: "Flores Valley Cacao",
    businessType: "Specialty Crops",
    crop: "Mango",
    volumeKg: 2400,
    distanceKm: 28,
    similarityScore: 81,
    location: "Mawao, Tagum",
    type: "farm",
    imageUrl:
      "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=800&q=80",
  },
];
