import { LeaseData } from './types';

const STORAGE_KEY = 'lb_leases';

export function saveLeaseToStorage(lease: LeaseData): void {
  const leases = getAllLeases();
  const existingIndex = leases.findIndex(l => l.id === lease.id);
  if (existingIndex >= 0) {
    leases[existingIndex] = { ...lease, updatedAt: new Date().toISOString() };
  } else {
    leases.push(lease);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(leases));
}

export function getAllLeases(): LeaseData[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function getLeaseById(id: string): LeaseData | null {
  const leases = getAllLeases();
  return leases.find(l => l.id === id) || null;
}

export function deleteLeaseFromStorage(id: string): void {
  const leases = getAllLeases().filter(l => l.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(leases));
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
}
