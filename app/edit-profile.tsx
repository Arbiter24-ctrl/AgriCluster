import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Colors } from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

export default function EditProfile() {
  const { user } = useAuth();
  const router = useRouter();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [location, setLocation] = useState(user?.location || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [farmName, setFarmName] = useState(user?.farmName || '');
  const [businessName, setBusinessName] = useState(user?.businessName || '');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setLocation(user.location);
      setPhone(user.phone || '');
      setFarmName(user.farmName || '');
      setBusinessName(user.businessName || '');
    }
  }, [user]);

  const handleSave = async () => {
    if (!name.trim() || !email.trim() || !location.trim()) {
      Alert.alert('Validation Error', 'Please fill in Name, Email, and Location');
      return;
    }

    setLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      Alert.alert('Success', 'Profile updated successfully!');
      router.back();
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backText}>← Back</Text>
        </Pressable>
        <Text style={styles.title}>Edit Profile</Text>
        <View style={{ width: 60 }} />
      </View>

      {/* Profile Photo Section */}
      <View style={styles.photoSection}>
        <View style={styles.photoContainer}>
          <Text style={styles.photoPlaceholder}>{name?.charAt(0).toUpperCase() || 'U'}</Text>
        </View>
        <Pressable style={styles.changePhotoBtn}>
          <Text style={styles.changePhotoText}>📷 Change Photo</Text>
        </Pressable>
      </View>

      {/* Form Section */}
      <View style={styles.formSection}>
        <Text style={styles.sectionTitle}>Personal Information</Text>

        <Input
          label="Full Name *"
          value={name}
          onChangeText={setName}
          placeholder="Enter your full name"
          style={styles.input}
        />

        <Input
          label="Email Address *"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          placeholder="Enter your email"
          style={styles.input}
        />

        <Input
          label="Location *"
          value={location}
          onChangeText={setLocation}
          placeholder="City, Region"
          style={styles.input}
        />

        <Input
          label="Phone Number"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          placeholder="+254 7XX XXX XXX"
          style={styles.input}
        />

        {/* Operations Section */}
        <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Your Operations</Text>

        <Input
          label="Farm Name (if farming)"
          value={farmName}
          onChangeText={setFarmName}
          placeholder="e.g., Green Valley Farm"
          style={styles.input}
        />

        <Input
          label="Business Name (if buying)"
          value={businessName}
          onChangeText={setBusinessName}
          placeholder="e.g., Agro Traders Ltd"
          style={styles.input}
        />
      </View>

      {/* Action Buttons */}
      <View style={styles.actionSection}>
        <Button
          title="Save Changes"
          onPress={handleSave}
          loading={loading}
          style={styles.saveBtn}
        />
        <Button
          title="Cancel"
          onPress={() => router.back()}
          variant="secondary"
          style={styles.cancelBtn}
        />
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
    paddingBottom: 28,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backButton: {
    width: 60,
    paddingVertical: 8,
  },
  backText: {
    color: Colors.primary,
    fontSize: 15,
    fontWeight: '600',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.textDark,
  },
  photoSection: {
    alignItems: 'center',
    paddingVertical: 28,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  photoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  photoPlaceholder: {
    fontSize: 48,
    fontWeight: '900',
    color: Colors.card,
  },
  changePhotoBtn: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  changePhotoText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  formSection: {
    paddingHorizontal: 18,
    paddingVertical: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primary,
    marginBottom: 14,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    marginBottom: 14,
  },
  actionSection: {
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 20,
  },
  saveBtn: {
    marginBottom: 10,
  },
  cancelBtn: {
    marginBottom: 10,
  },
});
