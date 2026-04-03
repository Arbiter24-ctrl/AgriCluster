import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import { fetchChatThreads, fetchDashboardStats, fetchNotifications } from '@/services/api';
import { ChatThread, NotificationItem } from '@/types/models';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

type ViewTab = 'profile' | 'notifications' | 'chats';

export default function UnifiedProfile() {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState<{ title: string; value: number; subtitle: string }[]>([]);
  const [activeTab, setActiveTab] = useState<ViewTab>('profile');
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [chatThreads, setChatThreads] = useState<ChatThread[]>([]);
  const [message, setMessage] = useState('');
  const [selectedThreadMessages, setSelectedThreadMessages] = useState<Array<{ id: string; text: string; sender: 'me' | 'them'; time: string }>>([
    { id: 'm1', text: 'Hi there! Interested in your listing.', sender: 'them', time: '09:12' },
    { id: 'm2', text: 'Great! When do you need delivery?', sender: 'me', time: '09:13' },
  ]);
  const router = useRouter();

  useEffect(() => {
    loadProfileData();
  }, [user]);

  const loadProfileData = async () => {
    try {
      const statsData = await fetchDashboardStats();
      const notifData = await fetchNotifications();
      const chatsData = await fetchChatThreads();
      setStats(statsData);
      setNotifications(notifData);
      setChatThreads(chatsData);
    } catch {
      // Loading failed
    }
  };

  const handleEditProfile = () => {
    router.push('/edit-profile' as any);
  };

  const sendMessage = () => {
    if (!message.trim()) return;
    setSelectedThreadMessages((prev) => [...prev, { id: `m${Date.now()}`, text: message.trim(), sender: 'me', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    setMessage('');
  };

  return (
    <View style={styles.page}>
      {/* Tab Navigation */}
      <View style={styles.tabBar}>
        <Pressable
          style={[styles.tab, activeTab === 'profile' && styles.tabActive]}
          onPress={() => setActiveTab('profile')}>
          <Text style={[styles.tabText, activeTab === 'profile' && styles.tabTextActive]}>👤 Profile</Text>
        </Pressable>
        <Pressable
          style={[styles.tab, activeTab === 'notifications' && styles.tabActive]}
          onPress={() => setActiveTab('notifications')}>
          <Text style={[styles.tabText, activeTab === 'notifications' && styles.tabTextActive]}>🔔 Alerts</Text>
        </Pressable>
        <Pressable
          style={[styles.tab, activeTab === 'chats' && styles.tabActive]}
          onPress={() => setActiveTab('chats')}>
          <Text style={[styles.tabText, activeTab === 'chats' && styles.tabTextActive]}>💬 Chats</Text>
        </Pressable>
      </View>

      {/* Content based on active tab */}
      {activeTab === 'profile' ? (
        <ScrollView style={styles.content} contentContainerStyle={styles.contentPadded} showsVerticalScrollIndicator={false}>
          <View style={styles.coverContainer}>
            <View style={styles.coverImage} />
            <View style={styles.coverOverlay} />
            <Text style={styles.coverName}>{user?.name || 'User'}</Text>
            <Text style={styles.coverLabel}>🌾🏪 Farmer & Buyer</Text>
          </View>

          <View style={styles.profileSummary}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{user?.name?.charAt(0).toUpperCase() || 'U'}</Text>
            </View>

            <View style={styles.infoBlock}>
              <Text style={styles.userName}>{user?.name || 'User'}</Text>
              <Text style={styles.userBio}>{user?.location}</Text>
              <Text style={styles.userBio}>{user?.email || 'noreply@example.com'}</Text>
            </View>
          </View>

          {(user?.farmName || user?.businessName) && (
            <View style={styles.businessCard}>
              <Text style={styles.sectionTitle}>Your Operations</Text>
              {user?.farmName && <Text style={styles.sectionText}>🌾 Farm: {user.farmName}</Text>}
              {user?.businessName && <Text style={styles.sectionText}>🏪 Business: {user.businessName}</Text>}
            </View>
          )}

          <View style={styles.profileActions}>
            <Button
              title="✏️ Edit Profile"
              onPress={handleEditProfile}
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
              {user?.name} is an active farmer and buyer using AgriMatch to connect with opportunities in the agricultural sector.
            </Text>
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Contact</Text>
            <Text style={styles.sectionText}>Phone: {user?.phone || 'Not provided'}</Text>
            <Text style={styles.sectionText}>Email: {user?.email}</Text>
          </View>

          <View style={styles.bottomActions}>
            <Button title="Logout" onPress={logout} variant="secondary" style={styles.bottomBtn} />
          </View>
        </ScrollView>
      ) : activeTab === 'notifications' ? (
        <ScrollView style={styles.content} contentContainerStyle={styles.contentPadded} showsVerticalScrollIndicator={false}>
          <Text style={styles.tabTitle}>Notifications</Text>
          <Text style={styles.tabSubtitle}>Alerts and updates</Text>
          
          {notifications.length === 0 ? (
            <Text style={styles.emptyText}>No notifications yet.</Text>
          ) : (
            notifications.map((item) => (
              <View key={item.id} style={[styles.notificationCard, item.read ? styles.readCard : styles.unreadCard]}>
                <Text style={styles.notificationTitle}>{item.title}</Text>
                <Text style={styles.notificationBody}>{item.message}</Text>
                <Text style={styles.notificationTime}>{item.time}</Text>
              </View>
            ))
          )}
        </ScrollView>
      ) : (
        <View style={styles.chatContainer}>
          <KeyboardAvoidingView style={styles.chatContent} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={80}>
            <View style={styles.chatThreads}>
              {chatThreads.length > 0 ? (
                <ScrollView showsVerticalScrollIndicator={false}>
                  {chatThreads.map((thread) => (
                    <Pressable key={thread.threadId} style={styles.threadCard}>
                      <View style={styles.threadInfo}>
                        <Text style={styles.threadTitle}>{thread.matchId}</Text>
                        <Text style={styles.threadPreview}>{thread.lastMessage}</Text>
                      </View>
                      <View style={styles.threadMeta}>
                        <Text style={styles.threadTime}>{thread.lastActive}</Text>
                        {thread.unread > 0 && <View style={styles.unreadBadge}><Text style={styles.unreadText}>{thread.unread}</Text></View>}
                      </View>
                    </Pressable>
                  ))}
                </ScrollView>
              ) : (
                <Text style={styles.emptyText}>No chat threads yet.</Text>
              )}
            </View>

            <View style={styles.messageInputContainer}>
              <TextInput
                style={styles.messageInput}
                value={message}
                onChangeText={setMessage}
                placeholder="Type message..."
                placeholderTextColor={Colors.textLight}
              />
              <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}>
                <Text style={styles.sendText}>Send</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </View>
      )}
    </View>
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
  businessCard: {
    marginHorizontal: 18,
    marginTop: 16,
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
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
  tabBar: {
    flexDirection: 'row',
    backgroundColor: Colors.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: Colors.primary,
    backgroundColor: '#F2FFF2',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textLight,
  },
  tabTextActive: {
    color: Colors.primary,
  },
  contentPadded: {
    paddingBottom: 28,
  },
  notificationCard: {
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    marginHorizontal: 18,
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
  tabTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.primary,
    marginBottom: 4,
    paddingHorizontal: 18,
    paddingTop: 18,
  },
  tabSubtitle: {
    color: Colors.textLight,
    marginBottom: 14,
    paddingHorizontal: 18,
  },
  emptyText: {
    color: Colors.textLight,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 20,
  },
  chatContainer: {
    flex: 1,
  },
  chatContent: {
    flex: 1,
  },
  chatThreads: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 12,
  },
  threadCard: {
    flexDirection: 'row',
    backgroundColor: Colors.card,
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  threadInfo: {
    flex: 1,
  },
  threadTitle: {
    fontWeight: '700',
    fontSize: 14,
    color: Colors.textDark,
    marginBottom: 2,
  },
  threadPreview: {
    fontSize: 13,
    color: Colors.textLight,
  },
  threadMeta: {
    alignItems: 'flex-end',
  },
  threadTime: {
    fontSize: 12,
    color: Colors.muted,
    marginBottom: 4,
  },
  unreadBadge: {
    backgroundColor: Colors.primary,
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  unreadText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
  messageInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.card,
  },
  messageInput: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 8,
  },
  sendBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  sendText: {
    color: '#fff',
    fontWeight: '700',
  },
});
