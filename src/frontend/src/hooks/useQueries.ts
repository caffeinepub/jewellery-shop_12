import type {
  Category,
  OrderStatus,
  Product,
  ProductOrder,
  ShopSettings,
} from "@/backend.d";
import { useActor } from "@/hooks/useActor";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useShopSettings() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["shopSettings"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getShopSettings();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMetalPrices() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["metalPrices"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getMetalPrices();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 60_000,
  });
}

export function useFeaturedProducts() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["featuredProducts"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getFeaturedProducts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useProductsByCategory(category: Category | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["products", category],
    queryFn: async () => {
      if (!actor || !category) return [];
      return actor.getProductsByCategory(category);
    },
    enabled: !!actor && !isFetching && !!category,
  });
}

export function useAllProducts() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["allProducts"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllProducts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllProductsWithIds() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["allProductsWithIds"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllProductsWithIds();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllOrdersAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["allOrdersAdmin"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllOrdersAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSubmitOrder() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async (order: ProductOrder) => {
      if (!actor) throw new Error("Not connected");
      return actor.submitOrder(order);
    },
  });
}

export function useAddProduct() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (product: Product) => {
      if (!actor) throw new Error("Not connected");
      return actor.addProduct(product);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allProducts"] });
      qc.invalidateQueries({ queryKey: ["allProductsWithIds"] });
    },
  });
}

export function useUpdateProduct() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, product }: { id: bigint; product: Product }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateProduct(id, product);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allProducts"] });
      qc.invalidateQueries({ queryKey: ["allProductsWithIds"] });
    },
  });
}

export function useRemoveProduct() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.removeProduct(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allProducts"] });
      qc.invalidateQueries({ queryKey: ["allProductsWithIds"] });
    },
  });
}

export function useUpdateOrderStatus() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: bigint; status: OrderStatus }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateOrderStatus(id, status);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["allOrdersAdmin"] }),
  });
}

export function useUpdateShopSettings() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (settings: ShopSettings) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateShopSettings(settings);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["shopSettings"] }),
  });
}
