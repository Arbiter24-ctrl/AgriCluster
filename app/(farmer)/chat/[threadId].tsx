import { Colors } from '@/constants/colors';
import { useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function FarmerChatThread() {
  const params = useLocalSearchParams();
  const threadId = params.threadId as string;
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Array<{ id: string; text: string; sender: 'me' | 'them'; time: string }>>([
    { id: 'm1', text: 'I have 2 tons of maize ready for pickup.', sender: 'them', time: '08:47' },
    { id: 'm2', text: 'Perfect, let’s schedule delivery this week.', sender: 'me', time: '08:49' },
  ]);

  const sendMessage = () => {
    if (!message.trim()) return;
    setMessages((prev) => [...prev, { id: `m${Date.now()}`, text: message.trim(), sender: 'me', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    setMessage('');
  };

  return (
    <KeyboardAvoidingView style={styles.page} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={80}>
      <Text style={styles.title}>Chat thread {threadId}</Text>
      <ScrollView style={styles.chatArea} contentContainerStyle={styles.chatContent}>
        {messages.map((item) => (
          <View key={item.id} style={[styles.bubble, item.sender === 'me' ? styles.meBubble : styles.themBubble]}>
            <Text style={styles.bubbleText}>{item.text}</Text>
            <Text style={styles.bubbleTime}>{item.time}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={message}
          onChangeText={setMessage}
          placeholder="Type your message..."
          placeholderTextColor={Colors.textLight}
        />
        <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}>
          <Text style={styles.sendText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: Colors.background },
  title: { fontSize: 20, fontWeight: '700', color: Colors.primary, padding: 14 },
  chatArea: { flex: 1, paddingHorizontal: 14 },
  chatContent: { paddingBottom: 20 },
  bubble: { borderRadius: 16, padding: 10, marginBottom: 8, maxWidth: '80%' },
  meBubble: { backgroundColor: Colors.success, alignSelf: 'flex-end' },
  themBubble: { backgroundColor: Colors.card, alignSelf: 'flex-start', borderWidth: 1, borderColor: Colors.border },
  bubbleText: { color: '#1a1a1a' },
  bubbleTime: { color: Colors.textLight, fontSize: 10, marginTop: 4, textAlign: 'right' },
  inputRow: { flexDirection: 'row', alignItems: 'center', padding: 10, borderTopWidth: 1, borderTopColor: Colors.border, backgroundColor: Colors.card },
  input: { flex: 1, backgroundColor: '#fff', borderRadius: 20, borderWidth: 1, borderColor: Colors.border, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8 },
  sendBtn: { backgroundColor: Colors.primary, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20 },
  sendText: { color: '#fff', fontWeight: '700' },
});