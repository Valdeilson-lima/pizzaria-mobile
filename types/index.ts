// ============================================================================
// Respostas genéricas e erros da API
// ============================================================================

export interface MessageResponse {
  message: string;
}

export interface ValidationErrorItem {
  message: string;
}

export interface ApiErrorResponse {
  error?: string;
  message?: string;
  status?: string;
  errors?: ValidationErrorItem[];
}

// ============================================================================
// Usuários e Autenticação
// ============================================================================

export type UserRole = "ADMIN" | "STAFF";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface UserDetail extends User {
  updatedAt: string;
}

export interface AuthUser extends User {
  token: string;
}

/** POST /api/users */
export interface CreateUserResponse {
  message: {
    user: UserDetail;
    message: string;
  };
}

/** POST /api/session */
export interface LoginResponse {
  message: string;
  user: AuthUser;
}

/** GET /api/me */
export type DetailUserResponse = UserDetail;

// ============================================================================
// Categorias
// ============================================================================

export interface CategorySummary {
  id: string;
  name: string;
}

export interface Category extends CategorySummary {
  createdAt: string;
}

/** POST /api/category */
export interface CreateCategoryResponse {
  message: string;
  category: Category;
}

/** GET /api/category */
export type ListCategoriesResponse = Category[];

// ============================================================================
// Produtos
// ============================================================================

export interface CreatedProduct {
  id: string;
  name: string;
  price: number;
  description: string;
  banner: string;
  category_id: string;
}

export interface Product extends CreatedProduct {
  disabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductWithCategory extends Product {
  category: CategorySummary;
}

/** POST /api/product */
export type CreateProductResponse = CreatedProduct;

/** GET /api/products */
export type ListProductsResponse = ProductWithCategory[];

/** GET /api/category/product */
export type ListProductsByCategoryResponse = Product[];

/** DELETE /api/product */
export type DeleteProductResponse = MessageResponse;

// ============================================================================
// Pedidos e Itens do Pedido
// ============================================================================

export type OrderStatus = "OPEN" | "FINISHED" | "CANCELED";

export interface Order {
  id: string;
  table: number;
  name: string | null;
  status: OrderStatus;
  draft: boolean;
  canceledAt: string | null;
  createdAt: string;
}

export interface OrderItem {
  id: string;
  amount: number;
  order_id: string;
  product_id: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderListProduct {
  id: string;
  name: string;
  price: number;
  description: string;
  banner: string;
  disabled: boolean;
  category: CategorySummary;
}

export interface OrderListItem {
  id: string;
  amount: number;
  product: OrderListProduct;
}

export interface OrderWithItems extends Order {
  orderItems: OrderListItem[];
}

export interface OrderDetailProduct {
  id: string;
  name: string;
  price: number;
  description: string;
  banner: string;
}

export interface OrderDetailItem {
  id: string;
  amount: number;
  createdAt: string;
  updatedAt: string;
  product: OrderDetailProduct;
}

/** POST /api/order */
export interface CreateOrderResponse extends Order {
  updatedAt: string;
}

/** GET /api/orders */
export type ListOrdersResponse = OrderWithItems[];

/** POST /api/order/add */
export interface AddOrderItemResponse {
  id: string;
  order_id: string;
  product_id: string;
  amount: number;
  createdAt: string;
  product: {
    name: string;
    price: number;
  };
}

/** DELETE /api/order/remove */
export type RemoveOrderItemResponse = OrderItem;

/** GET /api/order/detail */
export interface DetailOrderResponse extends Order {
  updatedAt: string;
  orderItems: OrderDetailItem[];
}

/** PUT /api/order/send */
export type SendOrderResponse = Order;

/** PUT /api/order/finish */
export type FinishOrderResponse = Order;

/** PUT /api/order/cancel */
export interface CancelOrderResponse extends Order {
  updatedAt: string;
}

/** DELETE /api/order */
export interface DeleteOrderResponse extends MessageResponse {
  order: CancelOrderResponse;
}
