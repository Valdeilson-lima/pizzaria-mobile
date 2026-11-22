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
import { Input } from "./componentes/input";
import { Button } from "./componentes/button";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  function handleLogin() {
    Alert.alert("Login", `Email: ${email}\nSenha: ${password}`);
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
            loading={false}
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
