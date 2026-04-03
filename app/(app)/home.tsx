import { Card } from '@/components/ui/Card';
import { Colors } from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import { fetchDashboardStats } from '@/services/api';
import { StatisticCard } from '@/types/models';
import { Link } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

export default function UnifiedHome() {
  const { user } = useAuth();
  const [farmerStats, setFarmerStats] = useState<StatisticCard[]>([]);
  const [buyerStats, setBuyerStats] = useState<StatisticCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const farmer = await fetchDashboardStats('farmer');
      const buyer = await fetchDashboardStats('buyer');
      setFarmerStats(farmer);
      setBuyerStats(buyer);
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
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
      showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={styles.greeting}>
          <Text style={styles.emoji}>🌾🏪</Text>
          <View>
            <Text style={styles.title}>Welcome,</Text>
            <Text style={styles.welcome}>{user?.name || 'User'}!</Text>
          </View>
        </View>
        <Text style={styles.subtitle}>Farm & Trade in One Platform</Text>
      </View>

      <View style={styles.quickActions}>
        <Text style={styles.sectionTitle}>What would you like to do?</Text>
        <View style={styles.actionGrid}>
          <Link href="/add?mode=requirement" style={styles.actionCard}>
            <Text style={styles.actionIcon}>📝</Text>
            <Text style={styles.actionText}>Post Requirement</Text>
          </Link>
          <Link href="/add?mode=produce" style={styles.actionCard}>
            <Text style={styles.actionIcon}>➕</Text>
            <Text style={styles.actionText}>Add Produce</Text>
          </Link>
          <Link href="/matches" style={styles.actionCard}>
            <Text style={styles.actionIcon}>💬</Text>
            <Text style={styles.actionText}>Find Matches</Text>
          </Link>
          <Link href="/map" style={styles.actionCard}>
            <Text style={styles.actionIcon}>📍</Text>
            <Text style={styles.actionText}>View Map</Text>
          </Link>
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.status}>Loading dashboard...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.error}>{error}</Text>
        </View>
      ) : (
        <>
          <View style={styles.statsSection}>
            <Text style={styles.sectionTitle}>🌾 Your Farm Activity</Text>
            <View style={styles.grid}>
              {farmerStats.map((item) => (
                <Card key={item.title} style={styles.cardItem}>
                  <Text style={styles.statTitle}>{item.title}</Text>
                  <Text style={styles.statValue}>{item.value}</Text>
                  <Text style={styles.statSubtitle}>{item.subtitle}</Text>
                </Card>
              ))}
            </View>
          </View>

          <View style={styles.statsSection}>
            <Text style={styles.sectionTitle}>🏪 Your Buying Activity</Text>
            <View style={styles.grid}>
              {buyerStats.map((item) => (
                <Card key={item.title} style={styles.cardItem}>
                  <Text style={styles.statTitle}>{item.title}</Text>
                  <Text style={styles.statValue}>{item.value}</Text>
                  <Text style={styles.statSubtitle}>{item.subtitle}</Text>
                </Card>
              ))}
            </View>
          </View>

          <View style={styles.tipsSection}>
            <Text style={styles.sectionTitle}>💡 Pro Tips</Text>
            <View style={styles.tipCard}>
              <Text style={styles.tipTitle}>Market Timing</Text>
              <Text style={styles.tipText}>
                Sell in early morning for 15-20% higher prices. Buy mid-day for better selection.
              </Text>
            </View>
            <View style={styles.tipCard}>
              <Text style={styles.tipTitle}>Quality = Profit</Text>
              <Text style={styles.tipText}>
                Well-presented produce sells 30% faster. Well-written requirements get better offers.
              </Text>
            </View>
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 18, paddingBottom: 28 },
  header: { marginBottom: 24 },
  greeting: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  emoji: { fontSize: 32, marginRight: 12 },
  title: { fontSize: 18, fontWeight: '600', color: Colors.textDark },
  welcome: { fontSize: 24, fontWeight: '800', color: Colors.primary },
  subtitle: { color: Colors.textLight, fontSize: 14 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.primary, marginBottom: 12 },
  quickActions: { marginBottom: 20 },
  actionGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  actionCard: { width: '48%', backgroundColor: Colors.card, borderRadius: 12, padding: 16, marginBottom: 12, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  actionIcon: { fontSize: 24, marginBottom: 8 },
  actionText: { fontSize: 13, fontWeight: '600', color: Colors.textDark, textAlign: 'center' },
  statsSection: { marginBottom: 20 },
  loadingContainer: { padding: 20, alignItems: 'center' },
  status: { color: Colors.textLight },
  errorContainer: { padding: 20, alignItems: 'center', backgroundColor: Colors.card, borderRadius: 12, borderWidth: 1, borderColor: Colors.border },
  errorIcon: { fontSize: 28, marginBottom: 8 },
  error: { color: Colors.textDark, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  cardItem: { width: '48%', marginBottom: 10 },
  statTitle: { fontSize: 12, fontWeight: '600', color: Colors.textLight, marginBottom: 4 },
  statValue: { fontSize: 20, fontWeight: '800', color: Colors.primary, marginBottom: 4 },
  statSubtitle: { fontSize: 11, color: Colors.textLight },
  tipsSection: { marginBottom: 20 },
  tipCard: { backgroundColor: Colors.card, borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: Colors.border },
  tipTitle: { fontSize: 14, fontWeight: '700', color: Colors.primary, marginBottom: 6 },
  tipText: { fontSize: 13, color: Colors.textDark, lineHeight: 18 },
});
