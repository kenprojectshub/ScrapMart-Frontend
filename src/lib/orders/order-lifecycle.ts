// Shared frontend vocabulary, not backend enum values or operational order state.
export const ORDER_LIFECYCLE = [
  "order-placed",
  "vendor-accepted",
  "preparing",
  "out-for-delivery",
  "delivered",
  "payment-completed",
] as const;

export type OrderStatus = (typeof ORDER_LIFECYCLE)[number];

const statusLabels: Record<OrderStatus, string> = {
  "order-placed": "Order Placed",
  "vendor-accepted": "Vendor Accepted",
  preparing: "Preparing",
  "out-for-delivery": "Out for Delivery",
  delivered: "Delivered",
  "payment-completed": "Payment Completed",
};

export function isOrderStatus(value: unknown): value is OrderStatus {
  return ORDER_LIFECYCLE.some((status) => status === value);
}

export function getOrderStatusLabel(status: OrderStatus): string {
  return statusLabels[status];
}

// Presentation-sequence adjacency only; this grants no authorization and does
// not establish server permission, inventory availability, or actual payment.
export function isNextOrderLifecycleStep(
  current: OrderStatus,
  next: OrderStatus,
): boolean {
  const currentIndex = ORDER_LIFECYCLE.indexOf(current);
  return currentIndex >= 0 && ORDER_LIFECYCLE[currentIndex + 1] === next;
}
