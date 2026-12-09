// WooCommerce shop (WordPress at shop.bleusim.com) that takes the payment (Stripe) and delivers the eSIM.
// "Go to checkout" sends the plan's SKU and quantity; the price always comes from WooCommerce.
export const SHOP_URL = process.env.NEXT_PUBLIC_SHOP_URL ?? "https://shop.bleusim.com";
export const buyUrl = (planId: string, qty: number, lang: string) =>
  `${SHOP_URL}/?bleusim_buy=${encodeURIComponent(planId.toUpperCase())}&qty=${qty}&lang=${encodeURIComponent(lang)}`;
