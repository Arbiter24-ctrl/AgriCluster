import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Colors } from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'farmer' | 'buyer' | null>(null);
  const { register, loading, error } = useAuth();
  const router = useRouter();

  const handleSignup = () => {
    if (!role) return;
    register(name.trim(), email.trim(), password, role);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.select({ ios: 'padding', android: undefined })} style={styles.page}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.logo}>🌾</Text>
          <Text style={styles.title}>Join AgriMatch</Text>
          <Text style={styles.subtitle}>Create your account to get started</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          <Input
            label="Full Name"
            value={name}
            onChangeText={setName}
            placeholder="Enter your full name"
          />

          <Text style={styles.sectionTitle}>Account Details</Text>
          <Input
            label="Email Address"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="your@email.com"
          />
          <Input
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="Create a strong password"
          />

          <Text style={styles.sectionTitle}>Account Type</Text>
          <Text style={styles.roleDescription}>Select your role in the agricultural community</Text>
          <View style={styles.roleButtons}>
            <Button
              title="🌾 Farmer"
              onPress={() => setRole('farmer')}
              variant={role === 'farmer' ? 'primary' : 'secondary'}
              style={styles.roleBtn}
            />
            <Button
              title="🏪 Buyer"
              onPress={() => setRole('buyer')}
              variant={role === 'buyer' ? 'primary' : 'secondary'}
              style={styles.roleBtn}
            />
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Button
            title="Create Account"
            onPress={handleSignup}
            loading={loading}
            disabled={!role || !name || !email || !password}
            style={styles.submitBtn}
          />

          <View style={styles.login}>
            <Text style={styles.linkText}>Already have an account? </Text>
            <Text style={styles.link} onPress={() => router.push('/(auth)/login')}>
              Sign In
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  logo: {
    fontSize: 48,
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.primary,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textLight,
    textAlign: 'center',
  },
  form: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 20,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.primary,
    marginTop: 20,
    marginBottom: 12,
  },
  roleDescription: {
    fontSize: 14,
    color: Colors.textLight,
    marginBottom: 16,
    lineHeight: 20,
  },
  roleButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  roleBtn: {
    flex: 1,
    marginHorizontal: 5,
    paddingVertical: 12,
  },
  error: {
    color: Colors.danger,
    marginBottom: 16,
    textAlign: 'center',
  },
  submitBtn: {
    marginTop: 10,
    marginBottom: 20,
  },
  login: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  linkText: {
    color: Colors.textLight,
    fontSize: 16,
  },
  link: {
    color: Colors.primary,
    fontWeight: '600',
    fontSize: 16,
  },
});
