import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { borderRadius, colors, fontSize, spacing } from "@/constants/theme";
import { SelectModal } from "@/components/SelectModal";
import api from "@/services/api";
import {
  AddOrderItemResponse,
  CancelOrderResponse,
  Category,
  DetailOrderResponse,
  ListCategoriesResponse,
  ListProductsByCategoryResponse,
  Product,
  RemoveOrderItemResponse,
  SendOrderResponse,
} from "@/types";
import { formatPrice, getApiErrorMessage } from "@/utils/format";
import { Button } from "../componentes/button";
import { Input } from "../componentes/input";

interface OrderItemRow {
  id: string;
  product_id: string;
  name: string;
  amount: number;
  price: number;
}

export default function Order() {
  const { order_id, table } = useLocalSearchParams<{
    order_id: string;
    table: string;
  }>();

  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null
  );
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [productModalVisible, setProductModalVisible] = useState(false);

  const [amount, setAmount] = useState("1");
  const [items, setItems] = useState<OrderItemRow[]>([]);

  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [addingItem, setAddingItem] = useState(false);
  const [removingItemId, setRemovingItemId] = useState<string | null>(null);
  const [closingOrder, setClosingOrder] = useState(false);

  const [finishModalVisible, setFinishModalVisible] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [sendingOrder, setSendingOrder] = useState(false);

  useEffect(() => {
    if (!order_id) {
      router.replace("/(authenticated)/dashboard");
      return;
    }

    async function loadInitialData() {
      try {
        setLoadingCategories(true);
        const [categoriesResponse, detailResponse] = await Promise.all([
          api.get<ListCategoriesResponse>("/category"),
          api.get<DetailOrderResponse>("/order/detail", {
            params: { order_id },
          }),
        ]);

        const loadedCategories = categoriesResponse.data;
        setCategories(loadedCategories);
        if (loadedCategories.length > 0) {
          setSelectedCategory(loadedCategories[0]);
        }

        const existingItems: OrderItemRow[] =
          detailResponse.data.orderItems.map((item) => ({
            id: item.id,
            product_id: item.product.id,
            name: item.product.name,
            amount: item.amount,
            price: item.product.price,
          }));
        setItems(existingItems);
      } catch (error) {
        Alert.alert(
          "Erro",
          getApiErrorMessage(error, "Não foi possível carregar os dados.")
        );
      } finally {
        setLoadingCategories(false);
      }
    }

    loadInitialData();
  }, [order_id]);

  useEffect(() => {
    if (!selectedCategory) {
      return;
    }

    let cancelled = false;
    const categoryId = selectedCategory.id;

    async function loadProducts() {
      try {
        setLoadingProducts(true);
        const response = await api.get<ListProductsByCategoryResponse>(
          "/category/product",
          {
            params: { categoryId },
          }
        );

        if (cancelled) return;
        setProducts(response.data);
        setSelectedProduct(response.data[0] ?? null);
      } catch (error) {
        if (cancelled) return;
        setProducts([]);
        setSelectedProduct(null);
        Alert.alert(
          "Erro",
          getApiErrorMessage(
            error,
            "Não foi possível carregar os produtos desta categoria."
          )
        );
      } finally {
        if (!cancelled) {
          setLoadingProducts(false);
        }
      }
    }

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, [selectedCategory]);

  function handleChangeAmount(delta: number) {
    const current = parseInt(amount, 10) || 1;
    const next = Math.max(1, current + delta);
    setAmount(String(next));
  }

  async function handleAddItem() {
    if (!order_id || !selectedProduct) {
      Alert.alert("Atenção", "Selecione um produto para adicionar ao pedido.");
      return;
    }

    const parsedAmount = Number(amount);
    if (!Number.isInteger(parsedAmount) || parsedAmount <= 0) {
      Alert.alert("Atenção", "Informe uma quantidade inteira maior que zero.");
      return;
    }

    setAddingItem(true);

    try {
      const response = await api.post<AddOrderItemResponse>("/order/add", {
        order_id,
        product_id: selectedProduct.id,
        amount: parsedAmount,
      });

      const created = response.data;
      setItems((prev) => [
        ...prev,
        {
          id: created.id,
          product_id: created.product_id,
          name: created.product.name,
          amount: created.amount,
          price: created.product.price,
        },
      ]);
      setAmount("1");
    } catch (error) {
      Alert.alert(
        "Erro",
        getApiErrorMessage(error, "Não foi possível adicionar o item.")
      );
    } finally {
      setAddingItem(false);
    }
  }

  async function handleRemoveItem(itemId: string) {
    setRemovingItemId(itemId);

    try {
      await api.delete<RemoveOrderItemResponse>("/order/remove", {
        params: { item_id: itemId },
      });

      setItems((prev) => prev.filter((item) => item.id !== itemId));
    } catch (error) {
      Alert.alert(
        "Erro",
        getApiErrorMessage(error, "Não foi possível remover o item.")
      );
    } finally {
      setRemovingItemId(null);
    }
  }

  function confirmCloseOrder() {
    Alert.alert(
      "Cancelar pedido",
      `Deseja cancelar o pedido da mesa ${table ?? ""}? O registro será mantido como cancelado para auditoria e a mesa será liberada.`,
      [
        { text: "Voltar", style: "cancel" },
        {
          text: "Cancelar pedido",
          style: "destructive",
          onPress: handleCloseOrder,
        },
      ]
    );
  }

  async function handleCloseOrder() {
    if (!order_id) return;

    setClosingOrder(true);

    try {
      await api.put<CancelOrderResponse>("/order/cancel", {
        order_id,
      });

      router.replace("/(authenticated)/dashboard");
    } catch (error) {
      Alert.alert(
        "Erro",
        getApiErrorMessage(error, "Não foi possível cancelar o pedido.")
      );
    } finally {
      setClosingOrder(false);
    }
  }

  async function handleSendOrder() {
    if (!order_id) return;

    setSendingOrder(true);

    try {
      await api.put<SendOrderResponse>("/order/send", {
        order_id,
        ...(customerName.trim() ? { name: customerName.trim() } : {}),
      });

      setFinishModalVisible(false);
      Alert.alert(
        "Pedido enviado",
        `Pedido da mesa ${table ?? ""} enviado para a cozinha!`
      );
      router.replace("/(authenticated)/dashboard");
    } catch (error) {
      Alert.alert(
        "Erro",
        getApiErrorMessage(error, "Não foi possível enviar o pedido.")
      );
    } finally {
      setSendingOrder(false);
    }
  }

  const orderTotal = items.reduce(
    (sum, item) => sum + item.price * item.amount,
    0
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.tableTitle}>Mesa {table}</Text>
          <Text style={styles.tableSubtitle}>Adicione os itens do pedido</Text>
        </View>

        <TouchableOpacity
          style={styles.closeOrderButton}
          onPress={confirmCloseOrder}
          disabled={closingOrder}
          activeOpacity={0.7}
        >
          {closingOrder ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <Text style={styles.closeOrderText}>Cancelar</Text>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.form}>
        <View style={styles.field}>
          <Text style={styles.label}>Categoria</Text>
          <TouchableOpacity
            style={styles.selector}
            activeOpacity={0.7}
            disabled={loadingCategories || categories.length === 0}
            onPress={() => setCategoryModalVisible(true)}
          >
            {loadingCategories ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <>
                <Text
                  style={[
                    styles.selectorText,
                    !selectedCategory && styles.selectorPlaceholder,
                  ]}
                  numberOfLines={1}
                >
                  {selectedCategory?.name ?? "Nenhuma categoria cadastrada"}
                </Text>
                <Text style={styles.selectorArrow}>▾</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Produto</Text>
          <TouchableOpacity
            style={styles.selector}
            activeOpacity={0.7}
            disabled={loadingProducts || products.length === 0}
            onPress={() => setProductModalVisible(true)}
          >
            {loadingProducts ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <>
                <View style={styles.productSelectorInfo}>
                  <Text
                    style={[
                      styles.selectorText,
                      !selectedProduct && styles.selectorPlaceholder,
                    ]}
                    numberOfLines={1}
                  >
                    {selectedProduct?.name ?? "Nenhum produto nesta categoria"}
                  </Text>
                  {selectedProduct ? (
                    <Text style={styles.productPrice}>
                      {formatPrice(selectedProduct.price)}
                    </Text>
                  ) : null}
                </View>
                <Text style={styles.selectorArrow}>▾</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.amountRow}>
          <Text style={styles.amountLabel}>Quantidade</Text>
          <View style={styles.stepper}>
            <TouchableOpacity
              style={styles.stepperButton}
              activeOpacity={0.7}
              onPress={() => handleChangeAmount(-1)}
            >
              <Text style={styles.stepperButtonText}>−</Text>
            </TouchableOpacity>

            <TextInput
              style={styles.amountInput}
              keyboardType="numeric"
              value={amount}
              onChangeText={(text) => setAmount(text.replace(/[^0-9]/g, ""))}
              textAlign="center"
            />

            <TouchableOpacity
              style={styles.stepperButton}
              activeOpacity={0.7}
              onPress={() => handleChangeAmount(1)}
            >
              <Text style={styles.stepperButtonText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[
              styles.addButton,
              (!selectedProduct || addingItem) && styles.buttonDisabled,
            ]}
            activeOpacity={0.7}
            disabled={!selectedProduct || addingItem}
            onPress={handleAddItem}
          >
            {addingItem ? (
              <ActivityIndicator color={colors.primary} />
            ) : (
              <Text style={styles.addButtonText}>+ Adicionar</Text>
            )}
          </TouchableOpacity>

          <View style={styles.advanceButtonWrapper}>
            <Button
              title="Avançar"
              variant="primary"
              disabled={items.length === 0}
              onPress={() => setFinishModalVisible(true)}
            />
          </View>
        </View>
      </View>

      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>Itens do pedido ({items.length})</Text>
        <Text style={styles.listTotal}>{formatPrice(orderTotal)}</Text>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyList}>
            <Text style={styles.emptyListText}>
              Nenhum item adicionado ainda. Selecione um produto acima para
              começar.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const isRemoving = removingItemId === item.id;
          return (
            <View style={styles.itemCard}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>
                  {item.amount}x {item.name}
                </Text>
                <Text style={styles.itemPrice}>
                  {formatPrice(item.price)} cada ·{" "}
                  <Text style={styles.itemSubtotal}>
                    {formatPrice(item.price * item.amount)}
                  </Text>
                </Text>
              </View>

              <TouchableOpacity
                style={styles.removeButton}
                activeOpacity={0.7}
                disabled={isRemoving}
                onPress={() => handleRemoveItem(item.id)}
              >
                {isRemoving ? (
                  <ActivityIndicator size="small" color={colors.brand} />
                ) : (
                  <Text style={styles.removeButtonText}>Remover</Text>
                )}
              </TouchableOpacity>
            </View>
          );
        }}
      />

      <SelectModal
        visible={categoryModalVisible}
        title="Selecione uma categoria"
        options={categories}
        selectedId={selectedCategory?.id}
        getKey={(item) => item.id}
        getLabel={(item) => item.name}
        emptyMessage="Nenhuma categoria encontrada."
        onSelect={setSelectedCategory}
        onClose={() => setCategoryModalVisible(false)}
      />

      <SelectModal
        visible={productModalVisible}
        title="Selecione um produto"
        options={products}
        selectedId={selectedProduct?.id}
        getKey={(item) => item.id}
        getLabel={(item) => item.name}
        getSublabel={(item) => formatPrice(item.price)}
        emptyMessage="Nenhum produto encontrado nesta categoria."
        onSelect={setSelectedProduct}
        onClose={() => setProductModalVisible(false)}
      />

      <Modal
        visible={finishModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setFinishModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setFinishModalVisible(false)}
        >
          <Pressable style={styles.finishModalCard} onPress={() => {}}>
            <Text style={styles.finishTitle}>Finalizar pedido</Text>
            <Text style={styles.finishSubtitle}>
              Mesa {table} · {items.length}{" "}
              {items.length === 1 ? "item" : "itens"} ·{" "}
              {formatPrice(orderTotal)}
            </Text>

            <Input
              label="Nome do cliente (opcional):"
              placeholder="Ex.: João"
              placeholderTextColor={colors.gray}
              value={customerName}
              onChangeText={setCustomerName}
            />

            <View style={styles.finishActions}>
              <Button
                title="Enviar pedido"
                variant="primary"
                loading={sendingOrder}
                disabled={sendingOrder}
                onPress={handleSendOrder}
              />
              <Button
                title="Voltar"
                variant="secundary"
                disabled={sendingOrder}
                onPress={() => setFinishModalVisible(false)}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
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
  headerLeft: {
    flex: 1,
  },
  tableTitle: {
    color: colors.primary,
    fontSize: fontSize.xxl,
    fontWeight: "bold",
  },
  tableSubtitle: {
    color: colors.gray,
    fontSize: fontSize.md,
    marginTop: 2,
  },
  closeOrderButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    backgroundColor: colors.brand,
    minWidth: 92,
    alignItems: "center",
  },
  closeOrderText: {
    color: colors.primary,
    fontWeight: "bold",
    fontSize: fontSize.md,
  },
  form: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.md,
  },
  field: {
    gap: spacing.xs,
  },
  label: {
    color: colors.primary,
    fontSize: fontSize.md,
    fontWeight: "600",
  },
  selector: {
    height: 52,
    backgroundColor: colors.backgroundInput,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.borderColor,
    paddingHorizontal: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  productSelectorInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingRight: spacing.sm,
    gap: spacing.sm,
  },
  selectorText: {
    color: colors.primary,
    fontSize: fontSize.lg,
    flexShrink: 1,
  },
  selectorPlaceholder: {
    color: colors.gray,
  },
  productPrice: {
    color: colors.green,
    fontSize: fontSize.md,
    fontWeight: "bold",
  },
  selectorArrow: {
    color: colors.gray,
    fontSize: fontSize.lg,
  },
  amountRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  amountLabel: {
    color: colors.primary,
    fontSize: fontSize.lg,
    fontWeight: "bold",
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  stepperButton: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    backgroundColor: colors.backgroundInput,
    borderWidth: 1,
    borderColor: colors.borderColor,
    alignItems: "center",
    justifyContent: "center",
  },
  stepperButtonText: {
    color: colors.primary,
    fontSize: fontSize.xl,
    fontWeight: "bold",
  },
  amountInput: {
    width: 64,
    height: 44,
    backgroundColor: colors.backgroundInput,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.borderColor,
    color: colors.primary,
    fontSize: fontSize.lg,
    fontWeight: "bold",
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  addButton: {
    height: 50,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
    backgroundColor: "#3FD1FF",
    alignItems: "center",
    justifyContent: "center",
  },
  addButtonText: {
    color: colors.background,
    fontSize: fontSize.lg,
    fontWeight: "bold",
  },
  advanceButtonWrapper: {
    flex: 1,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  listHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  listTitle: {
    color: colors.primary,
    fontSize: fontSize.lg,
    fontWeight: "bold",
  },
  listTotal: {
    color: colors.green,
    fontSize: fontSize.lg,
    fontWeight: "bold",
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.sm,
  },
  emptyList: {
    backgroundColor: colors.backgroundInput,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.borderColor,
    padding: spacing.lg,
    alignItems: "center",
  },
  emptyListText: {
    color: colors.gray,
    fontSize: fontSize.md,
    textAlign: "center",
  },
  itemCard: {
    backgroundColor: colors.backgroundInput,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.borderColor,
    padding: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    color: colors.primary,
    fontSize: fontSize.lg,
    fontWeight: "600",
  },
  itemPrice: {
    color: colors.gray,
    fontSize: fontSize.sm,
    marginTop: 4,
  },
  itemSubtotal: {
    color: colors.green,
    fontWeight: "bold",
  },
  removeButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.brand,
    minWidth: 74,
    alignItems: "center",
  },
  removeButtonText: {
    color: colors.brand,
    fontSize: fontSize.sm,
    fontWeight: "bold",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
  },
  finishModalCard: {
    backgroundColor: colors.background,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.borderColor,
    padding: spacing.lg,
    gap: spacing.md,
  },
  finishTitle: {
    color: colors.primary,
    fontSize: fontSize.xl,
    fontWeight: "bold",
    textAlign: "center",
  },
  finishSubtitle: {
    color: colors.gray,
    fontSize: fontSize.md,
    textAlign: "center",
  },
  finishActions: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
});
