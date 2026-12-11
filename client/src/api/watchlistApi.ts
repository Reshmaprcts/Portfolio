import { apiRequest } from './apiClient'
import type { WatchlistItem } from '../types/portfolio'

export function getWatchlist() {
  return apiRequest<WatchlistItem[]>('/api/watchlist')
}

export function addWatchlistItem(symbol: string, companyName: string) {
  return apiRequest<WatchlistItem>('/api/watchlist', {
    method: 'POST',
    body: JSON.stringify({ symbol, companyName }),
  })
}

export function deleteWatchlistItem(id: number) {
  return apiRequest<void>(`/api/watchlist/${id}`, { method: 'DELETE' })
}
