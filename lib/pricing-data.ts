import { ApiPricingTableDto } from "@/types/creem";

export const pricingTable: ApiPricingTableDto = {
  products: [
    {
      id: "starter",
      name: "Starter",
      description: "Core functionality for individuals testing the platform.",
      price: 29,
      currency: "USD",
      billing_period: "monthly",
      creem_product_id: "prod_2Ej0IvZO6ondtDTXegL8sW",
      features: [
        "Up to 3 projects",
        "Community support",
        "Basic analytics",
        "Public API access",
      ],
      payment_link: "/checkout/starter",
    },
    {
      id: "growth",
      name: "Growth",
      description: "Everything you need to launch and scale client work.",
      price: 79,
      currency: "USD",
      billing_period: "monthly",
      featured: true,
      creem_product_id: "prod_2Ej0IvZO6ondtDTXegL8sW",
      features: [
        "Unlimited projects",
        "Priority chat support",
        "Advanced analytics",
        "Workflow automations",
        "Custom API limits",
      ],
      payment_link: "/checkout/growth",
    },
    {
      id: "enterprise",
      name: "Enterprise",
      description: "Custom onboarding, security reviews, and SLA support.",
      price: 249,
      currency: "USD",
      billing_period: "monthly",
      creem_product_id: "prod_2Ej0IvZO6ondtDTXegL8sW",
      features: [
        "Dedicated success manager",
        "Custom integrations",
        "Compliance documentation",
        "24/7 support with SLA",
        "Security review assistance",
      ],
      payment_link: "/checkout/enterprise",
    },
  ],
};

export function getProductById(id: string) {
  return pricingTable.products.find((product) => product.id === id);
}

