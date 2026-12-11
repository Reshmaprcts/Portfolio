import { apiRequest } from './apiClient'
import type { Dashboard, Transaction } from '../types/portfolio'

export function getDashboard() {
  return apiRequest<Dashboard>('/api/dashboard')
}

export function getTransactions() {
  return apiRequest<Transaction[]>('/api/transactions')
}

export function createTransaction(transaction: Record<string, string | number>) {
  return apiRequest<Transaction>('/api/transactions', {
    method: 'POST',
    body: JSON.stringify(transaction),
  })
}
