export const CURRENCY = "KES";

export const formatPrice = (price: number) => {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: CURRENCY,
  }).format(price)
}
