<script setup lang="ts">
import { computed } from 'vue'

import type { SessionUser } from '@/schemas/access.schema'

const props = defineProps<{ user: SessionUser | null }>()
const emit = defineEmits<{ logout: [] }>()

const roleLabels: Record<string, string> = {
  admin: 'Administrateur',
  lecteur: 'Lecteur',
}

const roleLabel = computed(() => {
  if (!props.user) return ''
  return roleLabels[props.user.role.toLowerCase()] ?? props.user.role
})
</script>

<template>
  <header class="sticky top-0 z-30 border-b border-emerald-100/80 bg-white/90 backdrop-blur">
    <div class="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
      <div class="hidden min-w-0 items-center gap-3 sm:flex">
        <div class="text-left">
          <p class="truncate text-[15px] font-medium text-emerald-950">
            {{ user?.email ?? 'Profil en cours…' }}
          </p>
          <p class="text-[13px] text-emerald-700/60">{{ roleLabel || 'Rôle indisponible' }}</p>
        </div>
      </div>

      <button
        type="button"
        class="ml-auto rounded-md border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-[13px] font-semibold text-emerald-950 transition hover:border-emerald-700 hover:bg-emerald-700 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        @click="emit('logout')"
      >
        Déconnexion
      </button>
    </div>

    <div class="border-t border-emerald-100/60 bg-emerald-50/50 px-4 py-2 sm:hidden">
      <p class="truncate text-[13px] text-emerald-800">
        <span class="font-semibold">{{ user?.email ?? 'Profil en cours…' }}</span>
        <span v-if="roleLabel" class="text-emerald-700/60"> · {{ roleLabel }}</span>
      </p>
    </div>
  </header>
</template>
