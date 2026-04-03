import { Colors } from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import { fetchDashboardStats } from '@/services/api';
import { StatisticCard } from '@/types/models';
import React, { useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

export default function UnifiedHome() {
  const { user } = useAuth();
  const [stats, setStats] = useState<StatisticCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDashboardStats();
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
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={Colors.primary} />}
      showsVerticalScrollIndicator={false}>
      {/* Header Section */}
      <View style={styles.header}>
        <View style={styles.greeting}>
          <Text style={styles.emoji}>🌾🏪</Text>
          <View>
            <Text style={styles.title}>Welcome back,</Text>
            <Text style={styles.welcome}>{user?.name || 'User'}</Text>
          </View>
        </View>
        <Text style={styles.subtitle}>Farm & Trade in One Platform</Text>
      </View>

      {/* Dashboard Stats */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.status}>Loading your dashboard...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.error}>{error}</Text>
        </View>
      ) : (
        <>
          <View style={styles.statsContainer}>
            <Text style={styles.sectionLabel}>Activity Overview</Text>
            <View style={styles.statsGrid}>
              {stats.map((item, index) => (
                <View key={item.title} style={[styles.statCard, index === 0 && styles.statCard1, index === 1 && styles.statCard2, index === 2 && styles.statCard3]}>
                  <View style={styles.statTop}>
                    <Text style={styles.statLabel}>{item.title}</Text>
                    <Text style={styles.statIcon}>{['📦', '💚', '👥'][index]}</Text>
                  </View>
                  <Text style={styles.statNumber}>{item.value}</Text>
                  <Text style={styles.statDesc}>{item.subtitle}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Pro Tips Section */}
          <View style={styles.tipsContainer}>
            <View style={styles.tipsHeader}>
              <Text style={styles.sectionLabel}>💡 Pro Tips</Text>
            </View>
            <View style={styles.tipsList}>
              <View style={styles.tipCard}>
                <View style={styles.tipIconBg}>
                  <Text style={styles.tipIcon}>⏰</Text>
                </View>
                <View style={styles.tipContent}>
                  <Text style={styles.tipTitle}>Market Timing</Text>
                  <Text style={styles.tipText}>Sell early morning for 15-20% better prices. Buy mid-day for better selection.</Text>
                </View>
              </View>
              <View style={styles.tipCard}>
                <View style={styles.tipIconBg}>
                  <Text style={styles.tipIcon}>✨</Text>
                </View>
                <View style={styles.tipContent}>
                  <Text style={styles.tipTitle}>Quality Matters</Text>
                  <Text style={styles.tipText}>Quality produce sells 30% faster. Well-written requirements get better offers.</Text>
                </View>
              </View>
            </View>
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: 12,
  },
  content: {
    padding: 20,
    paddingBottom: 100,
  },

  // Header
  header: {
    marginBottom: 32,
  },
  greeting: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  emoji: {
    fontSize: 40,
    marginRight: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.textLight,
    marginBottom: 4,
  },
  welcome: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.primary,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textLight,
    fontWeight: '500',
  },

  // Section Labels
  sectionLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textDark,
    marginBottom: 14,
  },

  // Stats Section
  statsContainer: {
    marginBottom: 32,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '31%',
    borderRadius: 14,
    padding: 14,
    paddingVertical: 12,
    marginBottom: 12,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  statCard1: {
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
    borderLeftWidth: 3,
    borderLeftColor: '#FF6B6B',
  },
  statCard2: {
    backgroundColor: 'rgba(43, 122, 11, 0.1)',
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
  },
  statCard3: {
    backgroundColor: 'rgba(78, 205, 196, 0.1)',
    borderLeftWidth: 3,
    borderLeftColor: '#4ECDC4',
  },
  statTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: Colors.textLight,
    flex: 1,
    lineHeight: 13,
  },
  statIcon: {
    fontSize: 18,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.textDark,
    marginBottom: 4,
  },
  statDesc: {
    fontSize: 9.5,
    color: Colors.textLight,
    fontWeight: '500',
    lineHeight: 12,
  },

  // Loading & Error
  loadingContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  status: {
    color: Colors.textLight,
    fontSize: 14,
    fontWeight: '500',
  },
  errorContainer: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: '#FFE5E5',
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: Colors.danger,
  },
  errorIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  error: {
    color: Colors.danger,
    fontWeight: '600',
    fontSize: 14,
  },

  // Tips Section
  tipsContainer: {
    marginBottom: 20,
  },
  tipsHeader: {
    marginBottom: 14,
  },
  tipsList: {
  },
  tipCard: {
    flexDirection: 'row',
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 16,
    alignItems: 'flex-start',
    marginBottom: 12,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  tipIconBg: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: 'rgba(43, 122, 11, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  tipIcon: {
    fontSize: 22,
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textDark,
    marginBottom: 4,
  },
  tipText: {
    fontSize: 12,
    color: Colors.textLight,
    lineHeight: 18,
    fontWeight: '500',
  },
});
