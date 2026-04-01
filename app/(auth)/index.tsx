import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/colors';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function AuthIndex() {
  const router = useRouter();

  return (
    <View style={styles.page}>
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <Text style={styles.logo}>🌾</Text>
        </View>
        <Text style={styles.title}>AgriMatch</Text>
        <Text style={styles.tagline}>Smart Agriculture Connections</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.subtitle}>Connect farmers and buyers for better agriculture</Text>

        <View style={styles.features}>
          <View style={styles.feature}>
            <Text style={styles.featureIcon}>🤝</Text>
            <Text style={styles.featureText}>Direct farmer-buyer connections</Text>
          </View>
          <View style={styles.feature}>
            <Text style={styles.featureIcon}>📊</Text>
            <Text style={styles.featureText}>Real-time market insights</Text>
          </View>
          <View style={styles.feature}>
            <Text style={styles.featureIcon}>📍</Text>
            <Text style={styles.featureText}>Location-based matching</Text>
          </View>
        </View>

        <View style={styles.actions}>
          <Button
            title="Get Started"
            onPress={() => router.push('/(auth)/register')}
            style={styles.primaryBtn}
          />
          <View style={styles.login}>
            <Text style={styles.linkText}>Already have an account? </Text>
            <Text style={styles.link} onPress={() => router.push('/(auth)/login')}>
              Sign In
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  logo: {
    fontSize: 36,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: Colors.primary,
    marginBottom: 8,
    textAlign: 'center',
  },
  tagline: {
    fontSize: 16,
    color: Colors.textLight,
    textAlign: 'center',
    fontWeight: '500',
  },
  content: {
    flex: 1,
  },
  subtitle: {
    fontSize: 18,
    color: Colors.textDark,
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 24,
  },
  features: {
    marginBottom: 40,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  featureIcon: {
    fontSize: 24,
    marginRight: 16,
    width: 30,
    textAlign: 'center',
  },
  featureText: {
    fontSize: 16,
    color: Colors.textDark,
    flex: 1,
  },
  actions: {
    alignItems: 'center',
  },
  primaryBtn: {
    marginBottom: 20,
    width: '100%',
    maxWidth: 300,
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
