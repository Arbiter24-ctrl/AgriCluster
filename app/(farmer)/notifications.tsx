import { Colors } from '@/constants/colors';
import { fetchNotifications } from '@/services/api';
import { NotificationItem } from '@/types/models';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

export default function FarmerNotifications() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const data = await fetchNotifications('farmer');
        setNotifications(data);
      } catch {
        setError('Unable to load notifications');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>Notifications</Text>
      <Text style={styles.subtitle}>Alerts for new requirements, cluster opportunities, and chat events.</Text>
      {loading && <Text style={styles.loading}>Loading updates...</Text>}
      {error && <Text style={styles.error}>{error}</Text>}
      {!loading && !error && notifications.length === 0 && (
        <Text style={styles.empty}>No notifications yet. Check back soon.</Text>
      )}

      {notifications.map((item) => (
        <View key={item.id} style={[styles.notificationCard, item.read ? styles.readCard : styles.unreadCard]}>
          <Text style={styles.notificationTitle}>{item.title}</Text>
          <Text style={styles.notificationBody}>{item.message}</Text>
          <Text style={styles.notificationTime}>{item.time}</Text>
        </View>
      ))}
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
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.primary,
    marginBottom: 4,
  },
  subtitle: {
    color: Colors.textLight,
    marginBottom: 14,
  },
  notificationCard: {
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
  },
  unreadCard: {
    borderColor: Colors.primary,
    backgroundColor: '#F2FFF2',
  },
  readCard: {
    borderColor: Colors.border,
    backgroundColor: Colors.card,
  },
  notificationTitle: {
    fontWeight: '700',
    fontSize: 15,
    color: Colors.textDark,
    marginBottom: 4,
  },
  notificationBody: {
    color: Colors.textLight,
    marginBottom: 6,
  },
  notificationTime: {
    color: Colors.muted,
    fontSize: 12,
  },
  loading: {
    color: Colors.textLight,
    marginBottom: 10,
  },
  empty: {
    color: Colors.textLight,
    marginBottom: 10,
  },
  error: {
    color: Colors.danger,
    marginBottom: 10,
  },
});