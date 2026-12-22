import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import { loginSchema, type LoginCredentials, type SessionUser } from '@/schemas/access.schema'
import * as authService from '@/services/auth.service'

export const useAuthStore = defineStore('auth', () => {
  const currentUser = ref<SessionUser | null>(null)
  const sessionChecked = ref(false)
  const isAuthenticated = computed(() => Boolean(currentUser.value))
  const canManageUsers = computed(() => currentUser.value?.role.toLowerCase() === 'admin')

  async function restoreSession() {
    if (sessionChecked.value) return currentUser.value

    try {
      currentUser.value = await authService.getCurrentUser()
    } catch {
      currentUser.value = null
    } finally {
      sessionChecked.value = true
    }

    return currentUser.value
  }

  async function login(credentials: LoginCredentials) {
    const parsed = loginSchema.parse(credentials)

    await authService.login(parsed)
    currentUser.value = await authService.getCurrentUser()
    sessionChecked.value = true
  }

  async function logout() {
    await authService.logout().catch(() => undefined)
    currentUser.value = null
    sessionChecked.value = true
  }

  return {
    currentUser,
    isAuthenticated,
    canManageUsers,
    restoreSession,
    login,
    logout,
  }
})
