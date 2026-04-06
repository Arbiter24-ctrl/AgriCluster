import { Button } from "@/components/ui/Button";
import { Colors } from "@/constants/colors";
import { useAuth } from "@/context/AuthContext";
import { fetchDashboardStats, fetchNotifications } from "@/services/api";
import { NotificationItem } from "@/types/models";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

type ViewTab = "profile" | "notifications";

export default function UnifiedProfile() {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState<
    { title: string; value: number; subtitle: string }[]
  >([]);
  const [activeTab, setActiveTab] = useState<ViewTab>("profile");
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const router = useRouter();

  useEffect(() => {
    loadProfileData();
  }, [user]);

  const loadProfileData = async () => {
    try {
      const statsData = await fetchDashboardStats();
      const notifData = await fetchNotifications();
      setStats(statsData);
      setNotifications(notifData);
    } catch {
      // Loading failed
    }
  };

  const handleEditProfile = () => {
    router.push("/edit-profile" as any);
  };

  return (
    <View style={styles.page}>
      {/* Tab Navigation */}
      <View style={styles.tabBar}>
        <Pressable
          style={[styles.tab, activeTab === "profile" && styles.tabActive]}
          onPress={() => setActiveTab("profile")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "profile" && styles.tabTextActive,
            ]}
          >
            👤 Profile
          </Text>
        </Pressable>
        <Pressable
          style={[
            styles.tab,
            activeTab === "notifications" && styles.tabActive,
          ]}
          onPress={() => setActiveTab("notifications")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "notifications" && styles.tabTextActive,
            ]}
          >
            🔔 Alerts
          </Text>
        </Pressable>
      </View>

      {/* Content based on active tab */}
      {activeTab === "profile" ? (
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentPadded}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.coverContainer}>
            <View style={styles.coverImage} />
            <View style={styles.coverOverlay} />
            <Text style={styles.coverName}>
              {user?.businessName || user?.farmName || user?.name || "User"}
            </Text>
            <Text style={styles.coverLabel}>🌾🏪 Farmer & Buyer</Text>
          </View>

          <View style={styles.profileSummary}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>
                {(user?.businessName || user?.farmName || user?.name || "User")
                  ?.charAt(0)
                  .toUpperCase()}
              </Text>
            </View>

            <View style={styles.infoBlock}>
              <Text style={styles.userName}>
                {user?.businessName || user?.farmName || user?.name || "User"}
              </Text>
              <Text style={styles.userBio}>{user?.location}</Text>
              <Text style={styles.userBio}>
                {user?.email || "noreply@example.com"}
              </Text>
            </View>
          </View>

          {(user?.farmName || user?.businessName) && (
            <View style={styles.businessCard}>
              <Text style={styles.sectionTitle}>Your Operations</Text>
              {user?.farmName && (
                <Text style={styles.sectionText}>🌾 Farm: {user.farmName}</Text>
              )}
              {user?.businessName && (
                <Text style={styles.sectionText}>
                  🏪 Business: {user.businessName}
                </Text>
              )}
            </View>
          )}

          <View style={styles.profileActions}>
            <Button
              title="✏️ Edit Profile"
              onPress={handleEditProfile}
              variant="primary"
              style={styles.actionBtnSmall}
            />
          </View>

          <View style={styles.statsPanel}>
            {stats.map((item) => (
              <View key={item.title} style={styles.statCard}>
                <Text style={styles.statValue}>{item.value}</Text>
                <Text style={styles.statLabel}>{item.title}</Text>
              </View>
            ))}
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>About</Text>
            <Text style={styles.sectionText}>
              {user?.name} is an active farmer and buyer using AgriMatch to
              connect with opportunities in the agricultural sector.
            </Text>
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Contact</Text>
            <Text style={styles.sectionText}>
              Phone: {user?.phone || "Not provided"}
            </Text>
            <Text style={styles.sectionText}>Email: {user?.email}</Text>
          </View>

          <View style={styles.bottomActions}>
            <Button
              title="Logout"
              onPress={logout}
              variant="secondary"
              style={styles.bottomBtn}
            />
          </View>
        </ScrollView>
      ) : (
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentPadded}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.tabTitle}>Notifications</Text>
          <Text style={styles.tabSubtitle}>Alerts and updates</Text>

          {notifications.length === 0 ? (
            <Text style={styles.emptyText}>No notifications yet.</Text>
          ) : (
            notifications.map((item) => (
              <View
                key={item.id}
                style={[
                  styles.notificationCard,
                  item.read ? styles.readCard : styles.unreadCard,
                ]}
              >
                <Text style={styles.notificationTitle}>{item.title}</Text>
                <Text style={styles.notificationBody}>{item.message}</Text>
                <Text style={styles.notificationTime}>{item.time}</Text>
              </View>
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingBottom: 28,
  },
  coverContainer: {
    height: 220,
    backgroundColor: "#a2d4b7",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  coverImage: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.primary,
  },
  coverOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  coverName: {
    color: Colors.card,
    fontSize: 26,
    fontWeight: "800",
    marginBottom: 4,
  },
  coverLabel: {
    color: Colors.card,
    fontSize: 14,
  },
  profileSummary: {
    marginTop: -42,
    marginHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 14,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  avatarCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: "900",
    color: Colors.card,
  },
  infoBlock: {
    flex: 1,
  },
  userName: {
    color: Colors.textDark,
    fontSize: 20,
    fontWeight: "800",
  },
  userBio: {
    color: Colors.textLight,
    fontSize: 13,
    marginTop: 2,
  },
  businessCard: {
    marginHorizontal: 18,
    marginTop: 16,
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  profileActions: {
    marginHorizontal: 18,
    marginTop: 16,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  profileLinks: {
    marginHorizontal: 18,
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  actionBtnSmall: {
    flex: 1,
    marginHorizontal: 4,
  },
  statsPanel: {
    marginHorizontal: 18,
    marginTop: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingBottom: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 12,
    marginHorizontal: 4,
    alignItems: "center",
  },
  statValue: {
    color: Colors.primary,
    fontSize: 20,
    fontWeight: "800",
  },
  statLabel: {
    color: Colors.textLight,
    fontSize: 12,
    marginTop: 5,
  },
  sectionCard: {
    marginHorizontal: 18,
    marginTop: 12,
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sectionTitle: {
    color: Colors.primary,
    fontWeight: "700",
    fontSize: 15,
    marginBottom: 8,
  },
  sectionText: {
    color: Colors.textDark,
    fontSize: 14,
    lineHeight: 20,
  },
  bottomActions: {
    marginHorizontal: 18,
    marginTop: 16,
  },
  bottomBtn: {
    marginBottom: 10,
  },
  tabBar: {
    flexDirection: "row",
    backgroundColor: Colors.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  tabActive: {
    borderBottomColor: Colors.primary,
    backgroundColor: "#F2FFF2",
  },
  tabText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textLight,
  },
  tabTextActive: {
    color: Colors.primary,
  },
  contentPadded: {
    paddingBottom: 28,
  },
  notificationCard: {
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    marginHorizontal: 18,
    borderWidth: 1,
  },
  unreadCard: {
    borderColor: Colors.primary,
    backgroundColor: "#F2FFF2",
  },
  readCard: {
    borderColor: Colors.border,
    backgroundColor: Colors.card,
  },
  notificationTitle: {
    fontWeight: "700",
    fontSize: 15,
    color: Colors.textDark,
    marginBottom: 4,
  },
  notificationBody: {
    color: Colors.textLight,
    marginBottom: 6,
  },
  notificationTime: {
    color: Colors.muted,
    fontSize: 12,
  },
  tabTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: Colors.primary,
    marginBottom: 4,
    paddingHorizontal: 18,
    paddingTop: 18,
  },
  tabSubtitle: {
    color: Colors.textLight,
    marginBottom: 14,
    paddingHorizontal: 18,
  },
  emptyText: {
    color: Colors.textLight,
    fontSize: 14,
    textAlign: "center",
    marginTop: 20,
  },
});
