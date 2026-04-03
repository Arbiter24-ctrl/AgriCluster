import { Colors } from '@/constants/colors';
import { fetchClusters, fetchMapMarkers } from '@/services/api';
import { ClusterInfo, MatchItem } from '@/types/models';
import React, { useEffect, useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, View } from 'react-native';

const { width, height } = Dimensions.get('window');

export default function BuyerMap() {
  const [locations, setLocations] = useState<MatchItem[]>([]);
  const [clusters, setClusters] = useState<ClusterInfo[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchMapMarkers('buyer')
      .then((data) => setLocations(data))
      .catch(() => setError('Failed to load farm locations'));

    fetchClusters('buyer')
      .then((data) => setClusters(data))
      .catch(() => setError('Failed to load cluster data'));
  }, []);

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>Farm & Cluster Map</Text>
      <Text style={styles.note}>Map integration is disabled in Expo Go environment. Install `react-native-maps` for full interactive map with DBSCAN clusters.</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <View style={styles.placeholder}>
        <Text style={styles.placeholderText}>[Map view disabled in this dev environment]</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Cluster viability (top results)</Text>
        {clusters.map((cluster) => (
          <View key={cluster.id} style={styles.clusterCard}>
            <Text style={styles.clusterCardTitle}>{cluster.name}</Text>
            <Text style={styles.clusterCardText}>Farms: {cluster.farmCount} · Radius: {cluster.radiusKm} km</Text>
            <Text style={styles.clusterCardText}>Volume: {cluster.totalVolumeKg.toLocaleString()} kg · Score: {cluster.viabilityScore}</Text>
            <Text style={styles.clusterCardMeta}>{cluster.location}</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Nearby farm candidates</Text>
        {locations.map((loc) => (
          <View key={loc.id} style={styles.cardMini}>
            <Text style={styles.cardMiniTitle}>{loc.name}</Text>
            <Text style={styles.cardMiniText}>{loc.crop} • {loc.volumeKg}kg • {loc.distanceKm}km</Text>
          </View>
        ))}
      </View>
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
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.primary,
    marginBottom: 10,
  },
  note: {
    color: Colors.textLight,
    marginBottom: 14,
  },
  placeholder: {
    width: width - 36,
    height: height / 3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: '#f2f2f2',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },
  placeholderText: {
    color: Colors.muted,
    fontSize: 14,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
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
    fontWeight: '700',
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
    fontWeight: '700',
    marginBottom: 2,
  },
  cardMiniText: {
    color: Colors.textDark,
    fontSize: 13,
  },
  error: {
    color: Colors.danger,
    marginBottom: 8,
  },
});
