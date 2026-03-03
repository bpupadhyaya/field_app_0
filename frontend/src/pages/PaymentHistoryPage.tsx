import { useEffect, useMemo, useState } from 'react'
import { api } from '../api/client'
import { PaymentCapabilities, PaymentHistoryItem } from '../types/models'

function formatMoney(cents: number) {
  return `$${(cents / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export function PaymentHistoryPage() {
  const [caps, setCaps] = useState<PaymentCapabilities | null>(null)
  const [selectedBuyer, setSelectedBuyer] = useState('')
  const [buyerOptions, setBuyerOptions] = useState<string[]>([])
  const [purchaseHistory, setPurchaseHistory] = useState<PaymentHistoryItem[]>([])
  const [paymentHistory, setPaymentHistory] = useState<PaymentHistoryItem[]>([])
  const [error, setError] = useState('')

  async function loadHistory(filterBuyer = '') {
    const data = await api.getPaymentHistory(filterBuyer || undefined)
    setPurchaseHistory(data.purchaseHistory)
    setPaymentHistory(data.paymentHistory)
  }

  useEffect(() => {
    async function init() {
      try {
        const capabilities = await api.getPaymentCapabilities()
        setCaps(capabilities)
        if (capabilities.canPlaceOnBehalf) {
          const users = await api.listPaymentUsers()
          const names = users.map((u) => u.username)
          setBuyerOptions(names)
        }
        await loadHistory()
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load history')
      }
    }
    init().catch(() => setError('Failed to load history'))
  }, [])

  const title = useMemo(() => {
    if (!caps) return 'Payment History'
    if (caps.canPlaceOnBehalf) return 'Payment & Purchase History (All Users)'
    return `Payment & Purchase History (${caps.requesterUsername})`
  }, [caps])

  async function applyFilter() {
    try {
      setError('')
      await loadHistory(selectedBuyer)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to filter history')
    }
  }

  return (
    <section>
      <h1>{title}</h1>
      {caps?.canPlaceOnBehalf && (
        <div className="search-row">
          <select className="select-dark" value={selectedBuyer} onChange={(e) => setSelectedBuyer(e.target.value)}>
            <option value="">All buyers</option>
            {buyerOptions.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
          <button onClick={applyFilter}>Apply</button>
        </div>
      )}
      {error && <p className="error">{error}</p>}

      <h2>Purchase History</h2>
      <table>
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Buyer</th>
            <th>Equipment</th>
            <th>Qty</th>
            <th>Unit Price</th>
            <th>Total</th>
            <th>Ordered By</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {purchaseHistory.map((row) => (
            <tr key={`purchase-${row.orderId}`}>
              <td className="num">{row.orderId}</td>
              <td>{row.buyerUsername}</td>
              <td>{row.equipmentName} ({row.equipmentAssetTag})</td>
              <td className="num">{row.quantity}</td>
              <td className="num">{formatMoney(row.unitPriceCents)}</td>
              <td className="num">{formatMoney(row.totalPriceCents)}</td>
              <td>{row.createdByUsername}</td>
              <td>{new Date(row.createdAt).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2 style={{ marginTop: '14px' }}>Payment History</h2>
      <table>
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Transaction Ref</th>
            <th>Status</th>
            <th>Method</th>
            <th>Card</th>
            <th>Buyer</th>
            <th>Amount</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {paymentHistory.map((row) => (
            <tr key={`payment-${row.orderId}`}>
              <td className="num">{row.orderId}</td>
              <td>{row.transactionRef}</td>
              <td><span className="status-pill status-up">{row.status}</span></td>
              <td>{row.paymentMethod}</td>
              <td>{row.cardBrand} ****{row.cardLast4}</td>
              <td>{row.buyerUsername}</td>
              <td className="num">{formatMoney(row.totalPriceCents)}</td>
              <td>{new Date(row.createdAt).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
