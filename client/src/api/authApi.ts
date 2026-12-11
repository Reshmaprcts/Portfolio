import { apiRequest } from './apiClient'
import type { AuthResponse } from '../types/portfolio'

export type SignupDetails = { email: string; password: string; displayName: string }
export type LoginDetails = { email: string; password: string }

export function signUp(details: SignupDetails) {
  return apiRequest<AuthResponse>('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify(details),
  })
}

export function signIn(details: LoginDetails) {
  return apiRequest<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(details),
  })
}
