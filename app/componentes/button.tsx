import {
  TouchableOpacity,
  Text,
  TouchableOpacityProps,
  ActivityIndicator,
  StyleSheet,
} from "react-native";

import { borderRadius, colors, spacing } from "@/constants/theme";

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: "primary" | "secundary";
  loading?: boolean;
}

export function Button({
  title,
  variant = "primary",
  loading = false,
  disabled,
  style,
  ...props
}: ButtonProps) {
  const backgroundColor = variant === "primary" ? colors.green : colors.brand;
  return (
    <TouchableOpacity
      disabled={disabled || loading}
      style={[
        { backgroundColor: backgroundColor },
        styles.button,
        (disabled || loading) && styles.buttonDisable,
        style,
      ]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={colors.background} />
      ) : (
        <Text style={styles.buttonText}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: "100%",
    height: 50,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.lg,
  },
  buttonDisable: {
    opacity: 0.6,
  },
  buttonText: {
    color: colors.background,
    fontWeight: "bold",
    fontSize: 18,
  },
});
