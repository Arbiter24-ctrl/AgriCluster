import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Colors } from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import { fetchDashboardStats } from '@/services/api';
import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

export default function FarmerProfile() {
  const { user, logout } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [location, setLocation] = useState(user?.location || '');
  const [phone, setPhone] = useState(user?.phone || '+2547XXXXXXX');
  const [businessType, setBusinessType] = useState(user?.businessType || 'Organic Farm');
  const [farmName, setFarmName] = useState(user?.farmName || '');
  const [address, setAddress] = useState(user?.address || '');
  const [stats, setStats] = useState<{ title: string; value: number; subtitle: string }[]>([]);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setLocation(user.location);
      setPhone(user.phone || '+2547XXXXXXX');
      setBusinessType(user.businessType || 'Organic Farm');
      setFarmName(user.farmName || 'Ivy Green');
      setAddress(user.address || '');
    }

    (async () => {
      const data = await fetchDashboardStats('farmer');
      setStats(data);
    })();
  }, [user]);

  const saveProfile = () => {
    Alert.alert('Profile saved', 'Your profile changes are saved locally for demo.');
  };

  return (
    <View style={styles.page}>
      <Text style={styles.title}>Farmer Profile</Text>
      <Text style={styles.subtitle}>All your account details at a glance</Text>

      <View style={styles.topCard}>
        <Text style={styles.cardTitle}>About your farm</Text>
        <Text style={styles.cardText}>{farmName}</Text>
        <Text style={styles.cardText}>{businessType}</Text>
        <Text style={styles.cardMeta}>{user?.role?.toUpperCase()} • {location}</Text>
      </View>

      <View style={styles.statsRow}>
        {stats.map((item) => (
          <View key={item.title} style={styles.statCard}>
            <Text style={styles.statValue}>{item.value}</Text>
            <Text style={styles.statLabel}>{item.title}</Text>
            <Text style={styles.statSub}>{item.subtitle}</Text>
          </View>
        ))}
      </View>

      <Input label="Name" value={name} onChangeText={setName} />
      <Input label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
      <Input label="Location" value={location} onChangeText={setLocation} />
      <Input label="Address" value={address} onChangeText={setAddress} />
      <Input label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />

      <Button title="Save Changes" onPress={saveProfile} />
      <Button title="Logout" onPress={logout} variant="secondary" />
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 18,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.primary,
    marginBottom: 6,
  },
  subtitle: {
    color: Colors.textLight,
    marginBottom: 16,
  },
  topCard: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardTitle: {
    fontWeight: '600',
    color: Colors.primary,
    marginBottom: 6,
  },
  cardText: {
    color: Colors.textDark,
    fontSize: 16,
    marginBottom: 2,
  },
  cardMeta: {
    color: Colors.muted,
    fontSize: 13,
    marginTop: 8,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statCard: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 10,
    flex: 1,
    marginRight: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statValue: {
    color: Colors.primary,
    fontWeight: '700',
    fontSize: 20,
  },
  statLabel: {
    color: Colors.textDark,
    fontSize: 12,
    marginTop: 4,
  },
  statSub: {
    color: Colors.textLight,
    fontSize: 11,
    marginTop: 2,
  },
});
