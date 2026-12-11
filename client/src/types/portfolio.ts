export type User = { id: number; email: string; displayName: string }

export type Position = {
  symbol: string
  quantity: number
  costBasis: number
  lastPrice: number
  marketValue: number
}

export type HistoryPoint = { date: string; value: number }

export type Dashboard = {
  cashBalance: number
  investedValue: number
  totalValue: number
  totalGain: number
  positions: Position[]
  history: HistoryPoint[]
}

export type WatchlistItem = { id: number; symbol: string; companyName: string }

export type Transaction = {
  id: number
  type: string
  symbol: string | null
  quantity: number
  unitPrice: number
  amount: number
  occurredAt: string
}

export type AuthResponse = { token: string; user: User }
export type TransactionType = 'deposit' | 'withdrawal' | 'buy' | 'sell'
