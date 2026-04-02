import type { ShopSettings } from "@/backend.d";
import { Link } from "@tanstack/react-router";
import { Crown, Heart, Mail, MapPin, Phone } from "lucide-react";

interface FooterProps {
  settings: ShopSettings | null | undefined;
}

const defaultSettings: ShopSettings = {
  name: "Shree Lakshmi Jewellers",
  tagline: "Adorning Lives with Pure Gold Since 1985",
  address: "123, Jewellery Market, Zaveri Bazaar, Mumbai - 400002",
  phone: "+91 98765 43210",
  email: "info@shreelakshmijewellers.com",
};

export default function Footer({ settings }: FooterProps) {
  const s = settings ?? defaultSettings;
  const year = new Date().getFullYear();
  const utmLink = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`;

  return (
    <footer id="contact" className="bg-maroon text-primary-foreground">
      {/* Decorative top border */}
      <div className="h-1 bg-gradient-to-r from-transparent via-accent to-transparent" />

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Crown className="w-6 h-6 text-accent" />
              <span className="font-display text-xl font-bold text-accent">
                {s.name}
              </span>
            </div>
            <p className="text-primary-foreground/70 text-sm leading-relaxed">
              {s.tagline}
            </p>
            <div className="flex gap-4 mt-4">
              {["Facebook", "Instagram", "WhatsApp"].map((platform) => (
                <button
                  key={platform}
                  type="button"
                  className="text-xs text-accent/70 hover:text-accent border border-accent/20 hover:border-accent/50 px-2 py-1 rounded transition-colors"
                >
                  {platform}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display text-accent font-semibold mb-4 text-lg">
              Quick Links
            </h3>
            <ul className="space-y-2 text-sm">
              {[
                { label: "Rings", href: "/category/rings" },
                { label: "Necklaces", href: "/category/necklaces" },
                { label: "Bangles", href: "/category/bangles" },
                { label: "Earrings", href: "/category/earrings" },
                { label: "Pendants", href: "/category/pendants" },
                { label: "Bracelets", href: "/category/bracelets" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-primary-foreground/70 hover:text-accent transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-display text-accent font-semibold mb-4 text-lg">
              Contact Us
            </h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2 text-primary-foreground/70">
                <MapPin className="w-4 h-4 text-accent mt-0.5 shrink-0" />
                <span>{s.address}</span>
              </li>
              <li className="flex items-center gap-2 text-primary-foreground/70">
                <Phone className="w-4 h-4 text-accent shrink-0" />
                <a
                  href={`tel:${s.phone}`}
                  className="hover:text-accent transition-colors"
                >
                  {s.phone}
                </a>
              </li>
              <li className="flex items-center gap-2 text-primary-foreground/70">
                <Mail className="w-4 h-4 text-accent shrink-0" />
                <a
                  href={`mailto:${s.email}`}
                  className="hover:text-accent transition-colors"
                >
                  {s.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="h-px bg-accent/20 my-8" />
        <div className="flex flex-col md:flex-row items-center justify-between gap-2 text-xs text-primary-foreground/50">
          <span>
            © {year} {s.name}. All rights reserved.
          </span>
          <span className="flex items-center gap-1">
            Built with <Heart className="w-3 h-3 text-accent fill-accent" />{" "}
            using{" "}
            <a
              href={utmLink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent hover:underline"
            >
              caffeine.ai
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
