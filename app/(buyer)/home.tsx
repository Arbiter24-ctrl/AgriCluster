import { Card } from '@/components/ui/Card';
import { Colors } from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import { fetchDashboardStats } from '@/services/api';
import { StatisticCard } from '@/types/models';
import { Link } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

export default function BuyerHome() {
  const { user } = useAuth();
  const [stats, setStats] = useState<StatisticCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDashboardStats('buyer');
      setStats(data);
    } catch {
      setError('Failed to load dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={styles.greeting}>
          <Text style={styles.emoji}>🏪</Text>
          <View>
            <Text style={styles.title}>Welcome back,</Text>
            <Text style={styles.welcome}>{user?.name || 'Buyer'}!</Text>
          </View>
        </View>
        <Text style={styles.subtitle}>Discover fresh produce and great deals</Text>
      </View>

      <View style={styles.quickActions}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionGrid}>
          <Link href="/(buyer)/post-requirement" style={styles.actionCard}>
            <Text style={styles.actionIcon}>📝</Text>
            <Text style={styles.actionText}>Post Requirement</Text>
          </Link>
          <Link href="/(buyer)/matches" style={styles.actionCard}>
            <Text style={styles.actionIcon}>💬</Text>
            <Text style={styles.actionText}>Swipe Matches</Text>
          </Link>
          <Link href="/(buyer)/map" style={styles.actionCard}>
            <Text style={styles.actionIcon}>📍</Text>
            <Text style={styles.actionText}>Farm Map</Text>
          </Link>
          <Link href="/(buyer)/chats" style={styles.actionCard}>
            <Text style={styles.actionIcon}>💬</Text>
            <Text style={styles.actionText}>Chats</Text>
          </Link>
        </View>
      </View>

      <View style={styles.statsSection}>
        <Text style={styles.sectionTitle}>Market Overview</Text>
        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.status}>Loading market data...</Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorIcon}>⚠️</Text>
            <Text style={styles.error}>{error}</Text>
          </View>
        ) : (
          <View style={styles.grid}>
            {stats.map((item) => (
              <Card key={item.title} style={styles.cardItem}>
                <Text style={styles.statTitle}>{item.title}</Text>
                <Text style={styles.statValue}>{item.value}</Text>
                <Text style={styles.statSubtitle}>{item.subtitle}</Text>
              </Card>
            ))}
          </View>
        )}
      </View>

      <View style={styles.featuredSection}>
        <Text style={styles.sectionTitle}>🌟 Featured This Week</Text>
        <View style={styles.featuredCard}>
          <Text style={styles.featuredTitle}>Fresh Organic Tomatoes</Text>
          <Text style={styles.featuredText}>
            Premium quality tomatoes from local farms. Available in bulk quantities.
          </Text>
          <View style={styles.featuredMeta}>
            <Text style={styles.featuredPrice}>KSh 120/kg</Text>
            <Text style={styles.featuredLocation}>📍 Nairobi Region</Text>
          </View>
        </View>
        <View style={styles.featuredCard}>
          <Text style={styles.featuredTitle}>Seasonal Mangoes</Text>
          <Text style={styles.featuredText}>
            Sweet and juicy mangoes harvested at peak ripeness. Limited stock available.
          </Text>
          <View style={styles.featuredMeta}>
            <Text style={styles.featuredPrice}>KSh 80/kg</Text>
            <Text style={styles.featuredLocation}>📍 Coast Region</Text>
          </View>
        </View>
      </View>

      {!loading && !error && stats.length === 0 && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📊</Text>
          <Text style={styles.emptyTitle}>No statistics yet</Text>
          <Text style={styles.emptyText}>Start posting requirements to see market insights</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 18,
    paddingBottom: 28,
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.primary,
    marginBottom: 8,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  cardItem: {
    width: '48%',
  },
  statTitle: {
    color: Colors.textLight,
    fontSize: 13,
    marginBottom: 2,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.primary,
  },
  statSubtitle: {
    color: Colors.textLight,
    marginTop: 4,
  },
  status: {
    color: Colors.muted,
    marginTop: 14,
  },
  error: {
    color: Colors.danger,
    marginTop: 14,
  },
  header: {
    marginBottom: 24,
  },
  greeting: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  emoji: {
    fontSize: 32,
    marginRight: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.textDark,
  },
  welcome: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.primary,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textLight,
  },
  quickActions: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.textDark,
    marginBottom: 16,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionCard: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 16,
    width: '48%',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  actionIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textDark,
    textAlign: 'center',
  },
  statsSection: {
    marginBottom: 24,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 40,
  },
  errorContainer: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: Colors.card,
    borderRadius: 12,
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  featuredSection: {
    marginBottom: 24,
  },
  featuredCard: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  featuredTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.primary,
    marginBottom: 8,
  },
  featuredText: {
    fontSize: 14,
    color: Colors.textDark,
    lineHeight: 20,
    marginBottom: 12,
  },
  featuredMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  featuredPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.success,
  },
  featuredLocation: {
    fontSize: 14,
    color: Colors.textLight,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.textDark,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.textLight,
    textAlign: 'center',
  },
});
