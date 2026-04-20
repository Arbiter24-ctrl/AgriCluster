// Enhanced API Service - Ready for Backend Integration
// This service handles communication with the AgriCluster backend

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

// ============================================================================
// API Configuration
// ============================================================================

const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000/api";
const API_TIMEOUT = 30000;
const USE_MOCK_DATA = process.env.EXPO_PUBLIC_USE_MOCK_DATA !== "false";

// ============================================================================
// Types
// ============================================================================

interface AuthToken {
  accessToken: string;
  refreshToken?: string;
  expiresIn: number;
}

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

interface ApiErrorResponse {
  status: number;
  message: string;
  code: string;
  details?: any;
}

class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: any,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// ============================================================================
// Auth Token Management
// ============================================================================

let authToken: AuthToken | null = null;

export function setAuthToken(token: AuthToken) {
  authToken = token;
}

export function getAuthToken(): AuthToken | null {
  return authToken;
}

export function clearAuthToken() {
  authToken = null;
}

// ============================================================================
// HTTP Client
// ============================================================================

async function apiCall<T>(
  method: "GET" | "POST" | "PUT" | "DELETE",
  endpoint: string,
  data?: any,
  useAuth: boolean = true,
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };

  // Add auth token if available
  if (useAuth && authToken) {
    headers["Authorization"] = `Bearer ${authToken.accessToken}`;
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), API_TIMEOUT);

    const response = await fetch(url, {
      method,
      headers,
      body: data ? JSON.stringify(data) : undefined,
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      const errorData: ApiErrorResponse = await response.json().catch(() => ({
        status: response.status,
        message: response.statusText,
        code: "HTTP_ERROR",
      }));

      throw new ApiError(
        response.status,
        errorData.code || "HTTP_ERROR",
        errorData.message || response.statusText,
        errorData.details,
      );
    }

    const result: ApiResponse<T> = await response.json();

    if (!result.success) {
      throw new ApiError(
        400,
        "API_ERROR",
        result.error || result.message || "Unknown error",
        result,
      );
    }

    return result.data as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (error instanceof Error) {
      if (error.name === "AbortError") {
        throw new ApiError(408, "TIMEOUT", "Request timeout");
      }
      throw new ApiError(500, "NETWORK_ERROR", error.message);
    }

    throw new ApiError(500, "UNKNOWN_ERROR", "An unknown error occurred");
  }
}

// ============================================================================
// Mock Data Helpers
// ============================================================================

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function useMockOrReal<T>(
  mockFn: () => Promise<T>,
  realFn: (token: AuthToken | null) => Promise<T>,
): Promise<T> {
  if (USE_MOCK_DATA) {
    return mockFn();
  }
  return realFn(authToken || null);
}

// ============================================================================
// API Endpoints
// ============================================================================

/**
 * Get dashboard statistics
 * Endpoint: GET /dashboard/stats
 */
export async function fetchDashboardStats(): Promise<StatisticCard[]> {
  return useMockOrReal(
    async () => {
      await delay(600);
      return [
        {
          title: "Total Produce Listed",
          value: produceItems.length,
          subtitle: "Items in inventory",
        },
        {
          title: "Active Matches",
          value: 9,
          subtitle: "Buy & sell opportunities",
        },
        {
          title: "Available Connections",
          value: farmers.length + buyers.length,
          subtitle: "Farmers & buyers",
        },
      ];
    },
    async (token) => {
      return apiCall<StatisticCard[]>("GET", "/dashboard/stats");
    },
  );
}

/**
 * Get recommended matches for current user
 * Intelligently matches based on user's posted requirements and produce
 *
 * Endpoint: GET /matches?limit=50&offset=0
 * Query Params:
 *   - limit: number of results (default 50)
 *   - offset: pagination offset (default 0)
 *   - category: filter by crop/commodity
 *   - distance: max distance in km
 */
export async function fetchMatches(
  limit: number = 50,
  offset: number = 0,
  userPostedRequirements?: any[],
  userPostedProduce?: any[],
): Promise<MatchItem[]> {
  return useMockOrReal(
    async () => {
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
    },
    async (token) => {
      return apiCall<MatchItem[]>(
        "GET",
        `/matches?limit=${limit}&offset=${offset}`,
      );
    },
  );
}

/**
 * Get geospatial clusters
 * Endpoint: GET /clusters
 * Returns DBSCAN-clustered supply information with viability scores
 */
export async function fetchClusters(): Promise<ClusterInfo[]> {
  return useMockOrReal(
    async () => {
      await delay(600);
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
    },
    async (token) => {
      return apiCall<ClusterInfo[]>("GET", "/clusters");
    },
  );
}

/**
 * Get map markers for visualization
 * Endpoint: GET /map/markers
 */
export async function fetchMapMarkers(): Promise<MatchItem[]> {
  return useMockOrReal(
    async () => {
      await delay(500);
      return matchItems;
    },
    async (token) => {
      return apiCall<MatchItem[]>("GET", "/map/markers");
    },
  );
}

/**
 * Semantic matching search
 * Endpoint: POST /matches/semantic
 * Body:
 *   - query: search query string
 *   - limit: number of results
 */
export async function fetchSemanticMatches(
  query: string,
  limit: number = 20,
): Promise<MatchItem[]> {
  return useMockOrReal(
    async () => {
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
        .sort((a, b) => b.similarityScore! - a.similarityScore!)
        .slice(0, limit);
    },
    async (token) => {
      return apiCall<MatchItem[]>("POST", "/matches/semantic", {
        query,
        limit,
      });
    },
  );
}

/**
 * Submit new produce listing
 * Endpoint: POST /produce
 * Body:
 *   - cropName: string
 *   - volume: number
 *   - harvestDate: string (ISO 8601)
 *   - quality: string
 *   - price: number
 *   - image: string (base64 or URL)
 */
export async function submitProduce(
  produce: Omit<ProduceItem, "id">,
): Promise<ProduceItem> {
  return useMockOrReal(
    async () => {
      await delay(600);
      const newItem: ProduceItem = { id: `produce-${Date.now()}`, ...produce };
      produceItems.push(newItem);
      return newItem;
    },
    async (token) => {
      return apiCall<ProduceItem>("POST", "/produce", produce);
    },
  );
}

/**
 * Submit new buyer requirement
 * Endpoint: POST /requirements
 * Body:
 *   - commodity: string
 *   - volume: number
 *   - deliveryDate: string (ISO 8601)
 *   - radius: number (in km)
 *   - location: string
 *   - image: string (base64 or URL)
 */
export async function submitRequirement(
  req: Omit<RequirementItem, "id">,
): Promise<RequirementItem> {
  return useMockOrReal(
    async () => {
      await delay(600);
      const newItem: RequirementItem = { id: `req-${Date.now()}`, ...req };
      requirementItems.push(newItem);
      return newItem;
    },
    async (token) => {
      return apiCall<RequirementItem>("POST", "/requirements", req);
    },
  );
}

/**
 * Get notifications
 * Endpoint: GET /notifications?limit=50&unread=false
 * Query Params:
 *   - limit: number of notifications
 *   - unread: only unread (optional)
 */
export async function fetchNotifications(): Promise<NotificationItem[]> {
  return useMockOrReal(
    async () => {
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
    },
    async (token) => {
      return apiCall<NotificationItem[]>("GET", "/notifications");
    },
  );
}

/**
 * Get all chat threads for current user
 * Endpoint: GET /chats/threads
 */
export async function fetchChatThreads(): Promise<ChatThread[]> {
  return useMockOrReal(
    async () => {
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
          lastMessage: "Let's finalize the delivery schedule.",
        },
      ];
    },
    async (token) => {
      return apiCall<ChatThread[]>("GET", "/chats/threads");
    },
  );
}

/**
 * Get chat messages for a thread
 * Endpoint: GET /chats/threads/:threadId/messages
 */
export async function fetchChatMessages(threadId: string): Promise<any[]> {
  return useMockOrReal(
    async () => {
      await delay(300);
      return [];
    },
    async (token) => {
      return apiCall<any[]>("GET", `/chats/threads/${threadId}/messages`);
    },
  );
}

/**
 * Send a chat message
 * Endpoint: POST /chats/threads/:threadId/messages
 */
export async function sendChatMessage(
  threadId: string,
  message: string,
): Promise<any> {
  return useMockOrReal(
    async () => {
      await delay(200);
      return { id: `msg-${Date.now()}`, text: message, timestamp: new Date() };
    },
    async (token) => {
      return apiCall<any>("POST", `/chats/threads/${threadId}/messages`, {
        message,
      });
    },
  );
}

/**
 * User login
 * Endpoint: POST /auth/login
 * Body:
 *   - email: string
 *   - password: string
 * Response:
 *   - profile: UserProfile
 *   - accessToken: string
 *   - refreshToken: string (optional)
 */
export async function login(
  email: string,
  password: string,
): Promise<{ profile: UserProfile; accessToken: string }> {
  return useMockOrReal(
    async () => {
      await delay(600);

      // Check farmers
      const farmer = farmers.find(
        (f) => f.email === email && f.password === password,
      );
      if (farmer) {
        const { password: _, ...profile } = farmer;
        const token: AuthToken = {
          accessToken: `mock-token-${Date.now()}`,
          expiresIn: 3600,
        };
        setAuthToken(token);
        return { profile, accessToken: token.accessToken };
      }

      // Check buyers
      const buyer = buyers.find(
        (b) => b.email === email && b.password === password,
      );
      if (buyer) {
        const { password: _, ...profile } = buyer;
        const token: AuthToken = {
          accessToken: `mock-token-${Date.now()}`,
          expiresIn: 3600,
        };
        setAuthToken(token);
        return { profile, accessToken: token.accessToken };
      }

      throw new ApiError(
        401,
        "INVALID_CREDENTIALS",
        "Invalid email or password",
      );
    },
    async (token) => {
      const response = await apiCall<{
        profile: UserProfile;
        accessToken: string;
      }>("POST", "/auth/login", { email, password }, false);

      // Store token
      if (response.accessToken) {
        setAuthToken({
          accessToken: response.accessToken,
          expiresIn: 3600,
        });
      }

      return response;
    },
  );
}

/**
 * User registration
 * Endpoint: POST /auth/register
 * Body:
 *   - name: string
 *   - email: string
 *   - password: string
 *   - location: string
 *   - businessType: 'farmer' | 'buyer'
 */
export async function register(userData: {
  name: string;
  email: string;
  password: string;
  location: string;
  businessType: "farmer" | "buyer";
}): Promise<{ profile: UserProfile; accessToken: string }> {
  return useMockOrReal(
    async () => {
      await delay(800);
      // Mock registration
      const newProfile: UserProfile = {
        id: `user-${Date.now()}`,
        name: userData.name,
        email: userData.email,
        location: userData.location,
      };
      const token: AuthToken = {
        accessToken: `mock-token-${Date.now()}`,
        expiresIn: 3600,
      };
      setAuthToken(token);
      return { profile: newProfile, accessToken: token.accessToken };
    },
    async (token) => {
      const response = await apiCall<{
        profile: UserProfile;
        accessToken: string;
      }>("POST", "/auth/register", userData, false);

      if (response.accessToken) {
        setAuthToken({
          accessToken: response.accessToken,
          expiresIn: 3600,
        });
      }

      return response;
    },
  );
}

/**
 * Get current user profile
 * Endpoint: GET /auth/profile
 */
export async function fetchUserProfile(): Promise<UserProfile> {
  return useMockOrReal(
    async () => {
      await delay(300);
      // Return mock profile (would normally be the authenticated user)
      return farmers[0];
    },
    async (token) => {
      return apiCall<UserProfile>("GET", "/auth/profile");
    },
  );
}

/**
 * Update user profile
 * Endpoint: PUT /auth/profile
 */
export async function updateUserProfile(
  profile: Partial<UserProfile>,
): Promise<UserProfile> {
  return useMockOrReal(
    async () => {
      await delay(400);
      return { ...farmers[0], ...profile };
    },
    async (token) => {
      return apiCall<UserProfile>("PUT", "/auth/profile", profile);
    },
  );
}

export { ApiError, type ApiErrorResponse, type ApiResponse };

