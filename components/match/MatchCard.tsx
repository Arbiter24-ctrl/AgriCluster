import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { MatchItem } from '../../types/models';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';

interface MatchCardProps {
  match: MatchItem;
}

export function MatchCard({ match }: MatchCardProps) {
  return (
    <Card style={styles.container}>
      <View style={styles.imageWrapper}>
        <Image
          style={styles.image}
          source={{ uri: match.imageUrl || 'https://images.unsplash.com/photo-1495462915365-dde2f7f19ab5?auto=format&fit=crop&w=800&q=80' }}
          resizeMode="cover"
        />
        <View style={styles.imageOverlay} />
        <View style={styles.imageLabelRow}>
          <Text style={styles.imageLabelName}>{match.name}</Text>
          <Text style={styles.imageLabelType}>{match.businessType}</Text>
        </View>
      </View>

      <View style={styles.header}>
        <Text style={styles.name}>{match.name}</Text>
        <Badge text={`${match.similarityScore}%`} variant={match.similarityScore > 80 ? 'success' : 'warning'} />
      </View>
      <Text style={styles.business}>{match.businessType}</Text>
      <View style={styles.row}>
        <Text style={styles.value}>Crop: {match.crop}</Text>
        <Text style={styles.value}>Volume: {match.volumeKg}kg</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.value}>Distance: {match.distanceKm} km</Text>
        <Text style={styles.value}>Score: {match.similarityScore}%</Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 0,
    minHeight: 380,
    width: '100%',
    padding: 0,
    borderRadius: 16,
    overflow: 'hidden',
  },
  imageWrapper: {
    width: '100%',
    height: 210,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    overflow: 'hidden',
    marginBottom: 12,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.28)',
  },
  imageLabelRow: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 14,
  },
  imageLabelName: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '800',
    textShadowColor: 'rgba(0,0,0,0.7)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  imageLabelType: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
    marginTop: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
    color: '#254117',
  },
  business: {
    fontSize: 14,
    color: '#5E6A5A',
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  value: {
    color: '#334B3A',
    fontSize: 14,
  },
});
