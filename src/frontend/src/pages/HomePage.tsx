import { Category, type Product } from "@/backend.d";
import Footer from "@/components/Footer";
import MetalPriceBar from "@/components/MetalPriceBar";
import Navbar from "@/components/Navbar";
import OrderModal from "@/components/OrderModal";
import ProductCard from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { useFeaturedProducts, useShopSettings } from "@/hooks/useQueries";
import { Link } from "@tanstack/react-router";
import { Award, ChevronRight, Clock, Gem, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

const categories = [
  {
    id: Category.rings,
    label: "Rings",
    image: "/assets/generated/category-rings.dim_400x400.jpg",
    desc: "Gold & diamond rings for every occasion",
  },
  {
    id: Category.necklaces,
    label: "Necklaces",
    image: "/assets/generated/category-necklaces.dim_400x400.jpg",
    desc: "Elegant necklaces & haar sets",
  },
  {
    id: Category.bangles,
    label: "Bangles",
    image: "/assets/generated/category-bangles.dim_400x400.jpg",
    desc: "Traditional & modern bangles",
  },
  {
    id: Category.earrings,
    label: "Earrings",
    image: "/assets/generated/category-earrings.dim_400x400.jpg",
    desc: "Jhumkas, studs & chandelier earrings",
  },
  {
    id: Category.pendants,
    label: "Pendants",
    image: "/assets/generated/category-pendants.dim_400x400.jpg",
    desc: "Devotional & designer pendants",
  },
  {
    id: Category.bracelets,
    label: "Bracelets",
    image: "/assets/generated/category-bracelets.dim_400x400.jpg",
    desc: "Kadas, chain & charm bracelets",
  },
];

const sampleFeatured: Product[] = [
  {
    name: "Kundan Bridal Necklace Set",
    description:
      "Exquisite 22K gold necklace with Kundan stones, perfect for weddings and special occasions.",
    pricePaisa: BigInt(28500000),
    weightGrams: BigInt(45),
    category: Category.necklaces,
    imageUrl: "/assets/generated/category-necklaces.dim_400x400.jpg",
    featured: true,
    inStock: true,
  },
  {
    name: "Filigree Gold Bangles (Set of 4)",
    description:
      "Handcrafted 24K gold bangles with intricate filigree work, hallmarked and BIS certified.",
    pricePaisa: BigInt(18500000),
    weightGrams: BigInt(30),
    category: Category.bangles,
    imageUrl: "/assets/generated/category-bangles.dim_400x400.jpg",
    featured: true,
    inStock: true,
  },
  {
    name: "Diamond Solitaire Ring",
    description:
      "Elegant 18K gold ring with a certified 0.5ct diamond solitaire, ideal for engagements.",
    pricePaisa: BigInt(45000000),
    weightGrams: BigInt(5),
    category: Category.rings,
    imageUrl: "/assets/generated/category-rings.dim_400x400.jpg",
    featured: true,
    inStock: true,
  },
  {
    name: "Meenakari Jhumka Earrings",
    description:
      "Traditional meenakari jhumkas in 22K gold with vibrant enamel work, handmade by artisans.",
    pricePaisa: BigInt(9200000),
    weightGrams: BigInt(12),
    category: Category.earrings,
    imageUrl: "/assets/generated/category-earrings.dim_400x400.jpg",
    featured: true,
    inStock: true,
  },
];

const trustBadges = [
  { icon: ShieldCheck, label: "BIS Hallmarked", desc: "100% certified gold" },
  { icon: Award, label: "BIS Certified", desc: "Quality assurance" },
  { icon: Clock, label: "Since 1985", desc: "Four decades of trust" },
  { icon: Gem, label: "Premium Quality", desc: "Finest craftsmanship" },
];

export default function HomePage() {
  const { data: settings } = useShopSettings();
  const { data: featuredProducts, isLoading: loadingFeatured } =
    useFeaturedProducts();
  const [orderProduct, setOrderProduct] = useState<Product | null>(null);

  const displayFeatured =
    featuredProducts && featuredProducts.length > 0
      ? featuredProducts
      : sampleFeatured;

  const tagline =
    settings?.tagline ?? "Adorning Lives with Pure Gold Since 1985";

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <MetalPriceBar />

      {/* Hero Section */}
      <section
        className="relative min-h-[60vh] flex items-center justify-center overflow-hidden"
        data-ocid="hero.section"
      >
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('/assets/generated/hero-jewellery.dim_1400x600.jpg')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-maroon/80 via-maroon/60 to-foreground/80" />

        {/* Decorative corners */}
        <div className="absolute top-4 left-4 w-16 h-16 border-l-2 border-t-2 border-accent/50" />
        <div className="absolute top-4 right-4 w-16 h-16 border-r-2 border-t-2 border-accent/50" />
        <div className="absolute bottom-4 left-4 w-16 h-16 border-l-2 border-b-2 border-accent/50" />
        <div className="absolute bottom-4 right-4 w-16 h-16 border-r-2 border-b-2 border-accent/50" />

        <div className="relative text-center px-4 max-w-3xl">
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-accent text-sm tracking-[0.3em] uppercase mb-3 font-medium"
          >
            ✦ Est. 1985 · Mumbai ✦
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="font-display text-4xl md:text-6xl font-bold text-cream mb-4 leading-tight"
          >
            Shree Lakshmi
            <span className="block text-accent">Jewellers</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-cream/80 text-lg md:text-xl mb-8 font-light"
          >
            {tagline}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex flex-wrap gap-4 justify-center"
          >
            <Link
              to="/category/$categoryName"
              params={{ categoryName: "rings" }}
            >
              <Button
                className="bg-accent hover:bg-gold-dark text-accent-foreground font-semibold px-8 py-3 text-base"
                data-ocid="hero.primary_button"
              >
                Shop Now
              </Button>
            </Link>
            <a href="#categories">
              <Button
                variant="outline"
                className="border-cream/50 text-cream hover:bg-cream/10 px-8 py-3 text-base"
                data-ocid="hero.secondary_button"
              >
                Explore Collections
              </Button>
            </a>
          </motion.div>
        </div>
      </section>

      {/* Categories Section */}
      <section
        id="categories"
        className="py-16 container mx-auto px-4"
        data-ocid="categories.section"
      >
        <div className="ornamental-divider">
          <span className="font-display text-accent text-lg">✦</span>
        </div>
        <h2 className="section-title">Our Collections</h2>
        <p className="section-subtitle">
          Discover our exquisite range of handcrafted Indian jewellery
        </p>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
          {categories.map((cat, i) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07 }}
            >
              <Link
                to="/category/$categoryName"
                params={{ categoryName: cat.id }}
                className="block group rounded-lg overflow-hidden card-gold-border bg-card"
                data-ocid={`categories.item.${i + 1}`}
              >
                <div className="relative overflow-hidden aspect-square">
                  <img
                    src={cat.image}
                    alt={cat.label}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-maroon/80 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <h3 className="font-display text-cream font-semibold text-base md:text-lg">
                      {cat.label}
                    </h3>
                    <p className="text-cream/70 text-xs hidden md:block">
                      {cat.desc}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between px-3 py-2">
                  <span className="text-xs text-muted-foreground">
                    {cat.desc}
                  </span>
                  <ChevronRight className="w-4 h-4 text-accent group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-secondary/30" data-ocid="featured.section">
        <div className="container mx-auto px-4">
          <div className="ornamental-divider">
            <span className="font-display text-accent text-lg">✦</span>
          </div>
          <h2 className="section-title">Featured Pieces</h2>
          <p className="section-subtitle">
            Curated masterpieces for the discerning customer
          </p>

          {loadingFeatured ? (
            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
              data-ocid="featured.loading_state"
            >
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="bg-card rounded-lg h-80 animate-pulse border border-border"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {displayFeatured.map((p, i) => (
                <ProductCard
                  key={p.name}
                  product={p}
                  index={i}
                  onOrderNow={setOrderProduct}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Trust Badges */}
      <section
        className="py-16 container mx-auto px-4"
        data-ocid="trust.section"
      >
        <div className="ornamental-divider">
          <span className="font-display text-accent text-lg">✦</span>
        </div>
        <h2 className="section-title">Why Choose Us</h2>
        <p className="section-subtitle">
          Four decades of trust, craftsmanship & purity
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-8">
          {trustBadges.map((badge, i) => (
            <motion.div
              key={badge.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center p-6 bg-card rounded-lg card-gold-border"
            >
              <badge.icon className="w-10 h-10 text-accent mx-auto mb-3" />
              <h3 className="font-display font-semibold text-foreground mb-1">
                {badge.label}
              </h3>
              <p className="text-muted-foreground text-sm">{badge.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* About snippet */}
        <div className="mt-12 max-w-2xl mx-auto text-center">
          <p className="text-muted-foreground leading-relaxed">
            Shree Lakshmi Jewellers has been a trusted name in Indian jewellery
            since 1985. Founded in the heart of Mumbai's Zaveri Bazaar, we craft
            each piece with reverence for tradition and an eye for contemporary
            elegance. Every ornament carries our commitment to purity,
            craftsmanship, and the joy of adorning your loved ones.
          </p>
        </div>
      </section>

      <Footer settings={settings} />

      <OrderModal
        product={orderProduct}
        open={!!orderProduct}
        onClose={() => setOrderProduct(null)}
      />
    </div>
  );
}
