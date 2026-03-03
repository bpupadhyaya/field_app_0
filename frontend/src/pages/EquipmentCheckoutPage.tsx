import { FormEvent, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api/client'
import { CheckoutResponse, Equipment, EquipmentQuote, PaymentCapabilities, PaymentUserOption } from '../types/models'

type PaymentMethod = 'CREDIT' | 'DEBIT'

function formatMoney(cents: number) {
  return `$${(cents / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export function EquipmentCheckoutPage() {
  const { id } = useParams<{ id: string }>()
  const equipmentId = Number(id)

  const [equipment, setEquipment] = useState<Equipment | null>(null)
  const [quote, setQuote] = useState<EquipmentQuote | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [receipt, setReceipt] = useState<CheckoutResponse | null>(null)
  const [capabilities, setCapabilities] = useState<PaymentCapabilities | null>(null)
  const [onBehalfUsers, setOnBehalfUsers] = useState<PaymentUserOption[]>([])
  const [onBehalfOfUsername, setOnBehalfOfUsername] = useState('')

  const [buyerName, setBuyerName] = useState('')
  const [buyerEmail, setBuyerEmail] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CREDIT')
  const [cardNumber, setCardNumber] = useState('')
  const [expiryMonth, setExpiryMonth] = useState('')
  const [expiryYear, setExpiryYear] = useState('')
  const [cvv, setCvv] = useState('')

  useEffect(() => {
    async function load() {
      if (!Number.isFinite(equipmentId) || equipmentId <= 0) {
        setError('Invalid equipment id.')
        setLoading(false)
        return
      }
      try {
        const [equipmentData, quoteData, caps] = await Promise.all([
          api.getEquipmentById(equipmentId),
          api.getEquipmentQuote(equipmentId),
          api.getPaymentCapabilities(),
        ])
        setEquipment(equipmentData)
        setQuote(quoteData)
        setCapabilities(caps)
        if (caps.canPlaceOnBehalf) {
          const users = await api.listPaymentUsers()
          setOnBehalfUsers(users)
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load equipment checkout data')
      } finally {
        setLoading(false)
      }
    }
    load().catch(() => {
      setError('Failed to load equipment checkout data')
      setLoading(false)
    })
  }, [equipmentId])

  const totalCents = useMemo(() => (quote ? quote.unitPriceCents * quantity : 0), [quote, quantity])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!quote) return
    if (!capabilities) return
    if (!capabilities.canPlaceOnBehalf && capabilities.requesterRoles.includes('EMPLOYEE_MANAGER')) {
      setError('EMPLOYEE_MANAGER cannot place buy orders.')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      const response = await api.checkoutEquipment({
        equipmentId: quote.equipmentId,
        quantity,
        buyerName,
        buyerEmail,
        onBehalfOfUsername: capabilities.canPlaceOnBehalf && onBehalfOfUsername ? onBehalfOfUsername : undefined,
        paymentMethod,
        cardNumber,
        expiryMonth,
        expiryYear,
        cvv,
      })
      setReceipt(response)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment failed')
      setReceipt(null)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <section>
        <h1>Checkout</h1>
        <p>Loading equipment and payment details...</p>
      </section>
    )
  }

  if (error && !quote) {
    return (
      <section>
        <h1>Checkout</h1>
        <p className="error">{error}</p>
        <Link to="/equipments/list">Back to Equipment List</Link>
      </section>
    )
  }

  return (
    <section>
      <h1>Equipment Checkout</h1>
      {equipment && quote && (
        <div className="card summary-grid">
          <div>
            <h3>Equipment</h3>
            <p><strong>{equipment.name}</strong> ({equipment.assetTag})</p>
            <p>Type: {equipment.type}</p>
            <p>Status: {equipment.status}</p>
          </div>
          <div>
            <h3>Pricing</h3>
            <p>Unit Price: <strong>{formatMoney(quote.unitPriceCents)}</strong></p>
            <p>Total: <strong>{formatMoney(totalCents)}</strong></p>
            {capabilities && <p>Requester: <strong>{capabilities.requesterUsername}</strong></p>}
          </div>
        </div>
      )}

      <form className="card checkout-form" onSubmit={onSubmit}>
        <h3>Buyer Details</h3>
        <div className="grid-2">
          <label>
            Full Name
            <input value={buyerName} onChange={(e) => setBuyerName(e.target.value)} required />
          </label>
          <label>
            Email
            <input type="email" value={buyerEmail} onChange={(e) => setBuyerEmail(e.target.value)} required />
          </label>
          <label>
            Quantity
            <input
              type="number"
              min={1}
              max={10}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Math.min(10, Number(e.target.value) || 1)))}
              required
            />
          </label>
          <label>
            Payment Method
            <select className="select-dark" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}>
              <option value="CREDIT">Credit Card</option>
              <option value="DEBIT">Debit Card</option>
            </select>
          </label>
        </div>

        {capabilities?.canPlaceOnBehalf && (
          <>
            <h3>Place Order On Behalf Of</h3>
            <div className="grid-2">
              <label>
                Target Registered User
                <select
                  className="select-dark"
                  value={onBehalfOfUsername}
                  onChange={(e) => setOnBehalfOfUsername(e.target.value)}
                >
                  <option value="">Self ({capabilities.requesterUsername})</option>
                  {onBehalfUsers
                    .filter((u) => u.username !== capabilities.requesterUsername)
                    .map((u) => (
                      <option key={u.userId} value={u.username}>
                        {u.username} ({u.email})
                      </option>
                    ))}
                </select>
              </label>
            </div>
          </>
        )}

        {capabilities && capabilities.requesterRoles.includes('EMPLOYEE_MANAGER') && !capabilities.canPlaceOnBehalf && (
          <p className="error">EMPLOYEE_MANAGER role is not allowed to place buy orders.</p>
        )}

        <h3>Card Details</h3>
        <div className="grid-2">
          <label>
            Card Number
            <input value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} placeholder="4111 1111 1111 1111" required />
          </label>
          <label>
            CVV
            <input value={cvv} onChange={(e) => setCvv(e.target.value)} placeholder="123" required />
          </label>
          <label>
            Expiry Month (MM)
            <input value={expiryMonth} onChange={(e) => setExpiryMonth(e.target.value)} placeholder="12" required />
          </label>
          <label>
            Expiry Year (YY or YYYY)
            <input value={expiryYear} onChange={(e) => setExpiryYear(e.target.value)} placeholder="2030" required />
          </label>
        </div>

        {error && <p className="error">{error}</p>}

        <div className="search-row">
          <button type="submit" disabled={submitting}>
            {submitting ? 'Processing...' : `Pay ${formatMoney(totalCents)}`}
          </button>
          <Link to="/equipments/list" className="buy-link">
            Cancel
          </Link>
        </div>
      </form>

      {receipt && (
        <div className="card receipt">
          <h3>Payment Successful</h3>
          <p>Order #{receipt.orderId} | Ref: <strong>{receipt.transactionRef}</strong></p>
          <p>Amount: <strong>{formatMoney(receipt.totalPriceCents)}</strong> ({receipt.quantity} x {formatMoney(receipt.unitPriceCents)})</p>
          <p>Method: {receipt.paymentMethod} {receipt.cardBrand} ****{receipt.cardLast4}</p>
          <p>Buyer: {receipt.buyerName} ({receipt.buyerEmail})</p>
        </div>
      )}
    </section>
  )
}
