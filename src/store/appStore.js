import { create } from 'zustand'

export const useAppStore = create((set) => ({
  sidebarOpen: true,
  sidebarCollapsed: false,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  toggleCollapse: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

  notifications: [
    { id: 1, title: 'New lawyer application', desc: 'Fatima Al-Hassan applied', time: '5 min ago', read: false },
    { id: 2, title: 'Payment requires verification', desc: 'PAY-003 needs review', time: '20 min ago', read: false },
    { id: 3, title: 'Dispute opened', desc: 'Contract CTR-002 disputed', time: '1h ago', read: true },
  ],
  markNotificationRead: (id) =>
    set((s) => ({
      notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    })),
  markAllRead: () =>
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, read: true })),
    })),
}))
