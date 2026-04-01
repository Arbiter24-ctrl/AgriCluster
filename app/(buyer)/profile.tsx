import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Colors } from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import { fetchDashboardStats } from '@/services/api';
import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

export default function BuyerProfile() {
  const { user, logout } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [location, setLocation] = useState(user?.location || '');
  const [address, setAddress] = useState(user?.address || '');
  const [phone, setPhone] = useState(user?.phone || '+2547XXXXXXX');
  const [businessType, setBusinessType] = useState(user?.businessType || 'Commodity Trader');
  const [stats, setStats] = useState<{ title: string; value: number; subtitle: string }[]>([]);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setLocation(user.location);
      setAddress(user.address || '');
      setPhone(user.phone || '+2547XXXXXXX');
      setBusinessType(user.businessType || 'Commodity Trader');
    }

    (async () => {
      const data = await fetchDashboardStats('buyer');
      setStats(data);
    })();
  }, [user]);

  const save = () => {
    Alert.alert('Saved', 'Profile change is saved locally for demo purposes.');
  };

  return (
    <View style={styles.page}>
      <Text style={styles.title}>Buyer Profile</Text>
      <Text style={styles.subtitle}>Account summary & preferences</Text>

      <View style={styles.topCard}>
        <Text style={styles.cardTitle}>Business overview</Text>
        <Text style={styles.cardText}>{user?.name}</Text>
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

      <Button title="Save" onPress={save} />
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
    color: Colors.primary,
    fontWeight: '700',
    marginBottom: 6,
  },
  subtitle: {
    color: Colors.textLight,
    marginBottom: 14,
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
