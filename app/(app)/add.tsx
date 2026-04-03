import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Colors } from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

export default function UnifiedAddScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useLocalSearchParams();
  const mode = (params.mode as string) || 'menu'; // 'menu', 'produce', or 'requirement'

  // Produce fields
  const [cropName, setCropName] = useState('');
  const [volumeKg, setVolumeKg] = useState('');
  const [harvestDate, setHarvestDate] = useState('');
  const [quality, setQuality] = useState('');
  const [price, setPrice] = useState('');

  // Requirement fields
  const [commodity, setCommodity] = useState('');
  const [buyerVolume, setBuyerVolume] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [radiusKm, setRadiusKm] = useState('');
  const [location, setLocation] = useState(user?.location || '');

  const [loading, setLoading] = useState(false);

  const handleSubmitProduce = async () => {
    setLoading(true);
    try {
      if (!cropName || !volumeKg || !harvestDate || !quality) {
        Alert.alert('Error', 'Please fill in all required fields');
        setLoading(false);
        return;
      }
      Alert.alert('Success', `Added ${cropName} to your inventory!`);
      setCropName('');
      setVolumeKg('');
      setHarvestDate('');
      setQuality('');
      setPrice('');
    } catch (e) {
      Alert.alert('Error', 'Failed to submit');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitRequirement = async () => {
    setLoading(true);
    try {
      if (!commodity || !buyerVolume || !preferredDate || !radiusKm || !location) {
        Alert.alert('Error', 'Please fill in all required fields');
        setLoading(false);
        return;
      }
      Alert.alert('Success', `Posted requirement for ${commodity}!`);
      setCommodity('');
      setBuyerVolume('');
      setPreferredDate('');
      setRadiusKm('');
      setLocation('');
    } catch (e) {
      Alert.alert('Error', 'Failed to submit');
    } finally {
      setLoading(false);
    }
  };

  if (mode === 'menu') {
    return (
      <ScrollView style={styles.page} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>What would you like to do?</Text>
          <Text style={styles.subtitle}>Choose an option below</Text>
        </View>

        <View style={styles.menuContainer}>
          <Button
            title="📝 Post a Requirement"
            onPress={() => router.push('/add?mode=requirement')}
            style={styles.menuBtn}
          />
          <Text style={styles.menuBtnText}>Tell farmers what you need</Text>

          <Button
            title="➕ Add Produce"
            onPress={() => router.push('/add?mode=produce')}
            style={styles.menuBtn}
          />
          <Text style={styles.menuBtnText}>List your produce for buyers</Text>
        </View>
      </ScrollView>
    );
  }

  if (mode === 'produce') {
    return (
      <ScrollView style={styles.page} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Pressable onPress={() => router.push('/add?mode=menu')} style={styles.backBtn}>
            <Text style={styles.backBtnText}>← Back</Text>
          </Pressable>
          <Text style={styles.title}>Add Produce</Text>
          <Text style={styles.subtitle}>List your fresh produce for buyers</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.sectionTitle}>Produce Details</Text>
          <Input label="Crop Name *" value={cropName} onChangeText={setCropName} placeholder="e.g., Tomatoes, Maize" />
          <Input label="Volume (kg) *" value={volumeKg} onChangeText={setVolumeKg} keyboardType="decimal-pad" placeholder="e.g., 500" />
          <Input label="Harvest Date *" value={harvestDate} onChangeText={setHarvestDate} placeholder="YYYY-MM-DD" />
          <Input label="Quality Grade *" value={quality} onChangeText={setQuality} placeholder="e.g., Grade A, Premium" />
          <Input label="Price per kg (optional)" value={price} onChangeText={setPrice} keyboardType="decimal-pad" placeholder="e.g., 150" />
          <Button title="List Produce" onPress={handleSubmitProduce} loading={loading} style={styles.submitBtn} />
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Pressable onPress={() => router.push('/add?mode=menu')} style={styles.backBtn}>
          <Text style={styles.backBtnText}>← Back</Text>
        </Pressable>
        <Text style={styles.title}>Post Requirement</Text>
        <Text style={styles.subtitle}>Tell farmers what you need</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.sectionTitle}>What You Need</Text>
        <Input label="Commodity *" value={commodity} onChangeText={setCommodity} placeholder="e.g., Tomatoes, Maize" />
        <Input label="Volume Needed (kg) *" value={buyerVolume} onChangeText={setBuyerVolume} keyboardType="decimal-pad" placeholder="e.g., 1000" />
        <Input label="Preferred Delivery Date *" value={preferredDate} onChangeText={setPreferredDate} placeholder="YYYY-MM-DD" />
        <Input label="Search Radius (km) *" value={radiusKm} onChangeText={setRadiusKm} keyboardType="decimal-pad" placeholder="e.g., 50" />
        <Input label="Location *" value={location} onChangeText={setLocation} placeholder="e.g., Nairobi" />
        <Button title="Post Requirement" onPress={handleSubmitRequirement} loading={loading} style={styles.submitBtn} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 18, paddingBottom: 28 },
  header: { marginBottom: 20 },
  backBtn: { marginBottom: 12, paddingVertical: 4, paddingHorizontal: 0 },
  backBtnText: { fontSize: 16, fontWeight: '600', color: Colors.primary },
  title: { fontSize: 24, fontWeight: '800', color: Colors.primary, marginBottom: 6 },
  subtitle: { color: Colors.textLight, fontSize: 14 },
  menuContainer: { marginTop: 20 },
  menuBtn: { marginBottom: 16 },
  menuBtnText: { color: Colors.textLight, fontSize: 13, marginBottom: 20, marginHorizontal: 4 },
  form: { backgroundColor: Colors.card, borderRadius: 14, padding: 16 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: Colors.primary, marginTop: 12, marginBottom: 12 },
  submitBtn: { marginTop: 16 },
});
