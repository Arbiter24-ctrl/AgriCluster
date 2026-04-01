import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Colors } from '@/constants/colors';
import { submitRequirement } from '@/services/api';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

export default function PostRequirement() {
  const [commodity, setCommodity] = useState('');
  const [volumeKg, setVolumeKg] = useState('');
  const [date, setDate] = useState('');
  const [radius, setRadius] = useState('');
  const [location, setLocation] = useState('Nairobi');
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!commodity || !volumeKg || !date || !radius || !location) {
      Alert.alert('Validation error', 'Please fill all fields.');
      return;
    }

    setLoading(true);
    try {
      await submitRequirement({ commodity, volumeKg: Number(volumeKg), preferredDate: date, radiusKm: Number(radius), location });
      Alert.alert('Success', 'Requirement posted successfully.');
      setCommodity('');
      setVolumeKg('');
      setDate('');
      setRadius('');
    } catch {
      Alert.alert('Error', 'Could not post requirement.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.heroTitle}>Post a Requirement</Text>
        <Text style={styles.heroSubtitle}>Let farmers know your buy needs and get matched instantly.</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionLabel}>Request Details</Text>
        <Input label="Commodity" value={commodity} onChangeText={setCommodity} placeholder="e.g. Maize" />
        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <Input label="Quantity (kg)" value={volumeKg} onChangeText={setVolumeKg} keyboardType="numeric" placeholder="3000" />
          </View>
          <View style={styles.halfWidth}>
            <Input label="Location" value={location} onChangeText={setLocation} placeholder="Nairobi" />
          </View>
        </View>

        <Input label="Preferred Harvest Date" value={date} onChangeText={setDate} placeholder="2026-10-01" />

        <Text style={styles.metricLabel}>Search Radius</Text>
        <View style={styles.radiusWrapper}>
          <Input style={styles.radiusInput} value={radius} onChangeText={setRadius} keyboardType="numeric" placeholder="80" />
          <Text style={styles.radiusUnit}>km</Text>
        </View>

        <View style={styles.validationFrame}>
          <Text style={styles.validationText}>Must be a positive number and within service area.</Text>
        </View>

        <Text style={styles.sectionLabel}>Why this helps</Text>
        <Text style={styles.infoText}>A complete requirement helps us rank matches with the best farms based on volume, location, and date.</Text>

        <Button title="Submit Requirement" onPress={onSubmit} loading={loading} disabled={loading} icon="" iconPosition="left" style={styles.actionBtn} />
      </View>

      <Text style={styles.note}>This is a demo system; posted requirements are mocked and refreshed on reload.</Text>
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
  header: {
    marginBottom: 20,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.primary,
    marginBottom: 6,
  },
  heroSubtitle: {
    fontSize: 15,
    color: Colors.textLight,
    lineHeight: 20,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionLabel: {
    fontSize: 16,
    color: Colors.primary,
    fontWeight: '700',
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  halfWidth: {
    width: '48%',
  },
  metricLabel: {
    fontSize: 14,
    color: Colors.textDark,
    marginBottom: 6,
    marginTop: 10,
    fontWeight: '600',
  },
  radiusWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  radiusInput: {
    flex: 1,
  },
  radiusUnit: {
    fontSize: 14,
    color: Colors.textDark,
    fontWeight: '700',
  },
  validationFrame: {
    backgroundColor: '#EEFAF0',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#C7E9D8',
    padding: 12,
    marginBottom: 16,
  },
  validationText: {
    fontSize: 13,
    color: Colors.success,
    lineHeight: 18,
  },
  infoText: {
    color: Colors.textDark,
    fontSize: 14,
    marginBottom: 18,
    lineHeight: 20,
  },
  actionBtn: {
    marginTop: 6,
  },
  note: {
    color: Colors.textLight,
    marginTop: 12,
    textAlign: 'center',
  }
});
