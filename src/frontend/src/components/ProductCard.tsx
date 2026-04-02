import type { Product } from "@/backend.d";
import { Button } from "@/components/ui/button";
import { Scale, ShoppingBag } from "lucide-react";
import { motion } from "motion/react";

interface ProductCardProps {
  product: Product;
  index: number;
  onOrderNow: (product: Product) => void;
}

function formatPrice(pricePaisa: bigint) {
  const rupees = Number(pricePaisa) / 100;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(rupees);
}

export default function ProductCard({
  product,
  index,
  onOrderNow,
}: ProductCardProps) {
  const imgSrc =
    product.imageUrl ||
    `https://placehold.co/400x400/8B0000/FFD700?text=${encodeURIComponent(product.name)}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      className="bg-card rounded-lg overflow-hidden card-gold-border group flex flex-col"
      data-ocid={`product.item.${index + 1}`}
    >
      <div className="relative overflow-hidden aspect-square">
        <img
          src={imgSrc}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {!product.inStock && (
          <div className="absolute inset-0 bg-foreground/50 flex items-center justify-center">
            <span className="bg-destructive text-destructive-foreground text-xs font-semibold px-3 py-1 rounded">
              Out of Stock
            </span>
          </div>
        )}
        {product.featured && (
          <span className="absolute top-2 left-2 bg-accent text-accent-foreground text-xs font-bold px-2 py-0.5 rounded">
            Featured
          </span>
        )}
      </div>

      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-display font-semibold text-foreground text-base mb-1 line-clamp-2">
          {product.name}
        </h3>
        <p className="text-muted-foreground text-xs mb-3 line-clamp-2 flex-1">
          {product.description}
        </p>

        <div className="flex items-center justify-between mb-3">
          <span className="price-tag">{formatPrice(product.pricePaisa)}</span>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Scale className="w-3 h-3" />
            {product.weightGrams.toString()}g
          </span>
        </div>

        <Button
          className="w-full bg-primary hover:bg-maroon-light text-primary-foreground gap-2"
          onClick={() => onOrderNow(product)}
          disabled={!product.inStock}
          data-ocid={`product.primary_button.${index + 1}`}
        >
          <ShoppingBag className="w-4 h-4" />
          {product.inStock ? "Order Now" : "Unavailable"}
        </Button>
      </div>
    </motion.div>
  );
}
