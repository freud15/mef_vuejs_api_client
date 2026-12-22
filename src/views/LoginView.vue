<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { loginSchema } from '@/schemas/access.schema'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const form = reactive({ email: '', password: '' })
const errors = ref<Record<string, string>>({})
const apiError = ref('')
const isLoading = ref(false)

const redirectTo = computed(() => {
  const value = route.query.redirect
  return typeof value === 'string' && value.startsWith('/') ? value : '/'
})

async function submit() {
  errors.value = {}
  apiError.value = ''

  const result = loginSchema.safeParse(form)

  if (!result.success) {
    const fieldErrors = result.error.flatten().fieldErrors
    errors.value = {
      email: fieldErrors.email?.[0] ?? '',
      password: fieldErrors.password?.[0] ?? '',
    }
    return
  }

  isLoading.value = true

  try {
    await auth.login(result.data)
    await router.replace(redirectTo.value)
  } catch (caught) {
    apiError.value = caught instanceof Error ? caught.message : 'Connexion impossible.'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-[#f4f8f5] px-5 py-12 sm:px-10">
    <div class="w-full max-w-md">
      <div
        class="rounded-xl border border-emerald-100 bg-white p-7 shadow-sm shadow-emerald-950/5 sm:p-9"
      >
        <h1 class="font-display text-xl font-semibold tracking-tight text-emerald-950">Connexion</h1>

        <form class="mt-6 space-y-5" novalidate @submit.prevent="submit">
          <div>
            <label for="login-email" class="mb-1.5 block text-xs font-semibold text-emerald-900">
              Adresse email
            </label>
            <input
              id="login-email"
              v-model="form.email"
              type="email"
              autocomplete="username"
              class="w-full rounded-md border border-emerald-200 bg-white px-3.5 py-2.5 text-sm text-emerald-950 outline-none transition placeholder:text-emerald-700/40 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100"
              placeholder="prenom.nom@exemple.com"
            />
            <p v-if="errors.email" class="mt-1 text-xs text-amber-700">{{ errors.email }}</p>
          </div>

          <div>
            <label for="login-password" class="mb-1.5 block text-xs font-semibold text-emerald-900">
              Mot de passe
            </label>
            <input
              id="login-password"
              v-model="form.password"
              type="password"
              autocomplete="current-password"
              class="w-full rounded-md border border-emerald-200 bg-white px-3.5 py-2.5 text-sm text-emerald-950 outline-none transition placeholder:text-emerald-700/40 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100"
              placeholder="Votre mot de passe"
            />
            <p v-if="errors.password" class="mt-1 text-xs text-amber-700">
              {{ errors.password }}
            </p>
          </div>

          <p
            v-if="apiError"
            class="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
          >
            {{ apiError }}
          </p>

          <button
            type="submit"
            class="inline-flex w-full items-center justify-center rounded-md bg-emerald-700 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-emerald-900/10 transition hover:bg-emerald-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
            :disabled="isLoading"
          >
            {{ isLoading ? 'Connexion…' : 'Se connecter' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>
