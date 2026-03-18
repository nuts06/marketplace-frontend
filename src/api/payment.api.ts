import api from "./axios";

/**
 * Step 1: Create a Razorpay order for an existing order
 * Backend creates a Razorpay order and returns order_id + amount
 */
export const createPaymentOrder = async (orderId: string) => {
  const res = await api.post("/payments/create", { orderId });
  return res.data;
  // Expected response: { razorpayOrderId, amount, currency }
};

/**
 * Step 2: Verify payment after Razorpay checkout success
 * Backend verifies the signature and confirms the order
 */
export const verifyPayment = async (data: {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  orderId: string;
}) => {
  const res = await api.post("/payments/verify", data);
  return res.data;
};

/**
 * Get payment status for an order
 */
export const getPaymentStatus = async (orderId: string) => {
  const res = await api.get(`/payments/order/${orderId}`);
  return res.data;
};
