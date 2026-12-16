/** One thing a plan includes. `total`/`remaining` exist only for counted features. */
export type PlanBenefit = {
  key: string
  type: 'count' | 'flag'
  label: string
  description: string
  total?: number
  remaining?: number
}

export type MembershipPlan = {
  _id: string
  planName: string
  /** Months */
  duration: number
  /** 0: activated at once, without a payment */
  membershipAmount: number
  currency: string
  isPopular: boolean
  benefits: PlanBenefit[]
}

/** The member's running plan. The API returns null when there is none or it has expired. */
export type MyMembership = {
  membership_id: string
  planName: string
  membershipStartDate?: string | null
  memberShipExpiryDate: string
  daysLeft: number
  benefits: PlanBenefit[]
}

/** A free plan is running at once; a paid one needs the payment first. */
export type BuyMembershipResponse = { activated: true; message: string } | PaymentOrderResponse

export type PaymentOrderResponse = {
  activated?: false
  orderId: string
  keyId: string
  amount: number
  currency: string
}

// Razorpay payment response
export type RazorpayPaymentResponse = {
  razorpay_payment_id: string
  razorpay_order_id: string
  razorpay_signature: string
}

// Payment verification response from backend
export type PaymentVerificationResponse = {
  status: 'success' | 'failed'
  message: string
  data?: {
    membershipId?: string
    planName?: string
    expiryDate?: string
  }
}


