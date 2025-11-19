import { Pricing } from "@/components/creem/price";
import { pricingTable } from "@/lib/pricing-data";

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-background py-16">
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-6 text-center">
        <div className="space-y-4">
          <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground">
            Pricing
          </p>
          <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
            Choose the plan that grows with you
          </h1>
          <p className="text-base text-muted-foreground md:text-lg">
            All plans include secure authentication, theme-able UI, and access
            to our API. Upgrade or downgrade at any time.
          </p>
        </div>
        <Pricing table={pricingTable} />
      </div>
    </div>
  );
}
