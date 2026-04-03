import {
  Category,
  OrderStatus,
  type Product,
  type ShopSettings,
} from "@/backend.d";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { loadConfig } from "@/config";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import {
  useAddProduct,
  useAllOrdersAdmin,
  useAllProductsWithIds,
  useIsAdmin,
  useRemoveProduct,
  useShopSettings,
  useUpdateOrderStatus,
  useUpdateProduct,
  useUpdateShopSettings,
} from "@/hooks/useQueries";
import { StorageClient } from "@/utils/StorageClient";
import {
  Copy,
  Crown,
  ImageIcon,
  Loader2,
  LogIn,
  Pencil,
  PlusCircle,
  RefreshCw,
  ShieldX,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";

const categoryOptions = Object.values(Category);
const orderStatusOptions = Object.values(OrderStatus);

type ProductFormState = {
  name: string;
  description: string;
  category: Category;
  priceRupees: string;
  weightGrams: string;
  imageUrl: string;
  inStock: boolean;
  featured: boolean;
};

const emptyProductForm: ProductFormState = {
  name: "",
  description: "",
  category: Category.rings,
  priceRupees: "",
  weightGrams: "",
  imageUrl: "",
  inStock: true,
  featured: false,
};

function productToForm(p: Product): ProductFormState {
  return {
    name: p.name,
    description: p.description,
    category: p.category,
    priceRupees: (Number(p.pricePaisa) / 100).toString(),
    weightGrams: p.weightGrams.toString(),
    imageUrl: p.imageUrl,
    inStock: p.inStock,
    featured: p.featured,
  };
}

function formToProduct(f: ProductFormState): Product {
  return {
    name: f.name,
    description: f.description,
    category: f.category,
    pricePaisa: BigInt(
      Math.round(Number.parseFloat(f.priceRupees || "0") * 100),
    ),
    weightGrams: BigInt(Number.parseInt(f.weightGrams || "0")),
    imageUrl: f.imageUrl,
    inStock: f.inStock,
    featured: f.featured,
  };
}

function formatINR(pricePaisa: bigint) {
  const rupees = Number(pricePaisa) / 100;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(rupees);
}

function formatDate(timestamp: bigint) {
  const ms = Number(timestamp) / 1_000_000;
  return new Date(ms).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

const statusColors: Record<OrderStatus, string> = {
  [OrderStatus.pending]: "bg-yellow-100 text-yellow-800",
  [OrderStatus.processing]: "bg-blue-100 text-blue-800",
  [OrderStatus.completed]: "bg-green-100 text-green-800",
  [OrderStatus.cancelled]: "bg-red-100 text-red-800",
};

export default function AdminPage() {
  const { login, loginStatus, identity } = useInternetIdentity();
  const isLoggingIn = loginStatus === "logging-in";

  const { data: isAdmin, isLoading: checkingAdmin } = useIsAdmin();
  const { data: productsWithIds = [], isLoading: loadingProducts } =
    useAllProductsWithIds();
  const { data: orders = [], isLoading: loadingOrders } = useAllOrdersAdmin();
  const { data: settings } = useShopSettings();

  const addProduct = useAddProduct();
  const updateProduct = useUpdateProduct();
  const removeProduct = useRemoveProduct();
  const updateOrderStatus = useUpdateOrderStatus();
  const updateShopSettings = useUpdateShopSettings();

  // Image upload
  const [imageUploading, setImageUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Product modal
  const [productModal, setProductModal] = useState(false);
  const [editingId, setEditingId] = useState<bigint | null>(null);
  const [productForm, setProductForm] =
    useState<ProductFormState>(emptyProductForm);

  // Delete confirm
  const [deleteId, setDeleteId] = useState<bigint | null>(null);

  // Settings form
  const [settingsForm, setSettingsForm] = useState<ShopSettings | null>(null);

  const setField =
    (key: keyof ProductFormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setProductForm((p) => ({ ...p, [key]: e.target.value }));

  const openAddProduct = () => {
    setEditingId(null);
    setProductForm(emptyProductForm);
    setProductModal(true);
  };

  const openEditProduct = (product: Product, id: bigint) => {
    setEditingId(id);
    setProductForm(productToForm(product));
    setProductModal(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const p = formToProduct(productForm);
    try {
      if (editingId !== null) {
        await updateProduct.mutateAsync({ id: editingId, product: p });
        toast.success("Product updated successfully");
      } else {
        await addProduct.mutateAsync(p);
        toast.success("Product added successfully");
      }
      setProductModal(false);
    } catch {
      toast.error("Failed to save product");
    }
  };

  const handleDeleteProduct = async () => {
    if (deleteId === null) return;
    try {
      await removeProduct.mutateAsync(deleteId);
      toast.success("Product removed");
      setDeleteId(null);
    } catch {
      toast.error("Failed to remove product");
    }
  };

  const handleImageUpload = async (file: File) => {
    setImageUploading(true);
    try {
      const config = await loadConfig();
      const { HttpAgent } = await import("@icp-sdk/core/agent");
      const storageAgent = new HttpAgent({ host: config.backend_host });
      if (config.backend_host?.includes("localhost")) {
        await storageAgent.fetchRootKey().catch(() => {});
      }
      const storageClient = new StorageClient(
        config.bucket_name,
        config.storage_gateway_url,
        config.backend_canister_id,
        config.project_id,
        storageAgent,
      );
      const bytes = new Uint8Array(await file.arrayBuffer());
      const { hash } = await storageClient.putFile(bytes);
      const url = await storageClient.getDirectURL(hash);
      setProductForm((p) => ({ ...p, imageUrl: url }));
      toast.success("Image uploaded successfully");
    } catch {
      toast.error("Failed to upload image");
    } finally {
      setImageUploading(false);
    }
  };

  const handleStatusChange = async (orderId: bigint, status: OrderStatus) => {
    try {
      await updateOrderStatus.mutateAsync({ id: orderId, status });
      toast.success("Order status updated");
    } catch {
      toast.error("Failed to update status");
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsForm) return;
    try {
      await updateShopSettings.mutateAsync(settingsForm);
      toast.success("Shop settings saved");
    } catch {
      toast.error("Failed to save settings");
    }
  };

  const currentSettings = settingsForm ??
    settings ?? {
      name: "Shree Lakshmi Jewellers",
      tagline: "Adorning Lives with Pure Gold Since 1985",
      address: "123, Jewellery Market, Mumbai - 400002",
      phone: "+91 98765 43210",
      email: "info@shreelakshmijewellers.com",
    };

  // Get principal ID text for display
  const principalText = identity?.getPrincipal().toText() ?? "";

  const copyPrincipal = () => {
    navigator.clipboard.writeText(principalText);
    toast.success("Principal ID copied!");
  };

  // Not logged in
  if (!identity) {
    return (
      <div
        className="min-h-screen bg-background flex items-center justify-center"
        data-ocid="admin.section"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center p-10 bg-card rounded-xl card-gold-border max-w-sm w-full mx-4"
        >
          <Crown className="w-12 h-12 text-accent mx-auto mb-4" />
          <h1 className="font-display text-2xl font-bold text-primary mb-2">
            Admin Panel
          </h1>
          <p className="text-muted-foreground mb-6 text-sm">
            Please login with Internet Identity to access the admin panel.
          </p>
          <Button
            className="w-full bg-primary text-primary-foreground"
            onClick={() => login()}
            disabled={isLoggingIn}
            data-ocid="admin.primary_button"
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Logging in…
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4 mr-2" />
                Login with Internet Identity
              </>
            )}
          </Button>
        </motion.div>
      </div>
    );
  }

  // Checking admin
  if (checkingAdmin) {
    return (
      <div
        className="min-h-screen bg-background flex items-center justify-center"
        data-ocid="admin.loading_state"
      >
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    );
  }

  // Not admin
  if (!isAdmin) {
    return (
      <div
        className="min-h-screen bg-background flex items-center justify-center"
        data-ocid="admin.error_state"
      >
        <div className="text-center p-10 max-w-md">
          <ShieldX className="w-12 h-12 text-destructive mx-auto mb-4" />
          <h2 className="font-display text-2xl font-bold text-foreground mb-2">
            Access Denied
          </h2>
          <p className="text-muted-foreground mb-6">
            You do not have admin privileges.
          </p>

          {/* Show current principal ID so user can share it */}
          <div className="bg-secondary rounded-lg p-4 text-left">
            <p className="text-xs text-muted-foreground mb-2 font-medium">
              Aapki current Principal ID (yeh copy karke developer ko bhejein):
            </p>
            <div className="flex items-center gap-2">
              <code className="text-xs bg-background rounded px-2 py-1.5 flex-1 break-all border border-border">
                {principalText}
              </code>
              <Button
                size="sm"
                variant="outline"
                className="shrink-0"
                onClick={copyPrincipal}
              >
                <Copy className="w-3 h-3" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Admin Header */}
      <header className="bg-maroon px-4 py-4 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          <Crown className="w-6 h-6 text-accent" />
          <div>
            <span className="font-display text-accent font-bold text-lg block leading-none">
              Admin Panel
            </span>
            <span className="text-primary-foreground/60 text-xs">
              Shree Lakshmi Jewellers
            </span>
          </div>
        </div>
        <a
          href="/"
          className="text-accent/70 hover:text-accent text-sm transition-colors"
        >
          ← Back to Shop
        </a>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="products" data-ocid="admin.tab">
          <TabsList className="mb-6">
            <TabsTrigger value="products" data-ocid="admin.tab">
              Products
            </TabsTrigger>
            <TabsTrigger value="orders" data-ocid="admin.tab">
              Orders
            </TabsTrigger>
            <TabsTrigger value="settings" data-ocid="admin.tab">
              Shop Settings
            </TabsTrigger>
          </TabsList>

          {/* Products Tab */}
          <TabsContent value="products">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-xl font-semibold text-primary">
                All Products
              </h2>
              <Button
                className="bg-accent text-accent-foreground gap-2"
                onClick={openAddProduct}
                data-ocid="admin.primary_button"
              >
                <PlusCircle className="w-4 h-4" /> Add Product
              </Button>
            </div>

            {loadingProducts ? (
              <div
                className="flex items-center gap-2 text-muted-foreground"
                data-ocid="admin.loading_state"
              >
                <RefreshCw className="w-4 h-4 animate-spin" /> Loading products…
              </div>
            ) : productsWithIds.length === 0 ? (
              <div
                className="text-center py-16 text-muted-foreground"
                data-ocid="admin.empty_state"
              >
                No products yet. Add your first product!
              </div>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-border">
                <Table data-ocid="admin.table">
                  <TableHeader>
                    <TableRow className="bg-secondary">
                      <TableHead>#</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Weight</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {productsWithIds.map(([productId, product], i) => (
                      <TableRow
                        key={product.name + productId.toString()}
                        data-ocid={`admin.row.${i + 1}`}
                      >
                        <TableCell className="text-muted-foreground text-sm">
                          {i + 1}
                        </TableCell>
                        <TableCell className="font-medium">
                          {product.name}
                        </TableCell>
                        <TableCell className="capitalize">
                          {product.category}
                        </TableCell>
                        <TableCell>{formatINR(product.pricePaisa)}</TableCell>
                        <TableCell>{product.weightGrams.toString()}g</TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            {product.inStock ? (
                              <Badge className="bg-green-100 text-green-800 text-xs">
                                In Stock
                              </Badge>
                            ) : (
                              <Badge className="bg-red-100 text-red-800 text-xs">
                                Out of Stock
                              </Badge>
                            )}
                            {product.featured && (
                              <Badge className="bg-accent/20 text-accent-foreground text-xs">
                                Featured
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 w-7 p-0"
                              onClick={() =>
                                openEditProduct(product, productId)
                              }
                              data-ocid={`admin.edit_button.${i + 1}`}
                            >
                              <Pencil className="w-3 h-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 w-7 p-0 text-destructive hover:text-destructive"
                              onClick={() => setDeleteId(productId)}
                              data-ocid={`admin.delete_button.${i + 1}`}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-xl font-semibold text-primary">
                All Orders
              </h2>
            </div>

            {loadingOrders ? (
              <div
                className="flex items-center gap-2 text-muted-foreground"
                data-ocid="orders.loading_state"
              >
                <RefreshCw className="w-4 h-4 animate-spin" /> Loading orders…
              </div>
            ) : orders.length === 0 ? (
              <div
                className="text-center py-16 text-muted-foreground"
                data-ocid="orders.empty_state"
              >
                No orders yet.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-border">
                <Table data-ocid="orders.table">
                  <TableHeader>
                    <TableRow className="bg-secondary">
                      <TableHead>#</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead>Qty</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Update Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.map((order, i) => (
                      <TableRow
                        key={order.customerName + order.timestamp.toString()}
                        data-ocid={`orders.row.${i + 1}`}
                      >
                        <TableCell className="text-muted-foreground text-sm">
                          {i + 1}
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div className="font-medium">
                              {order.customerName}
                            </div>
                            <div className="text-muted-foreground">
                              {order.customerPhone}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>{order.productName}</div>
                            <div className="text-muted-foreground capitalize text-xs">
                              {order.category}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{order.quantity.toString()}</TableCell>
                        <TableCell className="text-sm">
                          {formatDate(order.timestamp)}
                        </TableCell>
                        <TableCell>
                          <span
                            className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusColors[order.status]}`}
                          >
                            {order.status}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Select
                            value={order.status}
                            onValueChange={(v) =>
                              handleStatusChange(BigInt(i), v as OrderStatus)
                            }
                          >
                            <SelectTrigger
                              className="h-7 text-xs w-28"
                              data-ocid={`orders.select.${i + 1}`}
                            >
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {orderStatusOptions.map((s) => (
                                <SelectItem
                                  key={s}
                                  value={s}
                                  className="text-xs capitalize"
                                >
                                  {s}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <h2 className="font-display text-xl font-semibold text-primary mb-6">
              Shop Settings
            </h2>
            <form
              onSubmit={handleSaveSettings}
              className="max-w-lg space-y-4"
              data-ocid="settings.section"
            >
              <div className="space-y-1">
                <Label htmlFor="s-name">Shop Name</Label>
                <Input
                  id="s-name"
                  required
                  value={currentSettings.name}
                  onChange={(e) =>
                    setSettingsForm({
                      ...currentSettings,
                      name: e.target.value,
                    })
                  }
                  data-ocid="settings.input"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="s-tagline">Tagline</Label>
                <Input
                  id="s-tagline"
                  value={currentSettings.tagline}
                  onChange={(e) =>
                    setSettingsForm({
                      ...currentSettings,
                      tagline: e.target.value,
                    })
                  }
                  data-ocid="settings.input"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="s-addr">Address</Label>
                <Textarea
                  id="s-addr"
                  value={currentSettings.address}
                  onChange={(e) =>
                    setSettingsForm({
                      ...currentSettings,
                      address: e.target.value,
                    })
                  }
                  rows={2}
                  data-ocid="settings.textarea"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="s-phone">Phone</Label>
                  <Input
                    id="s-phone"
                    value={currentSettings.phone}
                    onChange={(e) =>
                      setSettingsForm({
                        ...currentSettings,
                        phone: e.target.value,
                      })
                    }
                    data-ocid="settings.input"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="s-email">Email</Label>
                  <Input
                    id="s-email"
                    type="email"
                    value={currentSettings.email}
                    onChange={(e) =>
                      setSettingsForm({
                        ...currentSettings,
                        email: e.target.value,
                      })
                    }
                    data-ocid="settings.input"
                  />
                </div>
              </div>
              <Button
                type="submit"
                className="bg-primary text-primary-foreground"
                disabled={updateShopSettings.isPending}
                data-ocid="settings.submit_button"
              >
                {updateShopSettings.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Saving…
                  </>
                ) : (
                  "Save Settings"
                )}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </main>

      {/* Product Add/Edit Modal */}
      <Dialog open={productModal} onOpenChange={setProductModal}>
        <DialogContent
          className="max-w-lg max-h-[90vh] overflow-y-auto"
          data-ocid="product.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display text-primary">
              {editingId !== null ? "Edit Product" : "Add New Product"}
            </DialogTitle>
            <DialogDescription>
              {editingId !== null
                ? "Update the product details below."
                : "Fill in the details for the new product."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveProduct} className="space-y-4 mt-2">
            <div className="space-y-1">
              <Label htmlFor="p-name">Product Name *</Label>
              <Input
                id="p-name"
                required
                value={productForm.name}
                onChange={setField("name")}
                data-ocid="product.input"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="p-desc">Description</Label>
              <Textarea
                id="p-desc"
                rows={2}
                value={productForm.description}
                onChange={setField("description")}
                data-ocid="product.textarea"
              />
            </div>
            <div className="space-y-1">
              <Label>Category *</Label>
              <Select
                value={productForm.category}
                onValueChange={(v) =>
                  setProductForm((p) => ({ ...p, category: v as Category }))
                }
              >
                <SelectTrigger data-ocid="product.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categoryOptions.map((c) => (
                    <SelectItem key={c} value={c} className="capitalize">
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="p-price">Price (₹) *</Label>
                <Input
                  id="p-price"
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={productForm.priceRupees}
                  onChange={setField("priceRupees")}
                  data-ocid="product.input"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="p-weight">Weight (g) *</Label>
                <Input
                  id="p-weight"
                  required
                  type="number"
                  min="0"
                  value={productForm.weightGrams}
                  onChange={setField("weightGrams")}
                  data-ocid="product.input"
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Product Image</Label>
              {productForm.imageUrl && (
                <div className="relative w-20 h-20 mb-2">
                  <img
                    src={productForm.imageUrl}
                    alt="Product preview"
                    className="w-20 h-20 object-cover rounded-lg border border-border"
                  />
                  <button
                    type="button"
                    className="absolute -top-1.5 -right-1.5 bg-destructive text-destructive-foreground rounded-full w-5 h-5 flex items-center justify-center"
                    onClick={() =>
                      setProductForm((p) => ({ ...p, imageUrl: "" }))
                    }
                    data-ocid="product.delete_button"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
              <div className="flex gap-2">
                <Input
                  id="p-img"
                  placeholder="https://…"
                  value={productForm.imageUrl}
                  onChange={setField("imageUrl")}
                  data-ocid="product.input"
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  className="shrink-0 gap-1.5"
                  disabled={imageUploading}
                  onClick={() => fileInputRef.current?.click()}
                  data-ocid="product.upload_button"
                >
                  {imageUploading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      Upload
                    </>
                  )}
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleImageUpload(file);
                    e.target.value = "";
                  }}
                />
              </div>
              {!productForm.imageUrl && (
                <button
                  type="button"
                  className="w-full border-2 border-dashed border-border rounded-lg p-6 text-center cursor-pointer hover:border-primary/50 transition-colors"
                  onClick={() => fileInputRef.current?.click()}
                  data-ocid="product.dropzone"
                >
                  <ImageIcon className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground">
                    Click to select an image or paste a URL above
                  </p>
                </button>
              )}
            </div>
            <div className="flex gap-6">
              <div className="flex items-center gap-2">
                <Switch
                  id="p-stock"
                  checked={productForm.inStock}
                  onCheckedChange={(v) =>
                    setProductForm((p) => ({ ...p, inStock: v }))
                  }
                  data-ocid="product.switch"
                />
                <Label htmlFor="p-stock">In Stock</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="p-featured"
                  checked={productForm.featured}
                  onCheckedChange={(v) =>
                    setProductForm((p) => ({ ...p, featured: v }))
                  }
                  data-ocid="product.switch"
                />
                <Label htmlFor="p-featured">Featured</Label>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => setProductModal(false)}
                data-ocid="product.cancel_button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-primary text-primary-foreground"
                disabled={addProduct.isPending || updateProduct.isPending}
                data-ocid="product.submit_button"
              >
                {addProduct.isPending || updateProduct.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Saving…
                  </>
                ) : editingId !== null ? (
                  "Update Product"
                ) : (
                  "Add Product"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog
        open={deleteId !== null}
        onOpenChange={(o) => !o && setDeleteId(null)}
      >
        <AlertDialogContent data-ocid="delete.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Product?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The product will be permanently
              removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => setDeleteId(null)}
              data-ocid="delete.cancel_button"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteProduct}
              className="bg-destructive text-destructive-foreground"
              data-ocid="delete.confirm_button"
            >
              {removeProduct.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
