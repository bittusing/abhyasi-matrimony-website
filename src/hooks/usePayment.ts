import { useCallback, useState } from 'react'
import { useApiClient } from './useApiClient'
import { showToast } from '../utils/toast'
import type { BuyMembershipResponse, PaymentVerificationResponse, RazorpayPaymentResponse } from '../types/membership'

// Razorpay types
export interface RazorpayOptions {
  key: string
  amount: number
  currency: string
  name: string
  description?: string
  order_id: string
  handler: (response: RazorpayPaymentResponse) => void
  prefill?: {
    name?: string
    email?: string
    contact?: string
  }
  theme?: {
    color?: string
  }
  modal?: {
    ondismiss?: () => void
  }
}

interface RazorpayInstance {
  open: () => void
}

interface RazorpayConstructor {
  new (options: RazorpayOptions): RazorpayInstance
}

// Extend Window interface for Razorpay
declare global {
  interface Window {
    Razorpay: RazorpayConstructor
  }
}

const CHECKOUT_SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js'

/** Loads Razorpay checkout the first time someone pays. */
export const loadRazorpay = () =>
  new Promise<void>((resolve, reject) => {
    if (window.Razorpay) return resolve()
    const script = document.createElement('script')
    script.src = CHECKOUT_SCRIPT
    script.onload = () => resolve()
    script.onerror = () => {
      script.remove()
      reject(new Error('Could not open the payment page. Check your internet connection and try again.'))
    }
    document.body.appendChild(script)
  })

/** Starts a plan. A free plan runs at once; a paid one goes through Razorpay checkout and a check by the backend. */
export const usePayment = () => {
  const api = useApiClient()
  const [isProcessing, setIsProcessing] = useState(false)

  const processPayment = useCallback(
    async (membershipId: string, onSuccess?: () => void) => {
      if (isProcessing) {
        return
      }

      setIsProcessing(true)

      try {
        const orderData = await api.get<BuyMembershipResponse>(`dashboard/buyMembership/${membershipId}`)

        if (orderData.activated) {
          showToast(orderData.message, 'success')
          onSuccess?.()
          setIsProcessing(false)
          return
        }

        await loadRazorpay()
        const options: RazorpayOptions = {
          key: orderData.keyId,
          amount: orderData.amount,
          currency: orderData.currency,
          name: 'Abhyasi Matrimony',
          order_id: orderData.orderId,
          handler: async (response: RazorpayPaymentResponse) => {
            try {
              const verifyResponse = await api.get<PaymentVerificationResponse>(
                `dashboard/verifyPayment/${response.razorpay_order_id}`
              )

              if (verifyResponse.status === 'success') {
                showToast(verifyResponse.message || 'Payment successful! Membership activated.', 'success')
                onSuccess?.()
              } else {
                showToast(verifyResponse.message || 'Payment verification failed.', 'error')
              }
            } catch (error) {
              const message =
                error instanceof Error
                  ? error.message.replace('API ', '') || 'Payment verification failed.'
                  : 'Payment verification failed.'
              showToast(message, 'error')
            } finally {
              setIsProcessing(false)
            }
          },
          prefill: {
            // You can add user details here if available
          },
          theme: {
            color: '#c4223c', // brand-600
          },
          modal: {
            ondismiss: () => {
              setIsProcessing(false)
            },
          },
        }

        const razorpay = new window.Razorpay(options)
        razorpay.open()
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message.replace('API ', '') || 'Failed to initialize payment.'
            : 'Failed to initialize payment.'
        showToast(message, 'error')
        setIsProcessing(false)
      }
    },
    [api, isProcessing]
  )

  return {
    processPayment,
    isProcessing,
  }
}

