import {
    buyers,
    farmers,
    matchItems,
    produceItems,
    requirementItems,
} from "../constants/mockData";
import {
    ChatThread,
    ClusterInfo,
    MatchItem,
    NotificationItem,
    ProduceItem,
    RequirementItem,
    StatisticCard,
    UserProfile,
} from "../types/models";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function fetchDashboardStats(): Promise<StatisticCard[]> {
  await delay(600);

  return [
    {
      title: "Total Produce Listed",
      value: produceItems.length,
      subtitle: "Items in inventory",
    },
    { title: "Active Matches", value: 9, subtitle: "Buy & sell opportunities" },
    {
      title: "Available Connections",
      value: farmers.length + buyers.length,
      subtitle: "Farmers & buyers",
    },
  ];
}

export async function fetchMatches(
  limit: number = 50,
  offset: number = 0,
  userPostedRequirements?: any[],
  userPostedProduce?: any[],
): Promise<MatchItem[]> {
  await delay(550);

  // Smart matching logic
  let matches: MatchItem[] = [];

  // If user has posted requirements, show farmers with matching produce
  if (userPostedRequirements && userPostedRequirements.length > 0) {
    for (const requirement of userPostedRequirements) {
      // Find all matches for this requirement
      const requirementMatches = matchItems.filter(
        (item) =>
          item.crop.toLowerCase() === requirement.commodity.toLowerCase() &&
          item.type === "farm",
      );
      matches = [...matches, ...requirementMatches];
    }
  }

  // If user has posted produce, show buyers with matching requirements
  if (userPostedProduce && userPostedProduce.length > 0) {
    for (const produce of userPostedProduce) {
      // Find all buyers looking for this crop
      const produceMatches = matchItems.filter(
        (item) =>
          item.crop.toLowerCase() === produce.cropName.toLowerCase() &&
          item.type === "buyer",
      );
      matches = [...matches, ...produceMatches];
    }
  }

  // If no posts, return all matches
  if (matches.length === 0) {
    matches = matchItems;
  }

  // Remove duplicates
  const uniqueMatches = Array.from(
    new Map(matches.map((item) => [item.id, item])).values(),
  );

  // Apply pagination
  return uniqueMatches.slice(offset, offset + limit);
}

export async function fetchMapMarkers(): Promise<MatchItem[]> {
  await delay(500);
  return matchItems;
}

export async function submitProduce(
  produce: Omit<ProduceItem, "id">,
): Promise<ProduceItem> {
  await delay(600);
  const newItem: ProduceItem = { id: `produce-${Date.now()}`, ...produce };
  produceItems.push(newItem);
  return newItem;
}

export async function submitRequirement(
  req: Omit<RequirementItem, "id">,
): Promise<RequirementItem> {
  await delay(600);
  const newItem: RequirementItem = { id: `req-${Date.now()}`, ...req };
  requirementItems.push(newItem);
  return newItem;
}

export async function fetchClusters(): Promise<ClusterInfo[]> {
  await delay(600);

  // Mock DBSCAN cluster grouping / viability score - Tagum City & Davao Region
  const clusterByArea = [
    {
      id: "cluster-1",
      name: "Tagum City Cluster",
      location: "Tagum City, Davao del Norte",
      farmCount: 12,
      radiusKm: 15,
      totalVolumeKg: 45000,
      centroid: { latitude: 7.4522, longitude: 125.6426 },
    },
    {
      id: "cluster-2",
      name: "Davao Region Cluster",
      location: "Davao City Area",
      farmCount: 8,
      radiusKm: 25,
      totalVolumeKg: 52000,
      centroid: { latitude: 7.0731, longitude: 125.6123 },
    },
  ];

  return clusterByArea.map((c) => ({
    ...c,
    viabilityScore: Number(
      (c.totalVolumeKg / Math.max(c.radiusKm, 1) / 250).toFixed(1),
    ),
  }));
}

export async function fetchSemanticMatches(
  query: string,
): Promise<MatchItem[]> {
  await delay(500);
  const all = await fetchMatches();
  return all
    .map((item) => ({
      ...item,
      similarityScore: Math.max(
        40,
        Math.min(
          100,
          Math.round(
            100 -
              Math.abs(query.length - item.crop.length) * 2 +
              Math.random() * 10,
          ),
        ),
      ),
    }))
    .sort((a, b) => b.similarityScore - a.similarityScore);
}

export async function fetchNotifications(): Promise<NotificationItem[]> {
  await delay(300);
  return [
    {
      id: "n-1",
      title: "New match found",
      message: "A high-quality match is available.",
      time: "2m ago",
      read: false,
    },
    {
      id: "n-2",
      title: "Cluster update",
      message: "A nearby supply cluster just got 4 more farms.",
      time: "12m ago",
      read: true,
    },
    {
      id: "n-3",
      title: "Action required",
      message: "Please confirm the latest connection request.",
      time: "1h ago",
      read: false,
    },
  ];
}

export async function fetchChatThreads(): Promise<ChatThread[]> {
  await delay(350);
  return [
    {
      threadId: "t-1",
      matchId: "match-101",
      lastActive: "5m ago",
      unread: 2,
      lastMessage: "Are you ready to complete this transaction?",
    },
    {
      threadId: "t-2",
      matchId: "match-102",
      lastActive: "1h ago",
      unread: 0,
      lastMessage: "Let’s finalize the delivery schedule.",
    },
  ];
}

export async function login(
  email: string,
  password: string,
): Promise<{ profile: UserProfile }> {
  await delay(600);

  // Check farmers
  const farmer = farmers.find(
    (f) => f.email === email && f.password === password,
  );
  if (farmer) {
    const { password: _, ...profile } = farmer;
    return { profile };
  }

  // Check buyers
  const buyer = buyers.find(
    (b) => b.email === email && b.password === password,
  );
  if (buyer) {
    const { password: _, ...profile } = buyer;
    return { profile };
  }

  throw new Error("Invalid credentials");
}
