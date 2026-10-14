type Money = { currency?: string; value?: number };

export type VippsPayment = {
  state?: string;
  amount?: Money;
  aggregate?: { capturedAmount?: Money; refundedAmount?: Money };
};

/** AUTHORIZED reserves funds; only the captured aggregate confirms receipt. */
export function isVippsPaymentCaptured(payment: VippsPayment): boolean {
  const amount = payment.amount;
  const captured = payment.aggregate?.capturedAmount;
  const refunded = payment.aggregate?.refundedAmount;

  return payment.state === "AUTHORIZED"
    && amount?.currency === "NOK"
    && Number.isSafeInteger(amount.value)
    && (amount.value ?? 0) > 0
    && captured?.currency === "NOK"
    && captured.value === amount.value
    && refunded?.currency === "NOK"
    && refunded.value === 0;
}
