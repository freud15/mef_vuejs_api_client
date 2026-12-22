import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import type { User, UserUpdate } from '@/schemas/users.schema'
import { ApiError } from '@/services/http'
import * as usersService from '@/services/users.service'

const PAGE_SIZE = 10
const MIN_LOADING_MS = 500

export const useUsersStore = defineStore('users', () => {
  const users = ref<User[]>([])
  const isLoading = ref(false)
  const error = ref('')
  const page = ref(1)
  const limit = ref(PAGE_SIZE)
  const total = ref(0)
  const searchNpi = ref('')

  const isSearching = computed(() => searchNpi.value !== '')
  const totalPages = computed(() => Math.max(1, Math.ceil(total.value / limit.value)))

  let activeRequest = 0

  async function waitForMinimumDuration(startedAt: number) {
    const remaining = MIN_LOADING_MS - (Date.now() - startedAt)

    if (remaining > 0) {
      await new Promise((resolve) => window.setTimeout(resolve, remaining))
    }
  }

  async function fetchUsers() {
    const requestId = ++activeRequest
    const startedAt = Date.now()
    isLoading.value = true
    error.value = ''

    try {
      const result = await usersService.listUsers({
        page: page.value,
        limit: limit.value,
      })

      if (requestId !== activeRequest) return

      users.value = result.data
      total.value = result.total
      page.value = result.page
      limit.value = result.limit
    } catch (caught) {
      if (requestId !== activeRequest) return

      error.value =
        caught instanceof Error ? caught.message : 'Impossible de charger les utilisateurs.'
      throw caught
    } finally {
      if (requestId === activeRequest) {
        await waitForMinimumDuration(startedAt)
        if (requestId === activeRequest) isLoading.value = false
      }
    }
  }

  async function setPage(target: number) {
    const next = Math.min(Math.max(target, 1), totalPages.value)
    if (next === page.value) return
    page.value = next
    await fetchUsers()
  }

  async function searchByNpi(value: string) {
    const npi = value.trim()

    if (!npi) {
      await clearSearch()
      return
    }

    const requestId = ++activeRequest
    const startedAt = Date.now()
    isLoading.value = true
    error.value = ''

    try {
      const user = await usersService.getUserByNpi(npi)

      if (requestId !== activeRequest) return

      searchNpi.value = npi
      users.value = [user]
      total.value = 1
      page.value = 1
    } catch (caught) {
      if (requestId !== activeRequest) return

      if (caught instanceof ApiError && caught.status === 404) {
        searchNpi.value = npi
        users.value = []
        total.value = 0
        page.value = 1
        return
      }

      error.value = caught instanceof Error ? caught.message : 'La recherche n’a pas pu aboutir.'
      throw caught
    } finally {
      if (requestId === activeRequest) {
        await waitForMinimumDuration(startedAt)
        if (requestId === activeRequest) isLoading.value = false
      }
    }
  }

  async function clearSearch() {
    if (!searchNpi.value) return
    searchNpi.value = ''
    page.value = 1
    await fetchUsers()
  }

  async function createUser(input: User) {
    const created = await usersService.createUser(input)
    searchNpi.value = ''
    page.value = 1
    await fetchUsers()
    return created
  }

  async function updateUser(npi: number, input: UserUpdate) {
    const updated = await usersService.updateUser(npi, input)
    users.value = users.value.map((user) => (user.npi === npi ? updated : user))
    return updated
  }

  async function deleteUser(npi: number) {
    await usersService.deleteUser(npi)

    if (searchNpi.value) {
      searchNpi.value = ''
      page.value = 1
      await fetchUsers()
      return
    }

    users.value = users.value.filter((user) => user.npi !== npi)
    total.value = Math.max(0, total.value - 1)

    if (!users.value.length && page.value > 1) {
      page.value -= 1
      await fetchUsers()
    }
  }

  return {
    users,
    isLoading,
    error,
    page,
    totalPages,
    searchNpi,
    isSearching,
    fetchUsers,
    setPage,
    searchByNpi,
    clearSearch,
    createUser,
    updateUser,
    deleteUser,
  }
})
