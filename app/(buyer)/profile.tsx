import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import { fetchDashboardStats } from '@/services/api';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

export default function BuyerProfile() {
  const { user, logout } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [location, setLocation] = useState(user?.location || '');
  const [address, setAddress] = useState(user?.address || '');
  const [phone, setPhone] = useState(user?.phone || '+2547XXXXXXX');
  const [businessName, setBusinessName] = useState(user?.businessName || 'My Business');
  const [stats, setStats] = useState<{ title: string; value: number; subtitle: string }[]>([]);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setLocation(user.location);
      setAddress(user.address || '');
      setPhone(user.phone || '+2547XXXXXXX');
      setBusinessName(user.businessName || 'My Business');
    }

    (async () => {
      const data = await fetchDashboardStats('buyer');
      setStats(data);
    })();
  }, [user]);

  const [isEditMode, setIsEditMode] = useState(false);
  const router = useRouter();

  const save = () => {
    Alert.alert('Saved', 'Profile change is saved locally for demo purposes.');
    setIsEditMode(false);
  };

  const openNotifications = () => {
    router.push('/(buyer)/notifications');
  };

  return (
    <View style={styles.page}>
      <View style={styles.coverContainer}>
        <View style={styles.coverImage} />
        <View style={styles.coverOverlay} />
        <Text style={styles.coverName}>{user?.name || 'Buyer'}</Text>
        <Text style={styles.coverLabel}>{user?.businessName || 'My Business'}</Text>
      </View>

      <View style={styles.profileSummary}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>{user?.name?.charAt(0).toUpperCase() || 'B'}</Text>
        </View>

        <View style={styles.infoBlock}>
          <Text style={styles.userName}>{user?.name || 'Buyer'}</Text>
          <Text style={styles.userBio}>{businessName} • {location}</Text>
          <Text style={styles.userBio}>{user?.email || 'noreply@example.com'}</Text>
        </View>
      </View>

      <View style={styles.profileActions}> 
        <Button
          title={isEditMode ? 'Finish Editing' : 'Edit Profile'}
          onPress={() => setIsEditMode((p) => !p)}
          variant="secondary"
          style={styles.actionBtnSmall}
        />
        <Button
          title="Notifications"
          onPress={openNotifications}
          variant="secondary"
          style={styles.actionBtnSmall}
        />
      </View>

      <View style={styles.profileLinks}>
        <Button
          title="Open Map"
          onPress={() => router.push('/(buyer)/map')}
          variant="primary"
          style={styles.actionBtnSmall}
        />
        <Button
          title="Open Chats"
          onPress={() => router.push('/(buyer)/chats')}
          variant="primary"
          style={styles.actionBtnSmall}
        />
      </View>

      <View style={styles.statsPanel}>
        {stats.map((item) => (
          <View key={item.title} style={styles.statCard}>
            <Text style={styles.statValue}>{item.value}</Text>
            <Text style={styles.statLabel}>{item.title}</Text>
          </View>
        ))}
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>About</Text>
        <Text style={styles.sectionText}>
          {user?.name} is a dedicated {businessName} based in {location}. This profile is structured to support a full buyer supply chain workflow.
        </Text>
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Contact</Text>
        <Text style={styles.sectionText}>Phone: {phone}</Text>
        <Text style={styles.sectionText}>Address: {address || 'Not specified'}</Text>
      </View>

      <View style={styles.bottomActions}>
        <Button title="Save" onPress={save} disabled={!isEditMode} style={styles.bottomBtn} />
        <Button title="Logout" onPress={logout} variant="secondary" style={styles.bottomBtn} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  coverContainer: {
    height: 220,
    backgroundColor: '#a2d4b7',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  coverImage: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.primary,
  },
  coverOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  coverName: {
    color: Colors.card,
    fontSize: 26,
    fontWeight: '800',
    marginBottom: 4,
  },
  coverLabel: {
    color: Colors.card,
    fontSize: 14,
  },
  profileSummary: {
    marginTop: -42,
    marginHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 14,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  avatarCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: '900',
    color: Colors.card,
  },
  infoBlock: {
    flex: 1,
  },
  userName: {
    color: Colors.textDark,
    fontSize: 20,
    fontWeight: '800',
  },
  userBio: {
    color: Colors.textLight,
    fontSize: 13,
    marginTop: 2,
  },
  profileActions: {
    marginHorizontal: 18,
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  profileLinks: {
    marginHorizontal: 18,
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionBtnSmall: {
    flex: 1,
    marginHorizontal: 4,
  },
  statsPanel: {
    marginHorizontal: 18,
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 12,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  statValue: {
    color: Colors.primary,
    fontSize: 20,
    fontWeight: '800',
  },
  statLabel: {
    color: Colors.textLight,
    fontSize: 12,
    marginTop: 5,
  },
  sectionCard: {
    marginHorizontal: 18,
    marginTop: 12,
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sectionTitle: {
    color: Colors.primary,
    fontWeight: '700',
    fontSize: 15,
    marginBottom: 8,
  },
  sectionText: {
    color: Colors.textDark,
    fontSize: 14,
    lineHeight: 20,
  },
  bottomActions: {
    marginHorizontal: 18,
    marginTop: 16,
  },
  bottomBtn: {
    marginBottom: 10,
  },
});
