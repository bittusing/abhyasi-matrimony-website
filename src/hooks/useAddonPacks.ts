import { useCallback, useEffect, useState } from 'react'
import type { AddonBalances, AddonOrderResponse, AddonPack, AddonPacksResponse, AddonVerifyResponse, RazorpayPaymentResponse } from '../types/membership'
import { showToast } from '../utils/toast'
import { useApiClient } from './useApiClient'
import { loadRazorpay, type RazorpayOptions } from './usePayment'

/**
 * Packs members can buy on their own (Spotlights, Kundli matches, super interests).
 * When the server does not offer them, the list stays empty and nothing is shown.
 */
export const useAddonPacks = () => {
  const { get } = useApiClient()
  const [packs, setPacks] = useState<AddonPack[]>([])
  const [balances, setBalances] = useState<AddonBalances>({})
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let cancelled = false
    get<AddonPacksResponse>('dashboard/addonPacks')
      .then((response) => {
        if (cancelled) return
        setPacks(response.packs || [])
        setBalances(response.balances || {})
      })
      .catch(() => !cancelled && setPacks([]))
    return () => {
      cancelled = true
    }
  }, [get, version])

  const refetch = useCallback(() => setVersion((current) => current + 1), [])

  return { packs, balances, refetch }
}

const errorText = (error: unknown, fallback: string) => (error instanceof Error && error.message.replace('API ', '')) || fallback

/** Pays for a pack through Razorpay; the server checks the payment and adds the pack. */
export const useAddonPayment = () => {
  const { post } = useApiClient()
  const [buyingId, setBuyingId] = useState<string | null>(null)

  const buy = useCallback(
    async (pack: AddonPack, onDone?: () => void) => {
      if (buyingId) return
      setBuyingId(pack._id)
      try {
        const order = await post<Record<string, never>, AddonOrderResponse>(`dashboard/addonPacks/${pack._id}/order`, {})
        await loadRazorpay()
        const options: RazorpayOptions = {
          key: order.keyId,
          amount: order.amount,
          currency: order.currency,
          name: 'Abhyasi Matrimony',
          description: pack.title,
          order_id: order.orderId,
          handler: async (payment: RazorpayPaymentResponse) => {
            try {
              const result = await post<object, AddonVerifyResponse>('dashboard/addonPacks/verify', {
                orderId: payment.razorpay_order_id,
                paymentId: payment.razorpay_payment_id,
                signature: payment.razorpay_signature,
              })
              showToast(result.message || 'Payment received. Your pack is added.', 'success')
              onDone?.()
            } catch (error) {
              showToast(errorText(error, 'We could not confirm the payment. If money was taken, please contact support.'), 'error')
            } finally {
              setBuyingId(null)
            }
          },
          theme: { color: '#c4223c' },
          modal: { ondismiss: () => setBuyingId(null) },
        }
        new window.Razorpay(options).open()
      } catch (error) {
        showToast(errorText(error, 'Could not open the payment page. Please try again.'), 'error')
        setBuyingId(null)
      }
    },
    [buyingId, post],
  )

  return { buy, buyingId }
}
