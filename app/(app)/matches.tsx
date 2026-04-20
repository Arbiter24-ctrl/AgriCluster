import { Button } from "@/components/ui/Button";
import { Colors } from "@/constants/colors";
import { useAuth } from "@/context/AuthContext";
import { fetchClusters, fetchMapMarkers, fetchMatches } from "@/services/api";
import { ClusterInfo, MatchItem } from "@/types/models";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Animated,
    Dimensions,
    FlatList,
    Keyboard,
    KeyboardAvoidingView,
    PanResponder,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

const SCREEN_WIDTH = Dimensions.get("window").width;
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.25;
const CARD_WIDTH = SCREEN_WIDTH - 32;

export default function UnifiedMatches() {
  const { user, postedRequirements, postedProduce } = useAuth();
  const router = useRouter();
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [viewMode, setViewMode] = useState<"cards" | "map" | "ai">("cards");
  const [mapLocations, setMapLocations] = useState<MatchItem[]>([]);
  const [clusters, setClusters] = useState<ClusterInfo[]>([]);

  // AI Matching state
  const [aiMessages, setAiMessages] = useState<AIMessage[]>([
    {
      id: "0",
      type: "ai",
      text: '👋 Welcome to AI Matching! I\'ll help you find the perfect matches. Try something like:\n\n• "Find tomato farmers near me"\n• "Looking for bulk maize suppliers"\n• "Show me organic vegetable producers"',
      timestamp: new Date(),
    },
  ]);
  const [aiInput, setAiInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const aiFlatListRef = useRef<FlatList<AIMessage>>(null);

  const position = useRef(new Animated.ValueXY()).current;
  const scale = useRef(new Animated.Value(1)).current;

  const cardRotate = position.x.interpolate({
    inputRange: [-SCREEN_WIDTH, 0, SCREEN_WIDTH],
    outputRange: ["-25deg", "0deg", "25deg"],
    extrapolate: "clamp",
  });

  const nextCardScale = position.x.interpolate({
    inputRange: [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
    outputRange: [1, 0.92, 1],
    extrapolate: "clamp",
  });

  const likeOpacity = position.x.interpolate({
    inputRange: [0, SCREEN_WIDTH * 0.5],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });

  const rejectOpacity = position.x.interpolate({
    inputRange: [-SCREEN_WIDTH * 0.5, 0],
    outputRange: [1, 0],
    extrapolate: "clamp",
  });

  const generateAIResponse = (
    userQuery: string,
  ): { text: string; results: AIFarmerResult[] } => {
    const mockFarmers: AIFarmerResult[] = [
      {
        id: "1",
        farmerName: "Ramon Cruz",
        location: "Tagum City",
        product: "Cacao Beans",
        price: 450,
        contact: "+63-82-222-3333",
        description:
          "Premium quality dried cacao, certified organic, available year-round",
      },
      {
        id: "2",
        farmerName: "Lourdes Dela Cruz",
        location: "Mawao",
        product: "Fresh Mango",
        price: 280,
        contact: "+63-96-111-5555",
        description: "Premium Cavendish mango, wholesale prices available",
      },
      {
        id: "3",
        farmerName: "Roberto Santos",
        location: "Banana, Davao Oriental",
        product: "Coconut",
        price: 320,
        contact: "+63-82-444-6666",
        description: "Fresh matured coconut, perfect for commercial use",
      },
    ];
    return {
      text: `I found ${mockFarmers.length} farmers matching your query. Here are the best matches based on quality, location, and availability:`,
      results: mockFarmers,
    };
  };

  const handleAISendMessage = async () => {
    if (!aiInput.trim()) return;

    Keyboard.dismiss();

    const userMessage: AIMessage = {
      id: Date.now().toString(),
      type: "user",
      text: aiInput,
      timestamp: new Date(),
    };

    setAiMessages((prev) => [...prev, userMessage]);
    setAiInput("");
    setAiLoading(true);

    setTimeout(() => {
      const { text, results } = generateAIResponse(aiInput);
      const aiMessage: AIMessage = {
        id: (Date.now() + 1).toString(),
        type: "ai",
        text,
        timestamp: new Date(),
        results,
      };

      setAiMessages((prev) => [...prev, aiMessage]);
      setAiLoading(false);

      setTimeout(() => {
        aiFlatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }, 1500);
  };

  useEffect(() => {
    loadMatches();
    loadMapData();
  }, [user, postedRequirements, postedProduce]);

  const loadMatches = async () => {
    setLoading(true);
    setError(null);
    try {
      // Pass posted items to intelligent matching
      const data = await fetchMatches(50, 0, postedRequirements, postedProduce);
      setMatches(data);
      setCurrentIndex(0);
    } catch {
      setError("Unable to fetch matches.");
    } finally {
      setLoading(false);
    }
  };

  const loadMapData = async () => {
    try {
      const locations = await fetchMapMarkers();
      const clusterData = await fetchClusters();
      setMapLocations(locations);
      setClusters(clusterData);
    } catch {
      // Map data is optional
    }
  };

  const swipeCard = (direction: "right" | "left") => {
    const x = direction === "right" ? SCREEN_WIDTH * 1.2 : -SCREEN_WIDTH * 1.2;

    Animated.parallel([
      Animated.timing(position.x, {
        toValue: x,
        duration: 400,
        useNativeDriver: false,
      }),
      Animated.timing(position.y, {
        toValue: direction === "right" ? -100 : 100,
        duration: 400,
        useNativeDriver: false,
      }),
      Animated.timing(scale, {
        toValue: 0.8,
        duration: 400,
        useNativeDriver: false,
      }),
    ]).start(() => {
      position.setValue({ x: 0, y: 0 });
      scale.setValue(1);
      setCurrentIndex((prev) => prev + 1);
    });
  };

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: Animated.event(
      [null, { dx: position.x, dy: position.y }],
      { useNativeDriver: false },
    ),
    onPanResponderRelease: (_, gesture) => {
      if (gesture.dx > SWIPE_THRESHOLD) {
        swipeCard("right");
      } else if (gesture.dx < -SWIPE_THRESHOLD) {
        swipeCard("left");
      } else {
        Animated.spring(position, {
          toValue: { x: 0, y: 0 },
          useNativeDriver: false,
        }).start();
      }
    },
  });

  const currentMatch = matches[currentIndex];
  const nextMatch = matches[currentIndex + 1];
  const progress =
    matches.length > 0 ? ((currentIndex + 1) / matches.length) * 100 : 0;

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.loadingEmoji}>🌾</Text>
        <Text style={styles.loadingText}>Discovering matches...</Text>
        <View style={styles.loaderDots}>
          <View style={styles.dot} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorEmoji}>⚠️</Text>
        <Text style={styles.errorText}>{error}</Text>
        <Button
          title="Try Again"
          onPress={loadMatches}
          style={styles.retryBtn}
        />
      </View>
    );
  }

  if (!currentMatch) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyEmoji}>✨</Text>
        <Text style={styles.emptyTitle}>No More Matches</Text>
        <Text style={styles.emptySubtitle}>
          Check back soon for new opportunities
        </Text>
        <Button
          title="Refresh"
          onPress={loadMatches}
          style={styles.refreshBtn}
        />
      </View>
    );
  }

  return (
    <View style={styles.page}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Matches</Text>
        <View style={styles.viewToggleContainer}>
          <Pressable
            style={[
              styles.toggleBtn,
              viewMode === "cards" && styles.toggleBtnActive,
            ]}
            onPress={() => setViewMode("cards")}
          >
            <Text
              style={[
                styles.toggleBtnText,
                viewMode === "cards" && styles.toggleBtnTextActive,
              ]}
            >
              💳 Cards
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.toggleBtn,
              viewMode === "map" && styles.toggleBtnActive,
            ]}
            onPress={() => setViewMode("map")}
          >
            <Text
              style={[
                styles.toggleBtnText,
                viewMode === "map" && styles.toggleBtnTextActive,
              ]}
            >
              🗺️ Map
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.toggleBtn,
              viewMode === "ai" && styles.toggleBtnActive,
            ]}
            onPress={() => setViewMode("ai")}
          >
            <Text
              style={[
                styles.toggleBtnText,
                viewMode === "ai" && styles.toggleBtnTextActive,
              ]}
            >
              🤖 AI
            </Text>
          </Pressable>
        </View>
        {viewMode === "cards" && (
          <View style={styles.progressSection}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${progress}%` }]} />
            </View>
            <Text style={styles.progressText}>
              {currentIndex + 1}/{matches.length}
            </Text>
          </View>
        )}
      </View>

      {/* Content based on view mode */}
      {viewMode === "ai" ? (
        <AIMatchingView
          messages={aiMessages}
          input={aiInput}
          onChangeInput={setAiInput}
          onSend={handleAISendMessage}
          loading={aiLoading}
          flatListRef={aiFlatListRef}
        />
      ) : viewMode === "cards" ? (
        <>
          {/* Cards Container */}
          <View style={styles.cardsContainer}>
            {/* Next Card Preview */}
            {nextMatch && (
              <View style={[styles.cardFrame, styles.nextCardFrame]}>
                <Animated.View
                  style={[{ transform: [{ scale: nextCardScale }] }]}
                >
                  <PremiumCard match={nextMatch} isNext />
                </Animated.View>
              </View>
            )}

            {/* Current Card */}
            <View style={styles.cardFrame}>
              <Animated.View
                style={[
                  styles.animatedCardWrapper,
                  {
                    transform: [
                      { translateX: position.x },
                      { translateY: position.y },
                      { rotate: cardRotate },
                      { scale },
                    ],
                  },
                ]}
                {...panResponder.panHandlers}
              >
                {/* Like Indicator */}
                <Animated.View
                  style={[
                    styles.indicator,
                    styles.likeIndicator,
                    {
                      opacity: likeOpacity,
                    },
                  ]}
                >
                  <Text style={styles.indicatorText}>💚</Text>
                </Animated.View>

                {/* Reject Indicator */}
                <Animated.View
                  style={[
                    styles.indicator,
                    styles.rejectIndicator,
                    {
                      opacity: rejectOpacity,
                    },
                  ]}
                >
                  <Text style={styles.indicatorText}>❌</Text>
                </Animated.View>

                <PremiumCard match={currentMatch} />
              </Animated.View>
            </View>
          </View>

          {/* Like/Reject Buttons */}
          <View style={styles.actionsContainer}>
            <Pressable
              style={styles.actionBtn}
              onPress={() => swipeCard("left")}
            >
              <Text style={styles.actionIcon}>❌</Text>
              <Text style={styles.actionLabel}>Pass</Text>
            </Pressable>

            <Pressable
              style={[styles.actionBtn, styles.primaryActionBtn]}
              onPress={() => swipeCard("right")}
            >
              <Text style={styles.actionIcon}>💚</Text>
              <Text style={[styles.actionLabel, styles.primaryActionLabel]}>
                Connect
              </Text>
            </Pressable>
          </View>
        </>
      ) : (
        <>
          {/* Map View */}
          <ScrollView
            style={styles.mapContainer}
            contentContainerStyle={styles.mapContent}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.mapTitle}>Map & Clusters</Text>
            <Text style={styles.mapNote}>
              Map integration is disabled in Expo. Install `react-native-maps`
              for full interactive map.
            </Text>

            <View style={styles.mapPlaceholder}>
              <Text style={styles.placeholderText}>
                [Map view disabled in dev]
              </Text>
            </View>

            <View style={styles.mapSection}>
              <Text style={styles.mapSectionTitle}>Supply Clusters</Text>
              {clusters.map((cluster) => (
                <View key={cluster.id} style={styles.clusterCard}>
                  <Text style={styles.clusterCardTitle}>{cluster.name}</Text>
                  <Text style={styles.clusterCardText}>
                    Farms: {cluster.farmCount} · Radius: {cluster.radiusKm} km
                  </Text>
                  <Text style={styles.clusterCardText}>
                    Volume: {cluster.totalVolumeKg.toLocaleString()} kg · Score:{" "}
                    {cluster.viabilityScore}
                  </Text>
                  <Text style={styles.clusterCardMeta}>{cluster.location}</Text>
                </View>
              ))}
            </View>

            <View style={styles.mapSection}>
              <Text style={styles.mapSectionTitle}>Nearby Locations</Text>
              {mapLocations.map((loc) => (
                <View key={loc.id} style={styles.cardMini}>
                  <Text style={styles.cardMiniTitle}>{loc.name}</Text>
                  <Text style={styles.cardMiniText}>
                    {loc.crop} • {loc.volumeKg}kg • {loc.distanceKm}km
                  </Text>
                </View>
              ))}
            </View>
          </ScrollView>
        </>
      )}
    </View>
  );
}

/**
 * Premium Card Component - Displays match profile with elegant styling
 */
function PremiumCard({
  match,
  isNext,
}: {
  match: MatchItem;
  isNext?: boolean;
}) {
  return (
    <View style={[styles.card, isNext && styles.nextCard]}>
      {/* Background Gradient Overlay */}
      <View style={styles.cardGradient} />

      {/* Content */}
      <View style={styles.cardContent}>
        {/* Header Info */}
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.cardName}>{match.name}</Text>
            <Text style={styles.cardSubtitle}>
              {match.crop ? `🌾 ${match.crop}` : `📍 ${match.location}`}
            </Text>
          </View>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              ⭐ {match.similarityScore || 85}%
            </Text>
          </View>
        </View>

        {/* Description */}
        <Text style={styles.cardDescription}>
          {match.businessType
            ? `${match.businessType} - ${match.crop}`
            : "Quality produce available"}
        </Text>

        {/* Stats */}
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Volume</Text>
            <Text style={styles.statValue}>{match.volumeKg || 500} kg</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Distance</Text>
            <Text style={styles.statValue}>{match.distanceKm || 15} km</Text>
          </View>
        </View>

        {/* Tags */}
        <View style={styles.tagsContainer}>
          {match.crop && (
            <View style={styles.tag}>
              <Text style={styles.tagText}>🌾 {match.crop}</Text>
            </View>
          )}
          <View style={styles.tag}>
            <Text style={styles.tagText}>📍 {match.location}</Text>
          </View>
          <View style={styles.tag}>
            <Text style={styles.tagText}>🚚 Delivery Available</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

// AI Matching Types
interface AIMessage {
  id: string;
  type: "user" | "ai";
  text: string;
  timestamp: Date;
  results?: AIFarmerResult[];
}

interface AIFarmerResult {
  id: string;
  farmerName: string;
  location: string;
  product: string;
  price?: number;
  contact?: string;
  description?: string;
}

// AI Matching View Component
function AIMatchingView({
  messages,
  input,
  onChangeInput,
  onSend,
  loading,
  flatListRef,
}: {
  messages: AIMessage[];
  input: string;
  onChangeInput: (text: string) => void;
  onSend: () => void;
  loading: boolean;
  flatListRef: React.RefObject<FlatList<AIMessage>>;
}) {
  const renderMessage = ({ item }: { item: AIMessage }) => {
    if (item.type === "user") {
      return (
        <View style={aiStyles.messageContainer}>
          <View style={aiStyles.userMessageBubble}>
            <Text style={aiStyles.userMessageText}>{item.text}</Text>
            <Text style={aiStyles.timestamp}>
              {item.timestamp.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </Text>
          </View>
        </View>
      );
    }

    return (
      <View style={aiStyles.messageContainer}>
        <View style={aiStyles.aiMessageBubble}>
          <Text style={aiStyles.aiMessageText}>{item.text}</Text>

          {item.results && item.results.length > 0 && (
            <View style={aiStyles.resultsContainer}>
              {item.results.map((farmer) => (
                <AIFarmerCard key={farmer.id} farmer={farmer} />
              ))}
            </View>
          )}

          <Text style={aiStyles.timestamp}>
            {item.timestamp.toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={aiStyles.container}
      keyboardVerticalOffset={100}
    >
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={aiStyles.flatListContent}
        scrollEnabled={true}
        onContentSizeChange={() =>
          flatListRef.current?.scrollToEnd({ animated: false })
        }
      />

      {loading && (
        <View style={aiStyles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={aiStyles.loadingText}>Finding matches...</Text>
        </View>
      )}

      <View style={aiStyles.inputContainer}>
        <TextInput
          style={aiStyles.input}
          placeholder="Ask me to find farmers, suppliers, or buyers..."
          placeholderTextColor={Colors.textLight}
          value={input}
          onChangeText={onChangeInput}
          multiline
          maxLength={200}
          editable={!loading}
        />
        <Pressable
          style={[
            aiStyles.sendButton,
            !input.trim() && aiStyles.sendButtonDisabled,
          ]}
          onPress={onSend}
          disabled={!input.trim() || loading}
        >
          <Text style={aiStyles.sendButtonText}>Send</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

function AIFarmerCard({ farmer }: { farmer: AIFarmerResult }) {
  return (
    <View style={aiStyles.farmerCard}>
      <View style={aiStyles.farmerHeader}>
        <View>
          <Text style={aiStyles.farmerName}>{farmer.farmerName}</Text>
          <Text style={aiStyles.farmerLocation}>📍 {farmer.location}</Text>
        </View>
        {farmer.price && (
          <Text style={aiStyles.farmerPrice}>₱ {farmer.price}/kg</Text>
        )}
      </View>

      <View style={aiStyles.farmerDetails}>
        <View style={aiStyles.productBadge}>
          <Text style={aiStyles.productBadgeText}>🌱 {farmer.product}</Text>
        </View>
        {farmer.description && (
          <Text style={aiStyles.farmerDescription}>{farmer.description}</Text>
        )}
      </View>

      <View style={aiStyles.farmerFooter}>
        {farmer.contact && (
          <Pressable style={aiStyles.contactButton}>
            <Text style={aiStyles.contactButtonText}>📞 {farmer.contact}</Text>
          </Pressable>
        )}
        <Pressable style={aiStyles.connectButton}>
          <Text style={aiStyles.connectButtonText}>Connect</Text>
        </Pressable>
      </View>
    </View>
  );
}

const aiStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  flatListContent: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  messageContainer: {
    marginVertical: 8,
    flexDirection: "row",
  },
  userMessageBubble: {
    maxWidth: "85%",
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    borderBottomRightRadius: 4,
    marginLeft: "auto",
  },
  userMessageText: {
    color: "#fff",
    fontSize: 15,
    lineHeight: 20,
  },
  aiMessageBubble: {
    maxWidth: "90%",
    backgroundColor: Colors.card,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  aiMessageText: {
    color: Colors.textDark,
    fontSize: 15,
    lineHeight: 20,
  },
  timestamp: {
    fontSize: 12,
    color: Colors.textLight,
    marginTop: 6,
  },
  resultsContainer: {
    marginTop: 12,
    gap: 10,
  },
  farmerCard: {
    backgroundColor: "#FAFAFA",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 12,
    marginBottom: 8,
  },
  farmerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  farmerName: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textDark,
  },
  farmerLocation: {
    fontSize: 12,
    color: Colors.textLight,
    marginTop: 4,
  },
  farmerPrice: {
    fontSize: 14,
    fontWeight: "bold",
    color: Colors.primary,
    backgroundColor: "#E8F5E9",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  farmerDetails: {
    marginBottom: 10,
  },
  productBadge: {
    backgroundColor: "#E8F5E9",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  productBadgeText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: "500",
  },
  farmerDescription: {
    fontSize: 12,
    color: Colors.textLight,
    lineHeight: 18,
  },
  farmerFooter: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  contactButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.primary,
    backgroundColor: "#fff",
  },
  contactButtonText: {
    fontSize: 11,
    color: Colors.primary,
    textAlign: "center",
    fontWeight: "500",
  },
  connectButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: Colors.primary,
  },
  connectButtonText: {
    fontSize: 11,
    color: "#fff",
    textAlign: "center",
    fontWeight: "600",
  },
  inputContainer: {
    flexDirection: "row",
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: Colors.card,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: 8,
    alignItems: "flex-end",
  },
  input: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxHeight: 100,
    fontSize: 15,
    color: Colors.textDark,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sendButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    minHeight: 40,
    justifyContent: "center",
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
  loadingContainer: {
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 20,
    backgroundColor: Colors.background,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: Colors.textLight,
  },
});

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "900",
    color: Colors.textDark,
    marginBottom: 12,
  },
  progressSection: {
    gap: 8,
  },
  progressBar: {
    height: 3,
    backgroundColor: Colors.border,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: Colors.primary,
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    color: Colors.textLight,
    fontWeight: "600",
  },
  cardsContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  cardFrame: {
    width: CARD_WIDTH,
    height: 500,
    justifyContent: "center",
    alignItems: "center",
  },
  nextCardFrame: {
    position: "absolute",
    zIndex: 1,
  },
  animatedCardWrapper: {
    width: "100%",
    height: "100%",
    zIndex: 2,
  },
  card: {
    width: "100%",
    height: "100%",
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: Colors.card,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
  nextCard: {
    shadowOpacity: 0.1,
    elevation: 5,
  },
  cardGradient: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor:
      "linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0) 100%)",
  },
  cardContent: {
    flex: 1,
    padding: 24,
    justifyContent: "flex-end",
    backgroundColor: "rgba(255,255,255,0.98)",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  cardName: {
    fontSize: 26,
    fontWeight: "900",
    color: Colors.textDark,
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 15,
    color: Colors.textLight,
    fontWeight: "600",
  },
  badge: {
    backgroundColor: "#FFF3E0",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.primary,
  },
  cardDescription: {
    fontSize: 14,
    color: Colors.textLight,
    lineHeight: 20,
    marginBottom: 16,
    fontWeight: "500",
  },
  statsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  statItem: {
    flex: 1,
  },
  statLabel: {
    fontSize: 11,
    color: Colors.textLight,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: "800",
    color: Colors.primary,
  },
  divider: {
    width: 1,
    height: 30,
    backgroundColor: Colors.border,
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tag: {
    backgroundColor: "#E8F5E9",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  tagText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: "600",
  },
  indicator: {
    position: "absolute",
    top: 30,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    zIndex: 10,
  },
  likeIndicator: {
    right: 20,
    backgroundColor: "#E8F5E9",
  },
  rejectIndicator: {
    left: 20,
    backgroundColor: "#FFEBEE",
  },
  indicatorText: {
    fontSize: 20,
  },
  actionsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingHorizontal: 40,
    paddingTop: 12,
    paddingBottom: 20,
  },
  actionBtn: {
    width: 90,
    height: 90,
    borderRadius: 18,
    backgroundColor: Colors.card,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  primaryActionBtn: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  actionIcon: {
    fontSize: 32,
    marginBottom: 6,
  },
  actionLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.textDark,
    letterSpacing: 0.5,
  },
  primaryActionLabel: {
    color: Colors.card,
  },
  loadingEmoji: {
    fontSize: 56,
    marginBottom: 16,
  },
  loadingText: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.primary,
    marginBottom: 16,
  },
  loaderDots: {
    flexDirection: "row",
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  errorEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  errorText: {
    fontSize: 16,
    color: Colors.danger,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 20,
  },
  retryBtn: {
    minWidth: 120,
  },
  emptyEmoji: {
    fontSize: 56,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.primary,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    color: Colors.textLight,
    marginBottom: 24,
    textAlign: "center",
  },
  refreshBtn: {
    minWidth: 140,
  },
  viewToggleContainer: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
  },
  toggleBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  toggleBtnText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textDark,
  },
  toggleBtnTextActive: {
    color: "#fff",
  },
  mapContainer: {
    flex: 1,
  },
  mapContent: {
    padding: 18,
    paddingBottom: 28,
  },
  mapTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.primary,
    marginBottom: 10,
  },
  mapNote: {
    color: Colors.textLight,
    marginBottom: 14,
  },
  mapPlaceholder: {
    width: "100%",
    height: 200,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: "#f2f2f2",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 18,
  },
  placeholderText: {
    color: Colors.muted,
    fontSize: 14,
  },
  mapSection: {
    marginBottom: 16,
  },
  mapSectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.primary,
    marginBottom: 8,
  },
  clusterCard: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 12,
    marginBottom: 8,
  },
  clusterCardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.textDark,
    marginBottom: 4,
  },
  clusterCardText: {
    color: Colors.textDark,
    fontSize: 13,
    marginBottom: 2,
  },
  clusterCardMeta: {
    color: Colors.textLight,
    fontSize: 12,
  },
  cardMini: {
    backgroundColor: Colors.card,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 10,
    marginBottom: 8,
  },
  cardMiniTitle: {
    color: Colors.primary,
    fontWeight: "700",
    marginBottom: 2,
  },
  cardMiniText: {
    color: Colors.textDark,
    fontSize: 13,
  },
});
