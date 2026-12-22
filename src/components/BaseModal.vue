<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'

const props = withDefaults(
  defineProps<{
    title: string
    description?: string
    maxWidth?: 'sm' | 'md' | 'lg'
  }>(),
  { maxWidth: 'md' },
)

const emit = defineEmits<{ close: [] }>()

const widths = {
  sm: 'max-w-md',
  md: 'max-w-xl',
  lg: 'max-w-3xl',
}

const panelWidth = computed(() => widths[props.maxWidth])

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') emit('close')
}

onMounted(() => {
  document.body.style.overflow = 'hidden'
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  document.body.style.overflow = ''
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Teleport to="body">
    <div
      class="fixed inset-0 z-50 flex items-end justify-center bg-emerald-950/30 backdrop-blur-[2px] sm:items-center sm:p-6"
      @click.self="emit('close')"
    >
      <div
        class="w-full overflow-hidden rounded-t-xl border border-emerald-100 bg-white shadow-2xl shadow-emerald-950/10 sm:rounded-xl"
        :class="panelWidth"
        role="dialog"
        aria-modal="true"
        :aria-label="title"
      >
        <header class="flex items-start justify-between gap-4 border-b border-emerald-100/80 px-6 py-5">
          <div>
            <h2 class="font-display text-lg font-semibold tracking-tight text-emerald-950">{{ title }}</h2>
            <p v-if="description" class="mt-1 text-sm text-emerald-700/70">{{ description }}</p>
          </div>
          <button
            type="button"
            class="grid size-9 shrink-0 place-items-center rounded-md text-emerald-700 transition hover:bg-emerald-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            aria-label="Fermer"
            @click="emit('close')"
          >
            <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M6 6l12 12M18 6L6 18" stroke-linecap="round" />
            </svg>
          </button>
        </header>

        <div class="px-6 py-5">
          <slot />
        </div>

        <footer
          v-if="$slots.footer"
          class="flex flex-col-reverse gap-3 border-t border-emerald-100/80 bg-emerald-50/40 px-6 py-4 sm:flex-row sm:justify-end"
        >
          <slot name="footer" />
        </footer>
      </div>
    </div>
  </Teleport>
</template>
