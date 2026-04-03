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
  const [formError, setFormError] = useState('');

  const onSubmit = async () => {
    setFormError('');

    if (!commodity.trim() || !volumeKg.trim() || !date.trim() || !radius.trim() || !location.trim()) {
      setFormError('All fields are required to keep requests accurate and actionable.');
      return;
    }

    const volume = Number(volumeKg);
    const radiusVal = Number(radius);

    if (Number.isNaN(volume) || volume <= 0) {
      setFormError('Quantity must be a positive number.');
      return;
    }

    if (Number.isNaN(radiusVal) || radiusVal <= 0) {
      setFormError('Radius must be a positive number in km.');
      return;
    }

    setLoading(true);
    try {
      await submitRequirement({
        commodity: commodity.trim(),
        volumeKg: volume,
        preferredDate: date.trim(),
        radiusKm: radiusVal,
        location: location.trim(),
      });

      Alert.alert('Success', 'Your requirement has been posted, and we are matching with farms now.');

      setCommodity('');
      setVolumeKg('');
      setDate('');
      setRadius('');
      setLocation('');
    } catch {
      Alert.alert('Error', 'Could not post requirement at this moment; try again shortly.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
        <Text style={styles.headerBadge}>Step 2 of 3</Text>
        <Text style={styles.heroTitle}>Post a Requirement</Text>
        <Text style={styles.heroSubtitle}>Let farmers know your buy needs and get matched instantly.</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionLabel}>Requirements Form</Text>

        {formError ? <Text style={styles.formError}>{formError}</Text> : null}

        <Input label="Commodity" value={commodity} onChangeText={setCommodity} placeholder="e.g. Maize" />

        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <Input
              label="Quantity (kg)"
              value={volumeKg}
              onChangeText={setVolumeKg}
              keyboardType="numeric"
              placeholder="3000"
            />
          </View>
          <View style={styles.halfWidth}>
            <Input label="Location" value={location} onChangeText={setLocation} placeholder="Nairobi" />
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <Input
              label="Preferred Harvest Date"
              value={date}
              onChangeText={setDate}
              placeholder="2026-10-01"
            />
          </View>
          <View style={styles.halfWidth}>
            <Text style={styles.metricLabel}>Search radius</Text>
            <View style={styles.radiusWrapper}>
              <Input style={styles.radiusInput} value={radius} onChangeText={setRadius} keyboardType="numeric" placeholder="80" />
              <Text style={styles.radiusUnit}>km</Text>
            </View>
          </View>
        </View>

        <View style={styles.validationFrame}>
          <Text style={styles.validationText}>Complete and accurate requests support fast, high-quality matches.</Text>
        </View>

        <View style={styles.quickSummary}>
          <Text style={styles.summaryTitle}>Estimations</Text>
          <Text style={styles.summaryItem}>Market cluster awareness enabled</Text>
          <Text style={styles.summaryItem}>Expected fulfillment: 24-48 hours</Text>
          <Text style={styles.summaryItem}>AI ranking: active</Text>
        </View>

        <Button
          title="Post Requirement"
          onPress={onSubmit}
          loading={loading}
          disabled={loading}
          style={styles.actionBtn}
        />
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
  formError: {
    color: Colors.danger,
    backgroundColor: '#FDECEA',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#F5C6CB',
    padding: 10,
    marginBottom: 12,
  },
  quickSummary: {
    backgroundColor: '#F1FCF7',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D6EFE3',
    padding: 12,
    marginBottom: 16,
  },
  summaryTitle: {
    color: Colors.primary,
    fontWeight: '700',
    marginBottom: 4,
  },
  summaryItem: {
    color: Colors.textDark,
    fontSize: 13,
    marginBottom: 2,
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
  },
  headerBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.secondary,
    color: Colors.primary,
    borderRadius: 16,
    paddingVertical: 4,
    paddingHorizontal: 10,
    fontWeight: '700',
    marginBottom: 8,
  },
  heroTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: Colors.primary,
    marginBottom: 6,
  },
  heroSubtitle: {
    fontSize: 15,
    color: Colors.textLight,
    lineHeight: 22,
    marginBottom: 14,
  },
});
