import type { Transaction } from '../../types/portfolio'
import { money } from '../../utils/format'

export default function TransactionRow({ transaction }: { transaction: Transaction }) {
  const isTrade = transaction.type === 'buy' || transaction.type === 'sell'
  const cashAmount = isTrade ? transaction.quantity * transaction.unitPrice : transaction.amount
  const isPositive = transaction.type === 'deposit' || transaction.type === 'sell'
  const label = isTrade
    ? `${transaction.type === 'buy' ? 'Bought' : 'Sold'} ${transaction.symbol}`
    : transaction.type === 'deposit' ? 'Added funds' : 'Withdrew funds'

  return (
    <div className="transaction-row">
      <div className={`transaction-icon ${isPositive ? 'transaction-positive' : 'transaction-neutral'}`}>
        {isPositive ? '↙' : '↗'}
      </div>
      <div className="transaction-info">
        <strong>{label}</strong>
        <span>
          {new Date(transaction.occurredAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          {isTrade ? ` · ${transaction.quantity} shares at ${money.format(transaction.unitPrice)}` : ''}
        </span>
      </div>
      <strong className={isPositive ? 'transaction-amount positive' : 'transaction-amount'}>
        {isPositive ? '+' : '−'}{money.format(cashAmount)}
      </strong>
    </div>
  )
}
