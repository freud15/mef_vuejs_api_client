<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import AppHeader from '@/components/AppHeader.vue'
import BaseModal from '@/components/BaseModal.vue'
import PaginationBar from '@/components/PaginationBar.vue'
import UserFormModal from '@/components/UserFormModal.vue'
import UserTable from '@/components/UserTable.vue'
import type { User, UserUpdate } from '@/schemas/users.schema'
import { useAuthStore } from '@/stores/auth'
import { useUsersStore } from '@/stores/users'

const auth = useAuthStore()
const usersStore = useUsersStore()
const router = useRouter()

const search = ref('')
const formOpen = ref(false)
const editingUser = ref<User | null>(null)
const deletingUser = ref<User | null>(null)
const saving = ref(false)
const deleting = ref(false)
const formError = ref('')
const deleteError = ref('')
const notice = ref<{ tone: 'success' | 'error'; message: string } | null>(null)

let noticeTimer: number | undefined

function changePage(target: number) {
  usersStore.setPage(target).catch(() => {})
}

function submitSearch() {
  if (search.value.trim() === usersStore.searchNpi) return
  usersStore.searchByNpi(search.value).catch(() => {})
}

function showNotice(tone: 'success' | 'error', message: string) {
  notice.value = { tone, message }

  if (noticeTimer) window.clearTimeout(noticeTimer)
  noticeTimer = window.setTimeout(() => {
    notice.value = null
  }, 4500)
}

function openCreate() {
  if (!auth.canManageUsers) return
  editingUser.value = null
  formError.value = ''
  formOpen.value = true
}

function openEdit(user: User) {
  if (!auth.canManageUsers) return
  editingUser.value = user
  formError.value = ''
  formOpen.value = true
}

function closeForm() {
  if (saving.value) return
  formOpen.value = false
  editingUser.value = null
  formError.value = ''
}

async function submitForm(payload: User) {
  saving.value = true
  formError.value = ''
  const target = editingUser.value

  try {
    if (target) {
      const changes: UserUpdate = {}

      if (payload.nom !== target.nom) changes.nom = payload.nom
      if (payload.prenom !== target.prenom) changes.prenom = payload.prenom
      if (payload.numeroPiece !== target.numeroPiece) changes.numeroPiece = payload.numeroPiece
      if (payload.email !== target.email) changes.email = payload.email

      if (!Object.keys(changes).length) {
        formOpen.value = false
        editingUser.value = null
        return
      }

      await usersStore.updateUser(target.npi, changes)
      showNotice('success', 'Le profil a été mis à jour.')
    } else {
      await usersStore.createUser(payload)
      search.value = ''
      showNotice('success', 'L’utilisateur a été ajouté.')
    }

    formOpen.value = false
    editingUser.value = null
  } catch (caught) {
    formError.value =
      caught instanceof Error ? caught.message : 'L’enregistrement n’a pas pu aboutir.'
  } finally {
    saving.value = false
  }
}

function askDelete(user: User) {
  if (!auth.canManageUsers) return
  deletingUser.value = user
  deleteError.value = ''
}

function closeDelete() {
  if (deleting.value) return
  deletingUser.value = null
  deleteError.value = ''
}

async function confirmDelete() {
  const target = deletingUser.value
  if (!target) return

  deleting.value = true
  deleteError.value = ''

  try {
    await usersStore.deleteUser(target.npi)
    deletingUser.value = null
    search.value = ''
    showNotice('success', 'L’utilisateur a été supprimé.')
  } catch (caught) {
    deleteError.value =
      caught instanceof Error ? caught.message : 'La suppression n’a pas pu aboutir.'
  } finally {
    deleting.value = false
  }
}

function clearSearch() {
  search.value = ''
  usersStore.clearSearch().catch(() => {})
}

async function loadUsers() {
  search.value = ''

  try {
    if (usersStore.isSearching) {
      await usersStore.clearSearch()
    } else {
      await usersStore.fetchUsers()
    }
  } catch {
    showNotice('error', 'Les utilisateurs n’ont pas pu être chargés.')
  }
}

async function handleLogout() {
  await auth.logout()
  await router.replace({ name: 'login' })
}

onMounted(loadUsers)

onUnmounted(() => {
  if (noticeTimer) window.clearTimeout(noticeTimer)
})
</script>

<template>
  <div class="min-h-screen bg-[#f4f8f5]">
    <AppHeader :user="auth.currentUser" @logout="handleLogout" />

    <main class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div class="flex items-center gap-3">
        <h1 class="font-display text-3xl font-semibold tracking-tight text-emerald-950 sm:text-4xl">
          Utilisateurs
        </h1>
        <span
          v-if="usersStore.isLoading"
          class="inline-flex text-emerald-600"
          role="status"
          aria-live="polite"
        >
          <svg class="size-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle
              cx="12"
              cy="12"
              r="9"
              stroke="currentColor"
              stroke-opacity="0.2"
              stroke-width="3"
            />
            <path
              d="M21 12a9 9 0 0 0-9-9"
              stroke="currentColor"
              stroke-width="3"
              stroke-linecap="round"
            />
          </svg>
          <span class="sr-only">Chargement…</span>
        </span>
      </div>

      <div
        v-if="notice"
        class="mt-6 flex items-start justify-between gap-4 rounded-lg border px-4 py-3 text-sm"
        :class="
          notice.tone === 'success'
            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
            : 'border-amber-200 bg-amber-50 text-amber-800'
        "
      >
        <p>{{ notice.message }}</p>
        <button
          type="button"
          class="shrink-0 rounded-md px-2 text-xs font-semibold opacity-70 transition hover:opacity-100"
          @click="notice = null"
        >
          Fermer
        </button>
      </div>

      <div
        v-if="usersStore.error"
        class="mt-6 flex flex-col gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 sm:flex-row sm:items-center sm:justify-between"
      >
        <p>{{ usersStore.error }}</p>
        <button
          type="button"
          class="inline-flex items-center justify-center rounded-md border border-amber-300 bg-white px-4 py-2 text-xs font-semibold text-amber-800 transition hover:bg-amber-100"
          @click="loadUsers"
        >
          Réessayer
        </button>
      </div>

      <section
        class="mt-6 overflow-hidden rounded-xl border border-emerald-100 bg-white shadow-sm shadow-emerald-950/5"
      >
        <div
          class="flex flex-col gap-3 border-b border-emerald-100/80 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
        >
          <form class="flex w-full gap-2 sm:max-w-md" @submit.prevent="submitSearch">
            <div class="relative w-full">
              <svg
                class="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-emerald-600/60"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" stroke-linecap="round" />
              </svg>
              <input
                v-model="search"
                type="search"
                aria-label="Rechercher un utilisateur par NPI"
                class="w-full rounded-md border border-emerald-200 bg-emerald-50/40 py-2.5 pl-10 pr-10 text-sm text-emerald-950 outline-none transition placeholder:text-emerald-700/40 focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-100 [&::-webkit-search-cancel-button]:appearance-none"
                placeholder="Rechercher par NPI…"
              />
              <button
                v-if="search"
                type="button"
                class="absolute right-2.5 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-md text-emerald-700/60 transition hover:bg-emerald-100 hover:text-emerald-900"
                aria-label="Effacer la recherche"
                @click="clearSearch"
              >
                <svg
                  class="size-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path d="M6 6l12 12M18 6L6 18" stroke-linecap="round" />
                </svg>
              </button>
            </div>
            <button
              type="submit"
              class="shrink-0 rounded-md border border-emerald-200 bg-emerald-50 px-4 text-sm font-semibold text-emerald-950 transition hover:border-emerald-700 hover:bg-emerald-700 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
              :disabled="usersStore.isLoading"
            >
              Rechercher
            </button>
          </form>

          <button
            type="button"
            class="inline-flex items-center justify-center gap-2 rounded-md bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-emerald-900/10 transition hover:bg-emerald-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 disabled:cursor-not-allowed disabled:hover:bg-emerald-700"
            :disabled="!auth.canManageUsers"
            :title="auth.canManageUsers ? undefined : 'Action réservée aux administrateurs'"
            @click="openCreate"
          >
            <svg
              class="size-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M12 5v14M5 12h14" stroke-linecap="round" />
            </svg>
            Ajouter un utilisateur
          </button>
        </div>

        <UserTable
          :users="usersStore.users"
          :is-loading="usersStore.isLoading"
          :query="usersStore.searchNpi"
          :can-manage="auth.canManageUsers"
          @edit="openEdit"
          @delete="askDelete"
        />

        <PaginationBar
          v-if="!usersStore.isSearching && usersStore.totalPages > 1"
          :page="usersStore.page"
          :total-pages="usersStore.totalPages"
          :busy="usersStore.isLoading"
          @change="changePage"
        />
      </section>
    </main>

    <UserFormModal
      v-if="formOpen"
      :key="editingUser?.npi ?? 'new'"
      :user="editingUser"
      :saving="saving"
      :error="formError"
      @close="closeForm"
      @submit="submitForm"
    />

    <BaseModal
      v-if="deletingUser"
      title="Supprimer cet utilisateur ?"
      description="Cette action est définitive et ne pourra pas être annulée."
      max-width="sm"
      @close="closeDelete"
    >
      <div
        class="flex items-start gap-3 rounded-lg border border-emerald-100 bg-emerald-50/60 p-4"
      >
        <div
          class="grid size-10 shrink-0 place-items-center rounded-md bg-white text-emerald-700"
        >
          <svg
            class="size-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
          >
            <path d="M12 9v5M12 17h.01" stroke-linecap="round" />
            <path
              d="M10.3 4.3a2 2 0 0 1 3.4 0l7 12A2 2 0 0 1 19 19H5a2 2 0 0 1-1.7-2.7l7-12Z"
              stroke-linejoin="round"
            />
          </svg>
        </div>
        <div class="min-w-0">
          <p class="text-sm font-semibold text-emerald-950">
            {{ deletingUser.prenom }} {{ deletingUser.nom }}
          </p>
          <p class="mt-1 text-sm text-emerald-700/70">
            NPI {{ deletingUser.npi }}
            <span v-if="deletingUser.email"> · {{ deletingUser.email }}</span>
          </p>
        </div>
      </div>

      <p
        v-if="deleteError"
        class="mt-4 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
      >
        {{ deleteError }}
      </p>

      <template #footer>
        <button
          type="button"
          class="inline-flex items-center justify-center rounded-md border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-sm font-semibold text-emerald-950 transition hover:border-emerald-700 hover:bg-emerald-700 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          :disabled="deleting"
          @click="closeDelete"
        >
          Annuler
        </button>
        <button
          type="button"
          class="inline-flex items-center justify-center rounded-md bg-emerald-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-emerald-950/10 transition hover:bg-emerald-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
          :disabled="deleting"
          @click="confirmDelete"
        >
          {{ deleting ? 'Suppression…' : 'Supprimer' }}
        </button>
      </template>
    </BaseModal>
  </div>
</template>
