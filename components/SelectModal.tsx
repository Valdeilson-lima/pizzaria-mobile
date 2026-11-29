import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { borderRadius, colors, fontSize, spacing } from "@/constants/theme";

interface SelectModalProps<T> {
  visible: boolean;
  title: string;
  options: T[];
  selectedId?: string;
  getKey: (item: T) => string;
  getLabel: (item: T) => string;
  getSublabel?: (item: T) => string;
  emptyMessage?: string;
  onSelect: (item: T) => void;
  onClose: () => void;
}

export function SelectModal<T>({
  visible,
  title,
  options,
  selectedId,
  getKey,
  getLabel,
  getSublabel,
  emptyMessage = "Nenhum item disponível.",
  onSelect,
  onClose,
}: SelectModalProps<T>) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.content} onPress={() => {}}>
          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>
            <TouchableOpacity onPress={onClose} hitSlop={8}>
              <Text style={styles.closeText}>Fechar</Text>
            </TouchableOpacity>
          </View>

          {options.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>{emptyMessage}</Text>
            </View>
          ) : (
            <FlatList
              data={options}
              keyExtractor={getKey}
              showsVerticalScrollIndicator={false}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
              renderItem={({ item }) => {
                const key = getKey(item);
                const isSelected = key === selectedId;
                const sublabel = getSublabel?.(item);

                return (
                  <TouchableOpacity
                    style={[styles.option, isSelected && styles.optionSelected]}
                    activeOpacity={0.7}
                    onPress={() => {
                      onSelect(item);
                      onClose();
                    }}
                  >
                    <View style={styles.optionTextContainer}>
                      <Text
                        style={[
                          styles.optionLabel,
                          isSelected && styles.optionLabelSelected,
                        ]}
                      >
                        {getLabel(item)}
                      </Text>
                      {sublabel ? (
                        <Text style={styles.optionSublabel}>{sublabel}</Text>
                      ) : null}
                    </View>

                    {isSelected ? (
                      <Text style={styles.checkmark}>✓</Text>
                    ) : null}
                  </TouchableOpacity>
                );
              }}
            />
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
  },
  content: {
    backgroundColor: colors.background,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.borderColor,
    maxHeight: "70%",
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderColor,
  },
  title: {
    color: colors.primary,
    fontSize: fontSize.lg,
    fontWeight: "bold",
  },
  closeText: {
    color: colors.brand,
    fontSize: fontSize.md,
    fontWeight: "600",
  },
  emptyContainer: {
    padding: spacing.xl,
    alignItems: "center",
  },
  emptyText: {
    color: colors.gray,
    fontSize: fontSize.md,
    textAlign: "center",
  },
  separator: {
    height: 1,
    backgroundColor: colors.borderColor,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  optionSelected: {
    backgroundColor: colors.backgroundInput,
  },
  optionTextContainer: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  optionLabel: {
    color: colors.primary,
    fontSize: fontSize.lg,
  },
  optionLabelSelected: {
    color: colors.green,
    fontWeight: "bold",
  },
  optionSublabel: {
    color: colors.gray,
    fontSize: fontSize.sm,
    marginTop: 2,
  },
  checkmark: {
    color: colors.green,
    fontSize: fontSize.lg,
    fontWeight: "bold",
  },
});
