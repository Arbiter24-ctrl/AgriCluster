import { Colors } from "@/constants/colors";
import { useAuth } from "@/context/AuthContext";
import { fetchChatThreads } from "@/services/api";
import { ChatThread } from "@/types/models";
import React, { useEffect, useState } from "react";
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  timestamp: string;
  isOwn: boolean;
}

export default function UnifiedChats() {
  const { user } = useAuth();
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const data = await fetchChatThreads();
        setThreads(data);
      } catch {
        setError("Unable to load chat threads");
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  const loadChatMessages = (threadId: string) => {
    // Mock messages for demo
    const mockMessages: ChatMessage[] = [
      {
        id: "1",
        sender: "Maria Flores",
        text: "Hi! I saw your cacao listing. Are you interested in bulk orders?",
        timestamp: "10:30 AM",
        isOwn: false,
      },
      {
        id: "2",
        sender: "You",
        text: "Yes, I have premium cacao beans available. What quantity do you need?",
        timestamp: "10:35 AM",
        isOwn: true,
      },
      {
        id: "3",
        sender: "Maria Flores",
        text: "Looking for 800kg this month. Can you deliver to Davao City?",
        timestamp: "10:40 AM",
        isOwn: false,
      },
      {
        id: "4",
        sender: "You",
        text: "I can arrange delivery within 3 days. Rate is ₱450/kg.",
        timestamp: "10:42 AM",
        isOwn: true,
      },
    ];
    setMessages(mockMessages);
    setSelectedThreadId(threadId);
  };

  const handleSend = () => {
    if (newMessage.trim()) {
      const newMsg: ChatMessage = {
        id: (messages.length + 1).toString(),
        sender: "You",
        text: newMessage,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        isOwn: true,
      };
      setMessages([...messages, newMsg]);
      setNewMessage("");
    }
  };

  // Chat thread view
  if (selectedThreadId) {
    const selectedThread = threads.find((t) => t.threadId === selectedThreadId);
    return (
      <View style={styles.page}>
        {/* Header */}
        <View style={styles.chatHeader}>
          <Pressable
            style={styles.backBtn}
            onPress={() => setSelectedThreadId(null)}
          >
            <Text style={styles.backBtnText}>← Back</Text>
          </Pressable>
          <View>
            <Text style={styles.chatHeaderTitle}>
              {selectedThread?.lastMessage || "Chat"}
            </Text>
            <Text style={styles.chatHeaderSubtitle}>
              Match #{selectedThread?.matchId}
            </Text>
          </View>
        </View>

        {/* Messages */}
        <ScrollView
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
        >
          {messages.length === 0 ? (
            <View style={styles.emptyMessages}>
              <Text style={styles.emptyText}>
                No messages yet. Start the conversation!
              </Text>
            </View>
          ) : (
            messages.map((msg) => (
              <View
                key={msg.id}
                style={[styles.messageBubble, msg.isOwn && styles.ownMessage]}
              >
                <View style={[styles.bubble, msg.isOwn && styles.ownBubble]}>
                  <Text
                    style={[
                      styles.messageText,
                      msg.isOwn && styles.ownMessageText,
                    ]}
                  >
                    {msg.text}
                  </Text>
                </View>
                <Text style={styles.timestamp}>{msg.timestamp}</Text>
              </View>
            ))
          )}
        </ScrollView>

        {/* Input Area */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Type a message..."
            placeholderTextColor={Colors.textLight}
            value={newMessage}
            onChangeText={setNewMessage}
            multiline
          />
          <Pressable
            style={[
              styles.sendBtn,
              !newMessage.trim() && styles.sendBtnDisabled,
            ]}
            onPress={handleSend}
            disabled={!newMessage.trim()}
          >
            <Text style={styles.sendBtnText}>Send</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // Chat list view
  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Chats</Text>
      <Text style={styles.subtitle}>Talk directly with your matches.</Text>

      {loading && <Text style={styles.loading}>Loading conversations...</Text>}
      {error && <Text style={styles.error}>{error}</Text>}

      {threads.map((thread) => (
        <Pressable
          key={thread.threadId}
          style={styles.threadCard}
          onPress={() => loadChatMessages(thread.threadId)}
        >
          <View>
            <Text style={styles.threadTitle}>{thread.lastMessage}</Text>
            <Text style={styles.threadMeta}>
              {thread.lastActive} · {thread.unread} unread
            </Text>
          </View>
          <Text style={styles.threadSecondary}>Match {thread.matchId}</Text>
        </Pressable>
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
    fontWeight: "800",
    color: Colors.primary,
    marginBottom: 4,
  },
  subtitle: {
    color: Colors.textLight,
    marginBottom: 14,
  },
  threadCard: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 14,
    marginBottom: 10,
  },
  threadTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.textDark,
  },
  threadMeta: {
    color: Colors.textLight,
    marginTop: 4,
  },
  threadSecondary: {
    color: Colors.muted,
    marginTop: 8,
    fontSize: 12,
  },
  loading: {
    color: Colors.textLight,
    marginBottom: 10,
  },
  error: {
    color: Colors.danger,
    marginBottom: 10,
  },

  // Chat view styles
  chatHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 12,
  },
  backBtn: {
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  backBtnText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.primary,
  },
  chatHeaderTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textDark,
  },
  chatHeaderSubtitle: {
    fontSize: 12,
    color: Colors.textLight,
    marginTop: 2,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  emptyMessages: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    minHeight: 200,
  },
  emptyText: {
    color: Colors.textLight,
    fontSize: 14,
    textAlign: "center",
  },
  messageBubble: {
    marginBottom: 12,
    flexDirection: "column",
    alignItems: "flex-start",
  },
  ownMessage: {
    alignItems: "flex-end",
  },
  bubble: {
    maxWidth: "80%",
    backgroundColor: Colors.card,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  ownBubble: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  messageText: {
    fontSize: 14,
    color: Colors.textDark,
    lineHeight: 20,
  },
  ownMessageText: {
    color: Colors.card,
  },
  timestamp: {
    fontSize: 11,
    color: Colors.textLight,
    marginTop: 6,
    marginHorizontal: 4,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.card,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: 10,
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    backgroundColor: Colors.background,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: Colors.textDark,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  sendBtnDisabled: {
    backgroundColor: Colors.border,
  },
  sendBtnText: {
    color: Colors.card,
    fontWeight: "700",
    fontSize: 12,
  },
});
