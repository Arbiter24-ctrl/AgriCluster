import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Colors } from "@/constants/colors";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login, loading, error } = useAuth();
  const router = useRouter();

  const handleLogin = () => {
    login(email.trim(), password);
  };

  const handleGmailLogin = () => {
    // Gmail login will be handled by the backend integration
    // For now, this shows the Gmail login button and passes control to the backend
    console.log("Gmail login initiated");
    // Backend will handle the actual OAuth flow
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.select({ ios: "padding", android: undefined })}
      style={styles.page}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.logo}>🌾</Text>
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>Sign in to your AgriMatch account</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.sectionTitle}>Account Information</Text>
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
            placeholder="Enter your password"
          />

          <View style={styles.forgotPassword}>
            <Text style={styles.forgotText}>Forgot your password?</Text>
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Button
            title="Sign In"
            onPress={handleLogin}
            loading={loading}
            disabled={!email || !password}
            style={styles.submitBtn}
          />

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity
            style={styles.gmailButton}
            onPress={handleGmailLogin}
          >
            <Text style={styles.gmailButtonText}>📧 Sign in with Gmail</Text>
          </TouchableOpacity>

          <View style={styles.register}>
            <Text style={styles.linkText}>New to AgriMatch? </Text>
            <Text
              style={styles.link}
              onPress={() => router.push("/(auth)/register")}
            >
              Create Account
            </Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            By signing in, you agree to our Terms of Service and Privacy Policy
          </Text>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: 40,
  },
  logo: {
    fontSize: 48,
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: Colors.primary,
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textLight,
    textAlign: "center",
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
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.primary,
    marginBottom: 16,
  },
  forgotPassword: {
    alignItems: "flex-end",
    marginBottom: 20,
  },
  forgotText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: "500",
  },
  error: {
    color: Colors.danger,
    marginBottom: 16,
    textAlign: "center",
  },
  submitBtn: {
    marginBottom: 20,
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.textLight,
    opacity: 0.3,
  },
  dividerText: {
    paddingHorizontal: 16,
    color: Colors.textLight,
    fontSize: 14,
  },
  register: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  linkText: {
    color: Colors.textLight,
    fontSize: 16,
  },
  link: {
    color: Colors.primary,
    fontWeight: "600",
    fontSize: 16,
  },
  footer: {
    alignItems: "center",
    paddingHorizontal: 20,
  },
  footerText: {
    color: Colors.textLight,
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
  },
  gmailButton: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  gmailButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
});
