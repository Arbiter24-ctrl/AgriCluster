import { Colors } from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import { fetchChatThreads } from '@/services/api';
import { ChatThread } from '@/types/models';
import { Link } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

export default function UnifiedChats() {
  const { user } = useAuth();
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const data = await fetchChatThreads('buyer');
        setThreads(data);
      } catch {
        setError('Unable to load chat threads');
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>Chats</Text>
      <Text style={styles.subtitle}>Talk directly with your matches.</Text>

      {loading && <Text style={styles.loading}>Loading conversations...</Text>}
      {error && <Text style={styles.error}>{error}</Text>}

      {threads.map((thread) => (
        <Link key={thread.threadId} href={`/chat/${thread.threadId}` as any} style={styles.threadCard}>
          <View>
            <Text style={styles.threadTitle}>{thread.lastMessage}</Text>
            <Text style={styles.threadMeta}>{thread.lastActive} · {thread.unread} unread</Text>
          </View>
          <Text style={styles.threadSecondary}>Match {thread.matchId}</Text>
        </Link>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { backgroundColor: Colors.background, flex: 1 },
  content: { padding: 18, paddingBottom: 28 },
  title: { fontSize: 24, fontWeight: '800', color: Colors.primary, marginBottom: 4 },
  subtitle: { color: Colors.textLight, marginBottom: 14 },
  threadCard: { backgroundColor: Colors.card, borderRadius: 12, borderWidth: 1, borderColor: Colors.border, padding: 14, marginBottom: 10 },
  threadTitle: { fontSize: 15, fontWeight: '700', color: Colors.textDark },
  threadMeta: { color: Colors.textLight, marginTop: 4 },
  threadSecondary: { color: Colors.muted, marginTop: 8, fontSize: 12 },
  loading: { color: Colors.textLight, marginBottom: 10 },
  error: { color: Colors.danger, marginBottom: 10 },
});
