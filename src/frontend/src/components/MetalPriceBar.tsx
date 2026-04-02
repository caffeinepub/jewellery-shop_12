import { useMetalPrices } from "@/hooks/useQueries";
import { RefreshCw, TrendingUp } from "lucide-react";

const USD_TO_INR = 83;
const TROY_OZ_TO_GRAM = 31.1035;

function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function MetalPriceBar() {
  const { data, isLoading } = useMetalPrices();

  const goldPerGram = data
    ? (data.goldPrice * USD_TO_INR) / TROY_OZ_TO_GRAM
    : null;
  const silverPerGram = data
    ? (data.silverPrice * USD_TO_INR) / TROY_OZ_TO_GRAM
    : null;

  return (
    <div
      className="bg-foreground text-cream py-2"
      data-ocid="metal_prices.section"
    >
      <div className="container mx-auto px-4">
        <div className="flex flex-wrap items-center justify-center gap-6 text-sm">
          <div className="flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-accent" />
            <span className="text-accent/80 font-medium uppercase tracking-wide text-xs">
              Live Rates
            </span>
          </div>

          {isLoading ? (
            <div
              className="flex items-center gap-2"
              data-ocid="metal_prices.loading_state"
            >
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-accent" />
              <span className="text-primary-foreground/60 text-xs">
                Fetching live rates…
              </span>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-accent" />
                <span className="text-primary-foreground/70">Gold (24K):</span>
                <span className="font-semibold text-accent">
                  {goldPerGram ? `${formatINR(goldPerGram)}/g` : "—"}
                </span>
                {data && (
                  <span className="text-primary-foreground/40 text-xs">
                    (${data.goldPrice.toFixed(2)}/oz)
                  </span>
                )}
              </div>
              <div className="w-px h-4 bg-accent/20 hidden sm:block" />
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary-foreground/40" />
                <span className="text-primary-foreground/70">Silver:</span>
                <span className="font-semibold text-primary-foreground/90">
                  {silverPerGram ? `${formatINR(silverPerGram)}/g` : "—"}
                </span>
                {data && (
                  <span className="text-primary-foreground/40 text-xs">
                    (${data.silverPrice.toFixed(2)}/oz)
                  </span>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
