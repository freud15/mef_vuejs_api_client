<script setup lang="ts">
import type { User } from '@/schemas/users.schema'

defineProps<{
  users: User[]
  isLoading: boolean
  query: string
  canManage: boolean
}>()

const emit = defineEmits<{ edit: [user: User]; delete: [user: User] }>()
</script>

<template>
  <div class="overflow-x-auto">
    <table class="min-w-full text-left">
      <thead>
        <tr class="border-b border-emerald-100 bg-emerald-50/60 text-[11px] uppercase tracking-[0.12em] text-emerald-700/70">
          <th scope="col" class="px-5 py-3 font-semibold sm:px-6">Utilisateur</th>
          <th scope="col" class="px-5 py-3 font-semibold sm:px-6">NPI</th>
          <th scope="col" class="px-5 py-3 font-semibold sm:px-6">Pièce</th>
          <th scope="col" class="px-5 py-3 font-semibold sm:px-6">Email</th>
          <th scope="col" class="px-5 py-3 text-right font-semibold sm:px-6">Actions</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-emerald-100/70">
        <template v-if="isLoading">
          <tr v-for="index in 5" :key="`skeleton-${index}`">
            <td class="px-5 py-4 sm:px-6">
              <div class="h-3 w-32 animate-pulse rounded-full bg-emerald-100/80"></div>
            </td>
            <td class="px-5 py-4 sm:px-6">
              <div class="h-3 w-20 animate-pulse rounded-full bg-emerald-100/80"></div>
            </td>
            <td class="px-5 py-4 sm:px-6">
              <div class="h-3 w-24 animate-pulse rounded-full bg-emerald-100/80"></div>
            </td>
            <td class="px-5 py-4 sm:px-6">
              <div class="h-3 w-40 animate-pulse rounded-full bg-emerald-100/80"></div>
            </td>
            <td class="px-5 py-4 sm:px-6">
              <div class="ml-auto h-8 w-32 animate-pulse rounded-md bg-emerald-100/80"></div>
            </td>
          </tr>
        </template>

        <template v-else-if="!users.length">
          <tr>
            <td colspan="5" class="px-6 py-16 text-center">
              <div class="mx-auto grid size-12 place-items-center rounded-lg bg-emerald-50 text-emerald-600">
                <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" stroke-linecap="round" />
                </svg>
              </div>
              <p class="mt-4 font-display text-sm font-semibold text-emerald-950">Aucun utilisateur trouvé</p>
              <p class="mt-1 text-sm text-emerald-700/60">
                {{
                  query
                    ? `Aucun NPI ne correspond à « ${query} ».`
                    : 'Ajoutez un premier utilisateur pour commencer.'
                }}
              </p>
            </td>
          </tr>
        </template>

        <template v-else>
          <tr
            v-for="user in users"
            :key="user.npi"
            class="transition-colors hover:bg-emerald-50/40"
          >
            <td class="px-5 py-4 sm:px-6">
              <p class="truncate text-sm font-semibold text-emerald-950">
                {{ user.prenom }} {{ user.nom }}
              </p>
            </td>
            <td class="whitespace-nowrap px-5 py-4 text-sm font-medium tabular-nums tracking-tight text-emerald-900 sm:px-6">
              {{ user.npi }}
            </td>
            <td class="whitespace-nowrap px-5 py-4 text-sm text-emerald-800/80 sm:px-6">
              {{ user.numeroPiece }}
            </td>
            <td class="px-5 py-4 text-sm text-emerald-800/80 sm:px-6">
              <span v-if="user.email">{{ user.email }}</span>
              <span v-else class="text-emerald-700/40">Non renseigné</span>
            </td>
            <td class="px-5 py-4 sm:px-6">
              <div class="flex items-center justify-end gap-2">
                <button
                  type="button"
                  class="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-950 transition hover:border-emerald-700 hover:bg-emerald-700 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 disabled:cursor-not-allowed disabled:hover:border-emerald-200 disabled:hover:bg-emerald-50 disabled:hover:text-emerald-950"
                  :disabled="!canManage"
                  :title="canManage ? undefined : 'Action réservée aux administrateurs'"
                  :aria-label="`Modifier ${user.prenom} ${user.nom}`"
                  @click="emit('edit', user)"
                >
                  Modifier
                </button>
                <button
                  type="button"
                  class="rounded-md border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-950 transition hover:border-emerald-700 hover:bg-emerald-700 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 disabled:cursor-not-allowed disabled:hover:border-emerald-200 disabled:hover:bg-white disabled:hover:text-emerald-950"
                  :disabled="!canManage"
                  :title="canManage ? undefined : 'Action réservée aux administrateurs'"
                  :aria-label="`Supprimer ${user.prenom} ${user.nom}`"
                  @click="emit('delete', user)"
                >
                  Supprimer
                </button>
              </div>
            </td>
          </tr>
        </template>
      </tbody>
    </table>
  </div>
</template>
