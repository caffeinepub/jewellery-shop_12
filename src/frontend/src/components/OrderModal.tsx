import type { Product } from "@/backend.d";
import { OrderStatus } from "@/backend.d";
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
import { Textarea } from "@/components/ui/textarea";
import { useSubmitOrder } from "@/hooks/useQueries";
import { Principal } from "@icp-sdk/core/principal";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface OrderModalProps {
  product: Product | null;
  open: boolean;
  onClose: () => void;
}

interface FormState {
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deliveryAddress: string;
  size: string;
  customizationNotes: string;
  quantity: string;
}

const emptyForm: FormState = {
  customerName: "",
  customerPhone: "",
  customerEmail: "",
  deliveryAddress: "",
  size: "",
  customizationNotes: "",
  quantity: "1",
};

export default function OrderModal({
  product,
  open,
  onClose,
}: OrderModalProps) {
  const [form, setForm] = useState<FormState>(emptyForm);
  const [orderId, setOrderId] = useState<bigint | null>(null);
  const submitOrder = useSubmitOrder();

  const set =
    (key: keyof FormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleClose = () => {
    setForm(emptyForm);
    setOrderId(null);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;

    try {
      const id = await submitOrder.mutateAsync({
        productId: BigInt(0), // placeholder — product ID tracked by index in backend
        productName: product.name,
        category: product.category,
        customerName: form.customerName,
        customerPhone: form.customerPhone,
        customerEmail: form.customerEmail,
        deliveryAddress: form.deliveryAddress,
        size: form.size,
        customizationNotes: form.customizationNotes,
        quantity: BigInt(Number.parseInt(form.quantity) || 1),
        status: OrderStatus.pending,
        orderedBy: Principal.anonymous(),
        timestamp: BigInt(Date.now()) * BigInt(1_000_000),
      });
      setOrderId(id);
    } catch {
      toast.error("Failed to place order. Please try again.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent
        className="max-w-lg max-h-[90vh] overflow-y-auto"
        data-ocid="order.dialog"
      >
        {orderId !== null ? (
          <div className="text-center py-8" data-ocid="order.success_state">
            <CheckCircle2 className="w-16 h-16 text-accent mx-auto mb-4" />
            <DialogHeader>
              <DialogTitle className="font-display text-2xl text-primary">
                Order Placed!
              </DialogTitle>
              <DialogDescription>
                Your order has been received. Order ID:{" "}
                <strong className="text-accent">#{orderId.toString()}</strong>
              </DialogDescription>
            </DialogHeader>
            <p className="text-muted-foreground text-sm mt-4">
              We will contact you at <strong>{form.customerPhone}</strong> to
              confirm your order.
            </p>
            <Button
              className="mt-6 bg-primary text-primary-foreground"
              onClick={handleClose}
              data-ocid="order.close_button"
            >
              Continue Shopping
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="font-display text-xl text-primary">
                Place Your Order
              </DialogTitle>
              <DialogDescription>
                {product ? (
                  <span>
                    Ordering:{" "}
                    <strong className="text-accent">{product.name}</strong>
                  </span>
                ) : (
                  "Fill in your details to place an order"
                )}
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4 mt-2">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="o-size">Size</Label>
                  <Input
                    id="o-size"
                    placeholder="e.g. 16, M, 2.5"
                    value={form.size}
                    onChange={set("size")}
                    data-ocid="order.input"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="o-qty">Quantity *</Label>
                  <Input
                    id="o-qty"
                    type="number"
                    min="1"
                    required
                    value={form.quantity}
                    onChange={set("quantity")}
                    data-ocid="order.input"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="o-notes">Customization Notes</Label>
                <Textarea
                  id="o-notes"
                  placeholder="Any special requests, engravings, stone preferences…"
                  rows={2}
                  value={form.customizationNotes}
                  onChange={set("customizationNotes")}
                  data-ocid="order.textarea"
                />
              </div>

              <div className="h-px bg-border" />
              <p className="text-sm font-medium text-foreground">
                Your Details
              </p>

              <div className="space-y-1">
                <Label htmlFor="o-name">Full Name *</Label>
                <Input
                  id="o-name"
                  required
                  placeholder="Your name"
                  value={form.customerName}
                  onChange={set("customerName")}
                  data-ocid="order.input"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="o-phone">Phone *</Label>
                  <Input
                    id="o-phone"
                    required
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={form.customerPhone}
                    onChange={set("customerPhone")}
                    data-ocid="order.input"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="o-email">Email</Label>
                  <Input
                    id="o-email"
                    type="email"
                    placeholder="email@example.com"
                    value={form.customerEmail}
                    onChange={set("customerEmail")}
                    data-ocid="order.input"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="o-addr">Delivery Address *</Label>
                <Textarea
                  id="o-addr"
                  required
                  placeholder="Full delivery address with PIN code"
                  rows={2}
                  value={form.deliveryAddress}
                  onChange={set("deliveryAddress")}
                  data-ocid="order.textarea"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={handleClose}
                  data-ocid="order.cancel_button"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-primary text-primary-foreground"
                  disabled={submitOrder.isPending}
                  data-ocid="order.submit_button"
                >
                  {submitOrder.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      Placing Order…
                    </>
                  ) : (
                    "Place Order"
                  )}
                </Button>
              </div>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
