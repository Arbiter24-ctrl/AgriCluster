import { Colors } from '@/constants/colors';
import { fetchMapMarkers } from '@/services/api';
import { MatchItem } from '@/types/models';
import React, { useEffect, useState } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';

const { width, height } = Dimensions.get('window');

export default function FarmerMap() {
  const [markers, setMarkers] = useState<MatchItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchMapMarkers('farmer')
      .then((data) => setMarkers(data))
      .catch(() => setError('Unable to load map markers'));
  }, []);

  return (
    <View style={styles.page}>
      <Text style={styles.title}>Nearby Buyers</Text>
      <Text style={styles.note}>Map integration is disabled in Expo Go environment. Install `react-native-maps` with expo install for full map view.</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <View style={styles.placeholder}>
        <Text style={styles.placeholderText}>[Map view disabled]</Text>
      </View>
      <View style={styles.cluster}> 
        <Text style={styles.clusterText}>{markers.length} buyers nearby</Text>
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
    padding: 16,
    fontSize: 22,
    color: Colors.primary,
    fontWeight: '700',
  },
  map: {
    width,
    height: height - 110,
  },
  error: {
    color: Colors.danger,
    marginHorizontal: 16,
    marginBottom: 8,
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
});
