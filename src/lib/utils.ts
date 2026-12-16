export const CONTACTS = {
  whatsapp: process.env.NEXT_PUBLIC_WA_NUMBER ?? "0764496110",
  phone: process.env.NEXT_PUBLIC_CALL_NUMBER ?? "0745942209",
  email: process.env.NEXT_PUBLIC_EMAIL ?? "wavefresh348@gmail.com",
  brand: "Fresh Wave Uganda",
};

export function formatUGX(amount: number | string): string {
  return `UGX ${Number(amount).toLocaleString("en-UG")}`;
}

export function generateOrderNumber(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.floor(Math.random() * 1000).toString().padStart(3, "0");
  return `FW-${ts}-${rand}`;
}
// --- CART FUNCTIONS ---
export type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
  unit: string;
};

export function getCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  const cart = localStorage.getItem("freshwave_cart");
  return cart ? JSON.parse(cart) : [];
}

export function saveCart(cart: CartItem[]) {
  localStorage.setItem("freshwave_cart", JSON.stringify(cart));
  // Trigger a custom event so the Navbar can update its cart count
  window.dispatchEvent(new Event("cartUpdated"));
}