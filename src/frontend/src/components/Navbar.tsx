import { Category } from "@/backend.d";
import { Link, useRouter } from "@tanstack/react-router";
import { Crown, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Rings", href: `/category/${Category.rings}` },
  { label: "Necklaces", href: `/category/${Category.necklaces}` },
  { label: "Bangles", href: `/category/${Category.bangles}` },
  { label: "Earrings", href: `/category/${Category.earrings}` },
  { label: "Contact", href: "/#contact" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();
  const currentPath = router.state.location.pathname;

  return (
    <header className="sticky top-0 z-50 bg-maroon shadow-lg">
      <div className="container mx-auto px-4 flex items-center justify-between h-16">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 group"
          data-ocid="nav.link"
        >
          <Crown className="w-6 h-6 text-accent group-hover:text-gold-light transition-colors" />
          <div className="leading-tight">
            <span className="font-display text-lg font-bold text-accent block leading-none">
              Shree Lakshmi
            </span>
            <span className="text-xs text-primary-foreground/70 tracking-widest uppercase">
              Jewellers
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              data-ocid="nav.link"
              className={`text-sm font-medium transition-colors ${
                currentPath === link.href
                  ? "text-accent"
                  : "text-primary-foreground/80 hover:text-accent"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <Link
            to="/admin"
            data-ocid="nav.link"
            className="text-xs border border-accent/50 text-accent px-3 py-1 rounded hover:bg-accent hover:text-accent-foreground transition-colors"
          >
            Admin
          </Link>
        </nav>

        {/* Mobile hamburger */}
        <button
          type="button"
          className="md:hidden text-primary-foreground p-2"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
          data-ocid="nav.toggle"
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden overflow-hidden bg-maroon border-t border-accent/20"
          >
            <nav className="container mx-auto px-4 py-4 flex flex-col gap-3">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="text-primary-foreground/80 hover:text-accent transition-colors py-1"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                to="/admin"
                onClick={() => setMenuOpen(false)}
                className="text-accent border border-accent/50 px-3 py-1 rounded w-fit"
              >
                Admin
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
