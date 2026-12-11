import type { Transaction } from '../../types/portfolio'
import TransactionRow from './TransactionRow'

export default function Activity({ transactions }: { transactions: Transaction[] }) {
  return (
    <section className="panel activity-panel">
      <div className="panel-heading">
        <div><div className="panel-kicker">EVERY STEP, IN ONE PLACE</div><h2>All activity</h2></div>
        <span className="activity-count">{transactions.length} {transactions.length === 1 ? 'entry' : 'entries'}</span>
      </div>
      {transactions.length === 0 ? (
        <div className="empty-chart activity-empty">
          <strong>No activity just yet</strong>
          <p>When you record deposits and trades, they’ll show up here.</p>
        </div>
      ) : (
        <div className="activity-list">
          {transactions.map(transaction => <TransactionRow key={transaction.id} transaction={transaction} />)}
        </div>
      )}
    </section>
  )
}
