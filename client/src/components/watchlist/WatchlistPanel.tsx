import { useState } from 'react'
import type { FormEvent } from 'react'
import { addWatchlistItem, deleteWatchlistItem } from '../../api/watchlistApi'
import type { WatchlistItem } from '../../types/portfolio'

type WatchlistPanelProps = {
  items: WatchlistItem[]
  onChanged: () => Promise<void>
  onError: (message: string) => void
}

export default function WatchlistPanel({ items, onChanged, onError }: WatchlistPanelProps) {
  const [expanded, setExpanded] = useState(false)
  const [busy, setBusy] = useState(false)

  async function removeItem(id: number) {
    try {
      await deleteWatchlistItem(id)
      await onChanged()
    } catch (cause) {
      onError((cause as Error).message)
    }
  }

  async function addItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const symbol = String(form.get('symbol')).trim().toUpperCase()
    const companyName = String(form.get('companyName')).trim() || symbol

    try {
      await addWatchlistItem(symbol, companyName)
      formElement.reset()
      await onChanged()
      setExpanded(false)
    } catch (cause) {
      onError((cause as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="sidebar-watchlist">
      <div className="watchlist-heading">
        <span>WATCHLIST</span>
        <span className="watchlist-count">{items.length}</span>
      </div>
      {items.length === 0 ? (
        <p className="watchlist-empty">Keep an eye on companies you like.</p>
      ) : items.map(item => (
        <div className="watchlist-item" key={item.id}>
          <span className="ticker-avatar">{item.symbol.slice(0, 1)}</span>
          <span className="watchlist-name">
            <strong>{item.symbol}</strong>
            <small>{item.companyName}</small>
          </span>
          <button
            className="remove-watch"
            aria-label={`Remove ${item.symbol} from watchlist`}
            onClick={() => removeItem(item.id)}
          >
            ×
          </button>
        </div>
      ))}
      {expanded ? (
        <form className="watchlist-form" onSubmit={addItem}>
          <input name="symbol" placeholder="Ticker (e.g. AAPL)" aria-label="Ticker symbol" maxLength={12} required />
          <input name="companyName" placeholder="Company name" aria-label="Company name (optional)" maxLength={100} />
          <div className="watchlist-form-actions">
            <button type="button" className="muted-button" onClick={() => setExpanded(false)}>Cancel</button>
            <button className="small-primary" disabled={busy}>{busy ? 'Adding...' : 'Add'}</button>
          </div>
        </form>
      ) : (
        <button className="add-watchlist" onClick={() => setExpanded(true)}>
          <span>+</span> Add a ticker
        </button>
      )}
    </div>
  )
}
