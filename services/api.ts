import { buyers, farmers, matchItems, produceItems, requirementItems } from '../constants/mockData';
import { BuyerProfile, ChatThread, ClusterInfo, FarmerProfile, MatchItem, NotificationItem, ProduceItem, RequirementItem, StatisticCard } from '../types/models';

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

export async function fetchClusters(role: 'farmer' | 'buyer'): Promise<ClusterInfo[]> {
  await delay(600);
  const matches = await fetchMatches(role);

  // Mock DBSCAN cluster grouping / viability score
  const clusterByArea = [
    { id: 'cluster-1', name: 'Nairobi Supply Cluster', location: 'Nairobi County', farmCount: 7, radiusKm: 12, totalVolumeKg: 38000, centroid: { latitude: -1.2921, longitude: 36.8219 } },
    { id: 'cluster-2', name: 'Rift Valley Cluster', location: 'Nakuru Region', farmCount: 5, radiusKm: 18, totalVolumeKg: 25000, centroid: { latitude: -0.3031, longitude: 36.0800 } },
  ];

  return clusterByArea.map((c) => ({
    ...c,
    viabilityScore: Number(((c.totalVolumeKg / Math.max(c.radiusKm, 1)) / 250).toFixed(1)),
  }));
}

export async function fetchSemanticMatches(role: 'farmer' | 'buyer', query: string): Promise<MatchItem[]> {
  await delay(500);
  const all = await fetchMatches(role);
  return all
    .map((item) => ({ ...item, similarityScore: Math.max(40, Math.min(100, Math.round(100 - Math.abs(query.length - item.crop.length) * 2 + Math.random() * 10))) }))
    .sort((a, b) => b.similarityScore - a.similarityScore);
}

export async function fetchNotifications(role: 'farmer' | 'buyer'): Promise<NotificationItem[]> {
  await delay(300);
  return [
    { id: 'n-1', title: 'New match found', message: 'A buyer match with high similarity score is available.', time: '2m ago', read: false },
    { id: 'n-2', title: 'Cluster update', message: 'A nearby supply cluster just got 4 more farms.', time: '12m ago', read: true },
    { id: 'n-3', title: 'Action required', message: 'Please confirm the latest request from Nairobi buyer.', time: '1h ago', read: false },
  ];
}

export async function fetchChatThreads(role: 'farmer' | 'buyer'): Promise<ChatThread[]> {
  await delay(350);
  return [
    { threadId: 't-1', matchId: 'match-101', lastActive: '5m ago', unread: 2, lastMessage: 'Are you ready to dispatch 2 tons of maize?' },
    { threadId: 't-2', matchId: 'match-102', lastActive: '1h ago', unread: 0, lastMessage: 'Let’s finalize the delivery schedule.' },
  ];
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
