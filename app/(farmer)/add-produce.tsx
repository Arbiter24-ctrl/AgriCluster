import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Colors } from '@/constants/colors';
import { submitProduce } from '@/services/api';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function AddProduceScreen() {
  const [cropName, setCropName] = useState('');
  const [volumeKg, setVolumeKg] = useState('');
  const [price, setPrice] = useState('');
  const [harvestDate, setHarvestDate] = useState('');
  const [bestBefore, setBestBefore] = useState('');
  const [location, setLocation] = useState('Nairobi');
  const [quality, setQuality] = useState('');
  const [description, setDescription] = useState('');
  const [certifications, setCertifications] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const toggleCertification = (cert: string) => {
    setCertifications(prev =>
      prev.includes(cert)
        ? prev.filter(c => c !== cert)
        : [...prev, cert]
    );
  };

  const handleSubmit = async () => {
    if (!cropName || !volumeKg || !harvestDate || !location) {
      Alert.alert('Validation', 'Please complete all required fields.');
      return;
    }
    setLoading(true);
    try {
      await submitProduce({
        cropName,
        volumeKg: Number(volumeKg),
        harvestDate,
        location,
        price: price ? Number(price) : undefined,
        bestBefore: bestBefore || undefined,
        quality: quality || undefined,
        description: description || undefined,
        certifications: certifications.length > 0 ? certifications : undefined,
      });
      Alert.alert('Success', 'Produce listed successfully!');
      // Reset form
      setCropName('');
      setVolumeKg('');
      setPrice('');
      setHarvestDate('');
      setBestBefore('');
      setQuality('');
      setDescription('');
      setCertifications([]);
    } catch {
      Alert.alert('Error', 'Failed to list produce.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.icon}>🌾</Text>
        <Text style={styles.title}>Add New Produce</Text>
        <Text style={styles.subtitle}>List your fresh harvest for buyers</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.sectionTitle}>📦 Produce Details</Text>

        <Input
          label="Crop Type"
          value={cropName}
          onChangeText={setCropName}
          placeholder="e.g., Tomatoes, Maize, Potatoes"
          autoCapitalize="words"
        />

        <View style={styles.row}>
          <View style={styles.halfInput}>
            <Input
              label="Quantity (kg)"
              value={volumeKg}
              onChangeText={setVolumeKg}
              keyboardType="numeric"
              placeholder="100"
            />
          </View>
          <View style={styles.halfInput}>
            <Input
              label="Price per kg (KSh)"
              value={price}
              onChangeText={setPrice}
              keyboardType="numeric"
              placeholder="120"
            />
          </View>
        </View>

        <Text style={styles.sectionTitle}>📅 Harvest Information</Text>

        <Input
          label="Harvest Date"
          value={harvestDate}
          onChangeText={setHarvestDate}
          placeholder="YYYY-MM-DD"
        />

        <Input
          label="Best Before Date"
          value={bestBefore}
          onChangeText={setBestBefore}
          placeholder="YYYY-MM-DD"
        />

        <Text style={styles.sectionTitle}>📍 Location & Quality</Text>

        <Input
          label="Farm Location"
          value={location}
          onChangeText={setLocation}
          placeholder="City, Region"
          autoCapitalize="words"
        />

        <View style={styles.qualitySection}>
          <Text style={styles.qualityLabel}>Quality Grade</Text>
          <View style={styles.qualityButtons}>
            {['A', 'B', 'C'].map((grade) => (
              <TouchableOpacity
                key={grade}
                style={[
                  styles.qualityBtn,
                  quality === grade && styles.qualityBtnActive
                ]}
                onPress={() => setQuality(grade)}
              >
                <Text style={[
                  styles.qualityBtnText,
                  quality === grade && styles.qualityBtnTextActive
                ]}>
                  Grade {grade}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <Text style={styles.sectionTitle}>📝 Additional Details</Text>

        <Input
          label="Description (Optional)"
          value={description}
          onChangeText={setDescription}
          placeholder="Any special notes about your produce..."
          multiline
          numberOfLines={3}
        />

        <View style={styles.certificationSection}>
          <Text style={styles.certificationLabel}>Certifications</Text>
          <View style={styles.certButtons}>
            {['Organic', 'Fair Trade', 'GAP Certified'].map((cert) => (
              <TouchableOpacity
                key={cert}
                style={[
                  styles.certBtn,
                  certifications.includes(cert) && styles.certBtnActive
                ]}
                onPress={() => toggleCertification(cert)}
              >
                <Text style={[
                  styles.certBtnText,
                  certifications.includes(cert) && styles.certBtnTextActive
                ]}>
                  {cert}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <Button
          title="List Produce"
          onPress={handleSubmit}
          loading={loading}
          disabled={!cropName || !volumeKg || !harvestDate || !location}
          style={styles.submitBtn}
        />

        <View style={styles.tips}>
          <Text style={styles.tipsTitle}>💡 Listing Tips</Text>
          <Text style={styles.tipsText}>
            • Use accurate weights and grades for better matches{'\n'}
            • Include photos when possible{'\n'}
            • Respond quickly to buyer inquiries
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
    paddingTop: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  icon: {
    fontSize: 48,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.primary,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textLight,
    textAlign: 'center',
  },
  form: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 20,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.primary,
    marginTop: 20,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    width: '48%',
  },
  qualitySection: {
    marginBottom: 20,
  },
  qualityLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.textDark,
    marginBottom: 12,
  },
  qualityButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  qualityBtn: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  qualityBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  qualityBtnText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.textDark,
  },
  qualityBtnTextActive: {
    color: Colors.card,
  },
  certificationSection: {
    marginBottom: 20,
  },
  certificationLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.textDark,
    marginBottom: 12,
  },
  certButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  certBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    marginRight: 8,
    marginBottom: 8,
  },
  certBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  certBtnText: {
    fontSize: 14,
    color: Colors.textDark,
  },
  certBtnTextActive: {
    color: Colors.card,
  },
  submitBtn: {
    marginTop: 20,
    marginBottom: 20,
  },
  tips: {
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary,
    marginBottom: 8,
  },
  tipsText: {
    fontSize: 14,
    color: Colors.textLight,
    lineHeight: 20,
  },
});
