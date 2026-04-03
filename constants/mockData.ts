import { MatchItem, ProduceItem, RequirementItem, UserProfile } from '../types/models';

export const farmers: UserProfile[] = [
  {
    id: 'farm01',
    name: 'Ivy Green Farms',
    email: 'ivy@greenfarms.com',
    location: 'Nairobi',
    phone: '+254712345678',
    farmName: 'Ivy Green',
    password: 'password123',
  },
  {
    id: 'farm02',
    name: 'Sunset Harvest',
    email: 'sunset@harvest.co',
    location: 'Kisumu',
    phone: '+254722456789',
    farmName: 'Sunset Harvest',
    password: 'password123',
  },
];

export const buyers: UserProfile[] = [
  {
    id: 'buyer01',
    name: 'AgriCo Wholesale',
    email: 'contact@agricowholesale.com',
    location: 'Mombasa',
    phone: '+254701234567',
    businessName: 'AgriCo Wholesale',
    password: 'password123',
  },
  {
    id: 'buyer02',
    name: 'FreshMart Supermarket',
    email: 'procurement@freshmart.co',
    location: 'Nakuru',
    phone: '+254711987654',
    businessName: 'FreshMart Supermarket',
    password: 'password123',
  },
];

export const produceItems: ProduceItem[] = [
  {
    id: 'produce01',
    cropName: 'Maize',
    volumeKg: 2500,
    harvestDate: '2026-09-15',
    location: 'Nairobi',
  },
  {
    id: 'produce02',
    cropName: 'Tomatoes',
    volumeKg: 800,
    harvestDate: '2026-07-20',
    location: 'Kisumu',
  },
];

export const requirementItems: RequirementItem[] = [
  {
    id: 'req01',
    commodity: 'Maize',
    volumeKg: 3000,
    preferredDate: '2026-10-01',
    radiusKm: 120,
    location: 'Nairobi',
  },
  {
    id: 'req02',
    commodity: 'Tomatoes',
    volumeKg: 500,
    preferredDate: '2026-08-15',
    radiusKm: 80,
    location: 'Nakuru',
  },
];

export const matchItems: MatchItem[] = [
  {
    id: 'match01',
    name: 'AgriCo Wholesale',
    businessType: 'Commodity Trader',
    crop: 'Maize',
    volumeKg: 3000,
    distanceKm: 115,
    similarityScore: 87,
    location: 'Mombasa',
    type: 'buyer',
    imageUrl: 'https://images.unsplash.com/photo-1505740106531-4243f3831e3e?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'match02',
    name: 'FreshMart Supermarket',
    businessType: 'Retail Chains',
    crop: 'Tomatoes',
    volumeKg: 400,
    distanceKm: 75,
    similarityScore: 78,
    location: 'Nakuru',
    type: 'buyer',
    imageUrl: 'https://images.unsplash.com/photo-1506806732259-39c2d0268443?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'match03',
    name: 'Ivy Green Farms',
    businessType: 'Organic Farm',
    crop: 'Maize',
    volumeKg: 2400,
    distanceKm: 20,
    similarityScore: 92,
    location: 'Nairobi',
    type: 'farm',
    imageUrl: 'https://images.unsplash.com/photo-1470259078422-826894a1a55f?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'match04',
    name: 'Sunset Harvest',
    businessType: 'Mixed Crops',
    crop: 'Tomatoes',
    volumeKg: 800,
    distanceKm: 37,
    similarityScore: 81,
    location: 'Kisumu',
    type: 'farm',
    imageUrl: 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=800&q=80',
  },
];
