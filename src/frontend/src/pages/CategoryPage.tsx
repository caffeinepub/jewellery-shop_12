import { Category, type Product } from "@/backend.d";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import OrderModal from "@/components/OrderModal";
import ProductCard from "@/components/ProductCard";
import { useProductsByCategory, useShopSettings } from "@/hooks/useQueries";
import { Link, useParams } from "@tanstack/react-router";
import { ArrowLeft, PackageSearch } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

const categoryLabels: Record<string, string> = {
  rings: "Rings",
  necklaces: "Necklaces",
  bangles: "Bangles",
  earrings: "Earrings",
  pendants: "Pendants",
  bracelets: "Bracelets",
};

const sampleByCategory: Record<string, Product[]> = {
  rings: [
    {
      name: "Floral Diamond Ring",
      description:
        "18K gold floral-motif ring with small diamonds, available in all sizes.",
      pricePaisa: BigInt(3500000),
      weightGrams: BigInt(4),
      category: Category.rings,
      imageUrl: "/assets/generated/category-rings.dim_400x400.jpg",
      featured: false,
      inStock: true,
    },
    {
      name: "Traditional Toe Ring Set",
      description: "Pure silver traditional toe ring set with adjustable size.",
      pricePaisa: BigInt(250000),
      weightGrams: BigInt(8),
      category: Category.rings,
      imageUrl: "/assets/generated/category-rings.dim_400x400.jpg",
      featured: false,
      inStock: true,
    },
    {
      name: "Engagement Solitaire Ring",
      description:
        "22K gold engagement ring with certified solitaire diamond, comes with certificate.",
      pricePaisa: BigInt(55000000),
      weightGrams: BigInt(6),
      category: Category.rings,
      imageUrl: "/assets/generated/category-rings.dim_400x400.jpg",
      featured: true,
      inStock: true,
    },
  ],
  necklaces: [
    {
      name: "Kundan Bridal Necklace",
      description:
        "Elaborate Kundan bridal necklace set with earrings, 22K gold with Polki stones.",
      pricePaisa: BigInt(28500000),
      weightGrams: BigInt(45),
      category: Category.necklaces,
      imageUrl: "/assets/generated/category-necklaces.dim_400x400.jpg",
      featured: true,
      inStock: true,
    },
    {
      name: "Temple Jewellery Haar",
      description:
        "Classic temple jewellery necklace inspired by South Indian tradition.",
      pricePaisa: BigInt(18000000),
      weightGrams: BigInt(35),
      category: Category.necklaces,
      imageUrl: "/assets/generated/category-necklaces.dim_400x400.jpg",
      featured: false,
      inStock: true,
    },
    {
      name: "Light Weight Mangalsutra",
      description:
        "Everyday lightweight mangalsutra in 22K gold, modern design.",
      pricePaisa: BigInt(5500000),
      weightGrams: BigInt(10),
      category: Category.necklaces,
      imageUrl: "/assets/generated/category-necklaces.dim_400x400.jpg",
      featured: false,
      inStock: true,
    },
  ],
  bangles: [
    {
      name: "Filigree Gold Bangles (Set of 4)",
      description: "Handcrafted 24K gold bangles with intricate filigree work.",
      pricePaisa: BigInt(18500000),
      weightGrams: BigInt(30),
      category: Category.bangles,
      imageUrl: "/assets/generated/category-bangles.dim_400x400.jpg",
      featured: true,
      inStock: true,
    },
    {
      name: "Meenakari Bangle Set",
      description: "22K gold bangles with colourful meenakari enamel work.",
      pricePaisa: BigInt(12000000),
      weightGrams: BigInt(22),
      category: Category.bangles,
      imageUrl: "/assets/generated/category-bangles.dim_400x400.jpg",
      featured: false,
      inStock: true,
    },
    {
      name: "Diamond Cut Kadas",
      description:
        "Heavy diamond-cut kadas in 22K gold, 2 pieces, unisex design.",
      pricePaisa: BigInt(22000000),
      weightGrams: BigInt(40),
      category: Category.bangles,
      imageUrl: "/assets/generated/category-bangles.dim_400x400.jpg",
      featured: false,
      inStock: false,
    },
  ],
  earrings: [
    {
      name: "Meenakari Jhumka Earrings",
      description:
        "Traditional meenakari jhumkas in 22K gold with vibrant enamel work.",
      pricePaisa: BigInt(9200000),
      weightGrams: BigInt(12),
      category: Category.earrings,
      imageUrl: "/assets/generated/category-earrings.dim_400x400.jpg",
      featured: true,
      inStock: true,
    },
    {
      name: "Pearl Drop Chandbali",
      description:
        "Classic chandbali earrings with freshwater pearl drops in 22K gold.",
      pricePaisa: BigInt(7500000),
      weightGrams: BigInt(9),
      category: Category.earrings,
      imageUrl: "/assets/generated/category-earrings.dim_400x400.jpg",
      featured: false,
      inStock: true,
    },
    {
      name: "Diamond Stud Earrings",
      description: "Elegant 18K gold diamond studs, 0.20ct each, daily wear.",
      pricePaisa: BigInt(15000000),
      weightGrams: BigInt(3),
      category: Category.earrings,
      imageUrl: "/assets/generated/category-earrings.dim_400x400.jpg",
      featured: false,
      inStock: true,
    },
  ],
  pendants: [
    {
      name: "Ganesh Ji Gold Pendant",
      description:
        "Intricate 22K gold Ganesh pendant, auspicious design for daily wear.",
      pricePaisa: BigInt(3800000),
      weightGrams: BigInt(6),
      category: Category.pendants,
      imageUrl: "/assets/generated/category-pendants.dim_400x400.jpg",
      featured: false,
      inStock: true,
    },
    {
      name: "Lakshmi Gold Pendant",
      description:
        "Beautiful 22K gold Lakshmi pendant with subtle ruby accents.",
      pricePaisa: BigInt(5200000),
      weightGrams: BigInt(8),
      category: Category.pendants,
      imageUrl: "/assets/generated/category-pendants.dim_400x400.jpg",
      featured: true,
      inStock: true,
    },
    {
      name: "Diamond Heart Pendant",
      description:
        "18K white gold heart pendant with diamond pave setting, modern design.",
      pricePaisa: BigInt(18000000),
      weightGrams: BigInt(4),
      category: Category.pendants,
      imageUrl: "/assets/generated/category-pendants.dim_400x400.jpg",
      featured: false,
      inStock: true,
    },
  ],
  bracelets: [
    {
      name: "Gold Tennis Bracelet",
      description:
        "18K gold tennis bracelet with graduated diamond setting, elegant everyday piece.",
      pricePaisa: BigInt(25000000),
      weightGrams: BigInt(12),
      category: Category.bracelets,
      imageUrl: "/assets/generated/category-bracelets.dim_400x400.jpg",
      featured: false,
      inStock: true,
    },
    {
      name: "Kundan Bracelet",
      description:
        "Traditional Kundan bracelet with polki stones set in 22K gold.",
      pricePaisa: BigInt(14000000),
      weightGrams: BigInt(18),
      category: Category.bracelets,
      imageUrl: "/assets/generated/category-bracelets.dim_400x400.jpg",
      featured: true,
      inStock: true,
    },
    {
      name: "Gold Chain Bracelet",
      description:
        "Minimalist 22K gold chain bracelet, lightweight and versatile.",
      pricePaisa: BigInt(5800000),
      weightGrams: BigInt(7),
      category: Category.bracelets,
      imageUrl: "/assets/generated/category-bracelets.dim_400x400.jpg",
      featured: false,
      inStock: true,
    },
  ],
};

export default function CategoryPage() {
  const { categoryName } = useParams({ from: "/category/$categoryName" });
  const [orderProduct, setOrderProduct] = useState<Product | null>(null);

  const category = categoryName as Category | null;
  const { data: products, isLoading } = useProductsByCategory(category);
  const { data: settings } = useShopSettings();

  const label =
    categoryLabels[categoryName ?? ""] ?? categoryName ?? "Products";
  const displayProducts =
    products && products.length > 0
      ? products
      : (sampleByCategory[categoryName ?? ""] ?? []);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      {/* Category Header */}
      <section
        className="bg-maroon py-12 px-4 relative overflow-hidden"
        data-ocid="category.section"
      >
        <div className="absolute inset-0 mandala-bg opacity-20" />
        <div className="container mx-auto relative">
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-accent/70 hover:text-accent text-sm mb-4 transition-colors"
            data-ocid="category.link"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-cream">
            {label}
          </h1>
          <p className="text-cream/70 mt-2">
            Explore our collection of fine {label.toLowerCase()}
          </p>
        </div>
      </section>

      {/* Products Grid */}
      <main className="flex-1 container mx-auto px-4 py-12">
        {isLoading ? (
          <div
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
            data-ocid="category.loading_state"
          >
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="bg-card rounded-lg h-72 animate-pulse border border-border"
              />
            ))}
          </div>
        ) : displayProducts.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-24"
            data-ocid="category.empty_state"
          >
            <PackageSearch className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-display text-xl text-foreground mb-2">
              No products yet
            </h3>
            <p className="text-muted-foreground">
              Check back soon or explore other collections.
            </p>
            <Link
              to="/"
              className="inline-block mt-4 text-accent hover:underline text-sm"
            >
              ← Back to Home
            </Link>
          </motion.div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {displayProducts.map((p, i) => (
              <ProductCard
                key={p.name}
                product={p}
                index={i}
                onOrderNow={setOrderProduct}
              />
            ))}
          </div>
        )}
      </main>

      <Footer settings={settings} />

      <OrderModal
        product={orderProduct}
        open={!!orderProduct}
        onClose={() => setOrderProduct(null)}
      />
    </div>
  );
}
