import { useState } from 'react'
import type { FormEvent } from 'react'
import { createTransaction } from '../../api/portfolioApi'
import type { TransactionType } from '../../types/portfolio'

type TransactionDialogProps = {
  onClose: () => void
  onSaved: () => Promise<void>
  onError: (message: string) => void
}

export default function TransactionDialog({ onClose, onSaved, onError }: TransactionDialogProps) {
  const [type, setType] = useState<TransactionType>('buy')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    onError('')
    const form = new FormData(event.currentTarget)
    const transaction: Record<string, string | number> = { type }

    if (type === 'deposit' || type === 'withdrawal') {
      transaction.amount = Number(form.get('amount'))
    } else {
      transaction.symbol = String(form.get('symbol')).trim().toUpperCase()
      transaction.quantity = Number(form.get('quantity'))
      transaction.unitPrice = Number(form.get('unitPrice'))
    }

    try {
      await createTransaction(transaction)
      await onSaved()
    } catch (cause) {
      onError((cause as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>
      <section className="transaction-modal" role="dialog" aria-modal="true" aria-labelledby="transaction-title">
        <div className="modal-heading">
          <div><div className="panel-kicker">KEEP YOUR RECORDS UP TO DATE</div><h2 id="transaction-title">Add a transaction</h2></div>
          <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
        </div>
        <div className="transaction-tabs" role="tablist" aria-label="Transaction type">
          {(['buy', 'sell', 'deposit', 'withdrawal'] as TransactionType[]).map(option => (
            <button
              key={option}
              role="tab"
              aria-selected={type === option}
              className={type === option ? 'transaction-tab selected' : 'transaction-tab'}
              onClick={() => setType(option)}
            >
              {option === 'buy' ? 'Buy' : option === 'sell' ? 'Sell' : option === 'deposit' ? 'Add cash' : 'Withdraw'}
            </button>
          ))}
        </div>
        <form className="transaction-form" onSubmit={submit}>
          {type === 'deposit' || type === 'withdrawal' ? (
            <label>
              Amount
              <div className="input-with-prefix">
                <span>$</span>
                <input name="amount" type="number" step="0.01" min="0.01" placeholder="0.00" required autoFocus />
              </div>
            </label>
          ) : (
            <>
              <label>Ticker symbol<input name="symbol" placeholder="e.g. AAPL" maxLength={12} required autoFocus /></label>
              <div className="form-row">
                <label>Shares<input name="quantity" type="number" step="0.0001" min="0.0001" placeholder="0" required /></label>
                <label>
                  Price per share
                  <div className="input-with-prefix">
                    <span>$</span>
                    <input name="unitPrice" type="number" step="0.01" min="0.01" placeholder="0.00" required />
                  </div>
                </label>
              </div>
            </>
          )}
          <p className="modal-hint">
            {type === 'buy' || type === 'sell'
              ? 'The recorded price is used to estimate your portfolio value.'
              : 'Cash movements update your available balance.'}
          </p>
          <div className="modal-actions">
            <button type="button" className="button button-secondary" onClick={onClose}>Cancel</button>
            <button className="button button-primary" disabled={busy}>
              {busy ? 'Saving...' : 'Save transaction'} <span>→</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
