import { BillingPeriod } from "@/types/creem";

const formatterCache = new Map<string, Intl.NumberFormat>();

function getFormatter(currency: string) {
  const normalized = currency.toUpperCase();
  if (!formatterCache.has(normalized)) {
    formatterCache.set(
      normalized,
      new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: normalized,
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      })
    );
  }

  return formatterCache.get(normalized)!;
}

export function formatMoney(amount: number, currency = "USD") {
  const formatter = getFormatter(currency);
  return formatter.format(amount);
}

const billingPeriodLabels: Record<BillingPeriod, string> = {
  monthly: "month",
  yearly: "year",
  lifetime: "lifetime",
};

export function billingPeriodDisplay(period: BillingPeriod) {
  return billingPeriodLabels[period] ?? period;
}


