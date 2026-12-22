<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  page: number
  totalPages: number
  busy?: boolean
}>()

const emit = defineEmits<{ change: [page: number] }>()

const pages = computed<(number | 'ellipsis')[]>(() => {
  const total = props.totalPages
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1)

  const start = Math.max(2, props.page - 1)
  const end = Math.min(total - 1, props.page + 1)
  const items: (number | 'ellipsis')[] = [1]

  if (start > 2) items.push('ellipsis')
  for (let value = start; value <= end; value += 1) items.push(value)
  if (end < total - 1) items.push('ellipsis')
  items.push(total)

  return items
})

function goTo(target: number) {
  if (target < 1 || target > props.totalPages || target === props.page) return
  emit('change', target)
}
</script>

<template>
  <nav
    class="flex flex-wrap items-center justify-between gap-3 border-t border-emerald-100/80 px-4 py-3 sm:px-5"
    aria-label="Pagination"
  >
    <p class="text-xs text-emerald-700/70">Page {{ page }} sur {{ totalPages }}</p>

    <div class="flex items-center gap-1">
      <button
        type="button"
        class="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-950 transition hover:border-emerald-700 hover:bg-emerald-700 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
        :disabled="props.busy || page <= 1"
        @click="goTo(page - 1)"
      >
        Précédent
      </button>

      <template v-for="(item, index) in pages" :key="index">
        <span v-if="item === 'ellipsis'" class="px-1.5 text-xs text-emerald-700/50">…</span>
        <button
          v-else
          type="button"
          class="min-w-8 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
          :disabled="props.busy"
          :class="
            item === page
              ? 'border-emerald-700 bg-emerald-700 text-white'
              : 'border-emerald-200 bg-emerald-50 text-emerald-950 hover:border-emerald-700 hover:bg-emerald-700 hover:text-white'
          "
          :aria-current="item === page ? 'page' : undefined"
          @click="goTo(item)"
        >
          {{ item }}
        </button>
      </template>

      <button
        type="button"
        class="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-950 transition hover:border-emerald-700 hover:bg-emerald-700 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
        :disabled="props.busy || page >= totalPages"
        @click="goTo(page + 1)"
      >
        Suivant
      </button>
    </div>
  </nav>
</template>
