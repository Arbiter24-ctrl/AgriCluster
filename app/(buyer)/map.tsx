import { Colors } from '@/constants/colors';
import { fetchMapMarkers } from '@/services/api';
import { MatchItem } from '@/types/models';
import React, { useEffect, useState } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';

const { width, height } = Dimensions.get('window');

export default function BuyerMap() {
  const [locations, setLocations] = useState<MatchItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchMapMarkers('buyer')
      .then((data) => setLocations(data))
      .catch(() => setError('Failed to load farm locations'));
  }, []);

  return (
    <View style={styles.page}>
      <Text style={styles.title}>Farm Locations</Text>
      <Text style={styles.note}>Map integration is disabled in Expo Go environment. Install `react-native-maps` with expo install for full map view.</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <View style={styles.placeholder}>
        <Text style={styles.placeholderText}>[Map view disabled]</Text>
      </View>
      <View style={styles.cluster}>
        <Text style={styles.clusterText}>{locations.length} farms nearby</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  title: {
    paddingHorizontal: 18,
    paddingTop: 14,
    fontSize: 22,
    fontWeight: '700',
    color: Colors.primary,
  },
  map: {
    width,
    height: height - 90,
  },
  note: {
    color: Colors.textLight,
    marginHorizontal: 16,
    marginBottom: 12,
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
    marginHorizontal: 18,
    marginTop: 12,
  },
  placeholderText: {
    color: Colors.muted,
    fontSize: 14,
  },
  cluster: {
    position: 'absolute',
    bottom: 20,
    left: 24,
    right: 24,
    borderRadius: 12,
    backgroundColor: '#ffffffcc',
    padding: 10,
    alignItems: 'center',
  },
  clusterText: {
    color: Colors.textDark,
    fontWeight: '600',
  },
  error: {
    color: Colors.danger,
    marginHorizontal: 18,
    marginBottom: 8,
  },
});
