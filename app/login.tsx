import { colors, spacing, fontSize } from "@/constants/theme";
import {
  Alert,
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useState } from "react";
import axios from "axios";
import { Input } from "./componentes/input";
import { Button } from "./componentes/button";
import { useAuth } from "@/contexts/AuthContext";
import { ApiErrorResponse } from "@/types";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();

  async function handleLogin() {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Erro", "Por favor, preencha todos os campos.");
      return;
    }

    try {
      setLoading(true);
      await signIn(email, password);
    } catch (error) {
      const apiMessage = axios.isAxiosError<ApiErrorResponse>(error)
        ? error.response?.data?.error || error.response?.data?.message
        : undefined;

      Alert.alert(
        "Erro",
        apiMessage || "Falha ao fazer login. Verifique suas credenciais."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior="padding">
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logoContainer}>
          <Text style={styles.logoText}>
            Sujeito<Text style={styles.logoBrand}>Pizzaria</Text>
          </Text>
          <Text style={styles.logoSbutitle}>Garçom App</Text>
        </View>

        <View style={styles.formContainer}>
          <Input
            label="Email:"
            placeholder="Digite seu Email..."
            placeholderTextColor={colors.gray}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Input
            label="Senha:"
            placeholder="Digite sua Senha..."
            placeholderTextColor={colors.gray}
            secureTextEntry={true}
            value={password}
            onChangeText={setPassword}
            keyboardType="numeric"
          />
          <Button
            title="Acessar"
            variant="primary"
            loading={loading}
            onPress={handleLogin}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: spacing.xl,
  },
  logoText: {
    fontSize: 34,
    color: colors.primary,
    fontWeight: "bold",
  },
  logoBrand: {
    color: colors.brand,
  },
  logoSbutitle: {
    color: colors.primary,
    fontSize: fontSize.lg,
    marginTop: 4,
  },
  formContainer: {
    gap: spacing.md,
  },
});
