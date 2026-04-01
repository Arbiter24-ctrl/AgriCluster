import { buyers, farmers, matchItems, produceItems, requirementItems } from '../constants/mockData';
import { BuyerProfile, FarmerProfile, MatchItem, ProduceItem, RequirementItem, StatisticCard } from '../types/models';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function fetchDashboardStats(role: 'farmer' | 'buyer'): Promise<StatisticCard[]> {
  await delay(600);

  if (role === 'farmer') {
    return [
      { title: 'Total Produce', value: produceItems.length, subtitle: 'Items listed' },
      { title: 'Active Matches', value: 5, subtitle: 'Open leads' },
      { title: 'Nearby Buyers', value: buyers.length, subtitle: 'Within 150km' },
    ];
  }

  return [
    { title: 'Requests', value: requirementItems.length, subtitle: 'Active sourcing needs' },
    { title: 'Recommended Farms', value: farmers.length, subtitle: 'Quality matches' },
    { title: 'Open Matches', value: 4, subtitle: 'Fresh leads' },
  ];
}

export async function fetchMatches(role: 'farmer' | 'buyer'): Promise<MatchItem[]> {
  await delay(550);

  if (role === 'farmer') {
    return matchItems.filter((item) => item.type === 'buyer');
  }

  return matchItems.filter((item) => item.type === 'farm');
}

export async function fetchMapMarkers(role: 'farmer' | 'buyer'): Promise<MatchItem[]> {
  await delay(500);
  return fetchMatches(role);
}

export async function submitProduce(produce: Omit<ProduceItem, 'id'>): Promise<ProduceItem> {
  await delay(600);
  const newItem: ProduceItem = { id: `produce-${Date.now()}`, ...produce };
  produceItems.push(newItem);
  return newItem;
}

export async function submitRequirement(req: Omit<RequirementItem, 'id'>): Promise<RequirementItem> {
  await delay(600);
  const newItem: RequirementItem = { id: `req-${Date.now()}`, ...req };
  requirementItems.push(newItem);
  return newItem;
}

export async function fetchUserByRole(role: 'farmer' | 'buyer'): Promise<FarmerProfile | BuyerProfile> {
  await delay(350);
  return role === 'farmer' ? farmers[0] : buyers[0];
}

export async function login(email: string, password: string): Promise<{ profile: FarmerProfile | BuyerProfile; role: 'farmer' | 'buyer' }> {
  await delay(600);

  // Check farmers
  const farmer = farmers.find(f => f.email === email && f.password === password);
  if (farmer) {
    return { profile: farmer, role: 'farmer' };
  }

  // Check buyers
  const buyer = buyers.find(b => b.email === email && b.password === password);
  if (buyer) {
    return { profile: buyer, role: 'buyer' };
  }

  throw new Error('Invalid credentials');
}
