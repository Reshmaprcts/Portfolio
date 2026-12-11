import { useMemo } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { Dashboard, Transaction } from '../../types/portfolio'
import { money } from '../../utils/format'
import TransactionRow from '../activity/TransactionRow'

const allocationColors = ['#8470ff', '#50c7a6', '#f4ad62', '#ea7794', '#61a9e8']

type OverviewProps = {
  dashboard: Dashboard
  transactions: Transaction[]
  onShowActivity: () => void
  onAddTransaction: () => void
}

export default function Overview({
  dashboard,
  transactions,
  onShowActivity,
  onAddTransaction,
}: OverviewProps) {
  const chartData = useMemo(() => dashboard.history.map(point => ({
    ...point,
    label: new Date(point.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
  })), [dashboard.history])
  const holdings = dashboard.positions.map(position => ({
    name: position.symbol,
    value: position.marketValue,
  })).filter(item => item.value > 0)
  const invested = holdings.reduce((sum, item) => sum + item.value, 0)
  const allocation = [...holdings, ...(dashboard.cashBalance > 0
    ? [{ name: 'Cash', value: dashboard.cashBalance }]
    : [])]
  const gainIsPositive = dashboard.totalGain >= 0

  return (
    <>
      <section className="summary-grid" aria-label="Portfolio summary">
        <article className="summary-card total-card">
          <div className="card-label">
            TOTAL PORTFOLIO VALUE
            <span className="info-dot" title="Uses the latest price you recorded for each stock.">i</span>
          </div>
          <div className="summary-value">{money.format(dashboard.totalValue)}</div>
          <div className={gainIsPositive ? 'change positive' : 'change negative'}>
            <span>{gainIsPositive ? '↗' : '↘'}</span>
            {money.format(Math.abs(dashboard.totalGain))}
            <span className="change-caption">vs. net contributions</span>
          </div>
          <div className="total-card-orbit orbit-a" />
          <div className="total-card-orbit orbit-b" />
        </article>
        <article className="summary-card">
          <div className="card-label">CASH BALANCE</div>
          <div className="summary-value">{money.format(dashboard.cashBalance)}</div>
          <div className="card-footnote"><span className="mini-icon cash-icon">$</span> Ready when you are</div>
        </article>
        <article className="summary-card">
          <div className="card-label">INVESTED</div>
          <div className="summary-value">{money.format(dashboard.investedValue)}</div>
          <div className="card-footnote">
            <span className="mini-icon holdings-icon">◈</span>
            Across {dashboard.positions.length} {dashboard.positions.length === 1 ? 'holding' : 'holdings'}
          </div>
        </article>
      </section>

      <section className="charts-grid">
        <article className="panel performance-panel">
          <div className="panel-heading">
            <div><div className="panel-kicker">THE BIG PICTURE</div><h2>Portfolio value</h2></div>
            <div className="chart-period">ALL TIME <span>⌄</span></div>
          </div>
          {chartData.length > 1 ? (
            <div className="performance-chart">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 16, right: 12, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="valueGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8470ff" stopOpacity={0.25} />
                      <stop offset="100%" stopColor="#8470ff" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#eeedf3" vertical={false} />
                  <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#9996a8', fontSize: 11 }} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    width={58}
                    tick={{ fill: '#9996a8', fontSize: 11 }}
                    tickFormatter={value => `$${Number(value).toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
                  />
                  <Tooltip
                    formatter={value => [money.format(Number(value)), 'Portfolio']}
                    labelStyle={{ color: '#383449', fontWeight: 700 }}
                    contentStyle={{ border: '1px solid #eeedf3', borderRadius: 10, boxShadow: '0 8px 24px #29204414' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#8470ff"
                    strokeWidth={2.5}
                    fill="url(#valueGradient)"
                    activeDot={{ r: 5, fill: '#8470ff', strokeWidth: 3, stroke: '#fff' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="empty-chart">
              <div className="empty-chart-art"><span>↗</span></div>
              <strong>Your story starts here</strong>
              <p>Record a deposit or your first trade to see your portfolio take shape.</p>
              <button className="text-button" onClick={onAddTransaction}>Record your first transaction <span>→</span></button>
            </div>
          )}
          <div className="chart-note">Values are based on your recorded transactions and prices.</div>
        </article>

        <article className="panel allocation-panel">
          <div className="panel-heading">
            <div><div className="panel-kicker">WHERE IT'S AT</div><h2>Allocation</h2></div>
            <span className="more-button" aria-hidden="true">···</span>
          </div>
          {allocation.length > 0 ? (
            <>
              <div className="donut-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={allocation}
                      dataKey="value"
                      nameKey="name"
                      innerRadius="69%"
                      outerRadius="92%"
                      paddingAngle={4}
                      stroke="none"
                    >
                      {allocation.map((item, index) => (
                        <Cell key={item.name} fill={item.name === 'Cash' ? '#d9d6e2' : allocationColors[index % allocationColors.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={value => money.format(Number(value))} contentStyle={{ border: '1px solid #eeedf3', borderRadius: 10 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="donut-center">
                  <strong>{money.format(invested)}</strong>
                  <span>IN STOCKS</span>
                </div>
              </div>
              <div className="allocation-legend">
                {allocation.slice(0, 4).map((item, index) => (
                  <div className="legend-row" key={item.name}>
                    <span className="legend-name">
                      <i style={{ background: item.name === 'Cash' ? '#d9d6e2' : allocationColors[index % allocationColors.length] }} />
                      {item.name}
                    </span>
                    <span>{dashboard.totalValue > 0 ? `${Math.round(item.value / dashboard.totalValue * 100)}%` : '0%'}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="allocation-empty">
              <span className="empty-ring">◌</span>
              <p>Add cash or record a trade to see your allocation.</p>
            </div>
          )}
        </article>
      </section>

      <section className="panel holdings-panel">
        <div className="panel-heading holdings-heading">
          <div><div className="panel-kicker">THE DETAILS</div><h2>Your holdings</h2></div>
          <button className="text-button" onClick={onShowActivity}>See activity <span>→</span></button>
        </div>
        {dashboard.positions.length === 0 ? (
          <div className="empty-holdings">No stock holdings yet. Once you record a buy, your holdings will show up here.</div>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr><th>ASSET</th><th>SHARES</th><th>AVG. COST</th><th>LAST RECORDED</th><th>MARKET VALUE</th></tr>
              </thead>
              <tbody>
                {dashboard.positions.map(position => (
                  <tr key={position.symbol}>
                    <td><span className="asset-symbol">{position.symbol.slice(0, 1)}</span><strong>{position.symbol}</strong></td>
                    <td>{position.quantity.toLocaleString('en-US', { maximumFractionDigits: 4 })}</td>
                    <td>{money.format(position.costBasis / position.quantity)}</td>
                    <td>{money.format(position.lastPrice)}</td>
                    <td className="value-cell">{money.format(position.marketValue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="panel recent-panel">
        <div className="panel-heading recent-heading">
          <div><div className="panel-kicker">A QUICK RECAP</div><h2>Recent activity</h2></div>
          <button className="text-button" onClick={onShowActivity}>View all <span>→</span></button>
        </div>
        {transactions.length === 0 ? (
          <div className="empty-holdings">Your deposits and trades will appear here.</div>
        ) : (
          <div className="recent-list">
            {transactions.slice(0, 4).map(transaction => (
              <TransactionRow key={transaction.id} transaction={transaction} />
            ))}
          </div>
        )}
      </section>
    </>
  )
}
