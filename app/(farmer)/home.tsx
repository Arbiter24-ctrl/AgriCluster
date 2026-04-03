import { Card } from '@/components/ui/Card';
import { Colors } from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import { fetchDashboardStats } from '@/services/api';
import { StatisticCard } from '@/types/models';
import { Link } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

export default function FarmerHome() {
  const { user } = useAuth();
  const [stats, setStats] = useState<StatisticCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const getStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDashboardStats('farmer');
      setStats(data);
    } catch {
      setError('Failed to load dashboard status');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getStats();
  }, []);

  const cardViews = useMemo(
    () =>
      stats.map((item) => (
        <Card key={item.title} style={styles.statCard}>
          <Text style={styles.statTitle}>{item.title}</Text>
          <Text style={styles.statValue}>{item.value}</Text>
          <Text style={styles.statSubtitle}>{item.subtitle}</Text>
        </Card>
      )),
    [stats]
  );

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={getStats} />}
      showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={styles.greeting}>
          <Text style={styles.emoji}>🌾</Text>
          <View>
            <Text style={styles.title}>Good morning,</Text>
            <Text style={styles.welcome}>{user?.name || 'Farmer'}!</Text>
          </View>
        </View>
        <Text style={styles.subtitle}>Here&apos;s your farming dashboard</Text>
      </View>

      <View style={styles.quickActions}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionGrid}>
          <Link href="/(farmer)/add-produce" style={styles.actionCard}>
            <Text style={styles.actionIcon}>➕</Text>
            <Text style={styles.actionText}>Add Produce</Text>
          </Link>
          <Link href="/(farmer)/matches" style={styles.actionCard}>
            <Text style={styles.actionIcon}>💬</Text>
            <Text style={styles.actionText}>Swipe Matches</Text>
          </Link>
          <Link href="/(farmer)/map" style={styles.actionCard}>
            <Text style={styles.actionIcon}>📍</Text>
            <Text style={styles.actionText}>Buyer Map</Text>
          </Link>
          <Link href="/(farmer)/chats" style={styles.actionCard}>
            <Text style={styles.actionIcon}>💬</Text>
            <Text style={styles.actionText}>Chats</Text>
          </Link>
        </View>
      </View>

      <View style={styles.statsSection}>
        <Text style={styles.sectionTitle}>Your Performance</Text>
        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.status}>Loading your metrics...</Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorIcon}>⚠️</Text>
            <Text style={styles.error}>{error}</Text>
            <Text style={styles.errorSubtext}>Pull down to retry</Text>
          </View>
        ) : (
          <View style={styles.grid}>
            {cardViews}
          </View>
        )}
      </View>

      <View style={styles.tipsSection}>
        <Text style={styles.sectionTitle}>💡 Farming Tips</Text>
        <View style={styles.tipCard}>
          <Text style={styles.tipTitle}>Market Timing</Text>
          <Text style={styles.tipText}>
            Early morning harvests fetch 15-20% higher prices at local markets.
          </Text>
        </View>
        <View style={styles.tipCard}>
          <Text style={styles.tipTitle}>Quality Matters</Text>
          <Text style={styles.tipText}>
            Well-presented produce can increase your selling price by up to 30%.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    backgroundColor: Colors.background,
    flex: 1,
  },
  content: {
    padding: 18,
    paddingBottom: 32,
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
  grid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  statCard: {
    width: '48%',
    marginBottom: 12,
  },
  statTitle: {
    color: Colors.textLight,
    fontSize: 14,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  statSubtitle: {
    color: Colors.textLight,
    marginTop: 4,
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
  errorSubtext: {
    fontSize: 14,
    color: Colors.textLight,
    marginTop: 8,
  },
  status: {
    color: Colors.muted,
    textAlign: 'center',
    fontSize: 16,
  },
  error: {
    color: Colors.danger,
    textAlign: 'center',
    fontSize: 16,
  },
  tipsSection: {
    marginBottom: 24,
  },
  tipCard: {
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
  tipTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary,
    marginBottom: 8,
  },
  tipText: {
    fontSize: 14,
    color: Colors.textDark,
    lineHeight: 20,
  },
});
