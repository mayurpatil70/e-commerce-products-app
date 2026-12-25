import { api } from './api.js'
import { SITE } from './site.js'

let loading
function loadRazorpay() {
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = resolve
    script.onerror = () => {
      loading = undefined
      script.remove()
      reject(new Error('The payment window could not load. Check your connection and try again.'))
    }
    document.head.append(script)
  })
  return loading
}

/** Opens the payment window for an order or booking. Resolves to true when paid, false when closed. */
export async function pay(reference, email) {
  const [details] = await Promise.all([api.post(`/payments/start/${reference}`), loadRazorpay()])
  return new Promise((resolve, reject) => {
    const checkout = new window.Razorpay({
      key: details.keyId,
      order_id: details.razorpayOrderId,
      amount: details.amount,
      currency: 'INR',
      name: SITE.name,
      description: reference,
      timeout: details.timeout,
      prefill: { name: details.name, contact: `+91${details.phone}`, email },
      theme: { color: '#1a1a1a' },
      handler: (r) => {
        api.post('/payments/verify', {
          razorpayOrderId: r.razorpay_order_id,
          razorpayPaymentId: r.razorpay_payment_id,
          razorpaySignature: r.razorpay_signature,
        }).then(() => resolve(true), reject)
      },
      modal: { ondismiss: () => resolve(false) },
    })
    checkout.open()
  })
}
