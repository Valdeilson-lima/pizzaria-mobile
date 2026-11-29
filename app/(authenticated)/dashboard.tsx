import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import axios from "axios";
import { borderRadius, colors, fontSize, spacing } from "@/constants/theme";
import { useAuth } from "@/contexts/AuthContext";
import { CreateOrderResponse } from "@/types";
import { getApiErrorMessage } from "@/utils/format";
import { Input } from "../componentes/input";
import { Button } from "../componentes/button";
import api from "@/services/api";

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const [tableNumber, setTableNumber] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleOpenTable() {
    const parsedTable = Number(tableNumber);

    if (
      !tableNumber.trim() ||
      !Number.isInteger(parsedTable) ||
      parsedTable <= 0
    ) {
      Alert.alert("Atenção", "Digite um número de mesa inteiro e válido.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post<CreateOrderResponse>("/order", {
        table: parsedTable,
      });

      setTableNumber("");
      router.push({
        pathname: "/(authenticated)/order",
        params: {
          order_id: response.data.id,
          table: String(response.data.table),
        },
      });
    } catch (error) {
      const apiMessage = getApiErrorMessage(
        error,
        "Ocorreu um erro ao abrir a mesa. Tente novamente."
      );

      console.log(
        "Erro ao abrir mesa:",
        axios.isAxiosError(error) ? error.response?.data : error
      );
      Alert.alert("Erro", apiMessage);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.logoText}>
            Sujeito<Text style={styles.logoBrand}>Pizzaria</Text>
          </Text>
          {user?.name && <Text style={styles.greeting}>Olá, {user.name}</Text>}
        </View>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={signOut}
          activeOpacity={0.7}
        >
          <Text style={styles.logoutText}>Sair</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView style={styles.content} behavior={"padding"}>
        <View style={styles.card}>
          <Text style={styles.title}>Novo pedido</Text>
          <Text style={styles.subtitle}>
            Informe o número da mesa para iniciar um atendimento.
          </Text>

          <Input
            placeholder="Número da mesa"
            placeholderTextColor={colors.gray}
            keyboardType="numeric"
            value={tableNumber}
            onChangeText={setTableNumber}
            style={styles.tableInput}
          />

          <Button
            title="Abrir mesa"
            variant="primary"
            loading={loading}
            disabled={loading}
            onPress={handleOpenTable}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderColor,
  },
  logoText: {
    fontSize: fontSize.xl,
    fontWeight: "bold",
    color: colors.primary,
  },
  logoBrand: {
    color: colors.brand,
  },
  greeting: {
    color: colors.gray,
    fontSize: fontSize.md,
    marginTop: 2,
  },
  logoutButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    backgroundColor: colors.brand,
  },
  logoutText: {
    color: colors.primary,
    fontWeight: "bold",
    fontSize: fontSize.md,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
  },
  card: {
    gap: spacing.md,
  },
  title: {
    fontSize: 30,
    fontWeight: "bold",
    color: colors.primary,
    textAlign: "center",
  },
  subtitle: {
    fontSize: fontSize.md,
    color: colors.gray,
    textAlign: "center",
    marginBottom: spacing.sm,
  },
  tableInput: {
    textAlign: "center",
    fontSize: fontSize.xl,
  },
});
