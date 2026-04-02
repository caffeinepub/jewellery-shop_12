import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface ProductOrder {
    customerName: string;
    status: OrderStatus;
    deliveryAddress: string;
    customerPhone: string;
    size: string;
    productId: bigint;
    productName: string;
    orderedBy: Principal;
    customizationNotes: string;
    timestamp: bigint;
    quantity: bigint;
    category: Category;
    customerEmail: string;
}
export interface Product {
    featured: boolean;
    inStock: boolean;
    name: string;
    pricePaisa: bigint;
    description: string;
    imageUrl: string;
    category: Category;
    weightGrams: bigint;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export type Time = bigint;
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface ShopSettings {
    tagline: string;
    name: string;
    email: string;
    address: string;
    phone: string;
}
export interface MetalPrice {
    silverPrice: number;
    goldPrice: number;
    timestamp: Time;
}
export interface UserProfile {
    name: string;
    email: string;
    phone: string;
}
export interface http_header {
    value: string;
    name: string;
}
export enum Category {
    pendants = "pendants",
    bangles = "bangles",
    necklaces = "necklaces",
    earrings = "earrings",
    rings = "rings",
    bracelets = "bracelets"
}
export enum OrderStatus {
    cancelled = "cancelled",
    pending = "pending",
    completed = "completed",
    processing = "processing"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addProduct(product: Product): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getAllOrders(): Promise<Array<ProductOrder>>;
    getAllOrdersAdmin(): Promise<Array<ProductOrder>>;
    getAllProducts(): Promise<Array<Product>>;
    getAllProductsWithIds(): Promise<Array<[bigint, Product]>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCategories(): Promise<Array<Category>>;
    getFeaturedProducts(): Promise<Array<Product>>;
    getMetalPrices(): Promise<MetalPrice>;
    getOrder(id: bigint): Promise<ProductOrder | null>;
    getOrdersByCustomer(customerEmail: string): Promise<Array<ProductOrder>>;
    getProduct(id: bigint): Promise<Product | null>;
    getProductsByCategory(category: Category): Promise<Array<Product>>;
    getShopSettings(): Promise<ShopSettings | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    removeProduct(id: bigint): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    submitOrder(order: ProductOrder): Promise<bigint>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateOrderStatus(id: bigint, status: OrderStatus): Promise<void>;
    updateProduct(id: bigint, product: Product): Promise<void>;
    updateShopSettings(settings: ShopSettings): Promise<void>;
}
