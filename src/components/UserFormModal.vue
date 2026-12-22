<script setup lang="ts">
import { computed, reactive, ref } from 'vue'

import { userSchema, type User } from '@/schemas/users.schema'
import BaseModal from './BaseModal.vue'

const props = defineProps<{
  user?: User | null
  saving?: boolean
  error?: string
}>()

const emit = defineEmits<{ close: []; submit: [payload: User] }>()

const form = reactive({
  npi: props.user ? String(props.user.npi) : '',
  nom: props.user?.nom ?? '',
  prenom: props.user?.prenom ?? '',
  numeroPiece: props.user ? String(props.user.numeroPiece) : '',
  email: props.user?.email ?? '',
})

const errors = ref<Record<string, string>>({})
const isEditing = computed(() => Boolean(props.user))
const title = computed(() =>
  isEditing.value ? 'Modifier un utilisateur' : 'Ajouter un utilisateur',
)

function submit() {
  const result = userSchema.safeParse({
    npi: Number(form.npi),
    nom: form.nom,
    prenom: form.prenom,
    numeroPiece: Number(form.numeroPiece),
    email: form.email.trim() || undefined,
  })

  if (!result.success) {
    const fieldErrors = result.error.flatten().fieldErrors
    errors.value = {
      npi: fieldErrors.npi?.[0] ?? '',
      nom: fieldErrors.nom?.[0] ?? '',
      prenom: fieldErrors.prenom?.[0] ?? '',
      numeroPiece: fieldErrors.numeroPiece?.[0] ?? '',
      email: fieldErrors.email?.[0] ?? '',
    }
    return
  }

  errors.value = {}
  emit('submit', result.data)
}
</script>

<template>
  <BaseModal :title="title" @close="emit('close')">
    <form id="user-form" class="space-y-5" novalidate @submit.prevent="submit">
      <div class="grid gap-4 sm:grid-cols-2">
        <div>
          <label for="user-npi" class="mb-1.5 block text-xs font-semibold text-emerald-900">
            NPI
          </label>
          <input
            id="user-npi"
            v-model="form.npi"
            type="number"
            inputmode="numeric"
            min="1"
            :disabled="isEditing"
            class="w-full rounded-md border border-emerald-200 bg-white px-3.5 py-2.5 text-sm text-emerald-950 outline-none transition placeholder:text-emerald-700/40 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100 disabled:bg-emerald-50 disabled:text-emerald-700/70"
            placeholder="Ex. 123456789"
          />
          <p v-if="errors.npi" class="mt-1 text-xs text-amber-700">{{ errors.npi }}</p>
        </div>

        <div>
          <label for="user-piece" class="mb-1.5 block text-xs font-semibold text-emerald-900">
            Numéro de pièce
          </label>
          <input
            id="user-piece"
            v-model="form.numeroPiece"
            type="number"
            inputmode="numeric"
            min="1"
            class="w-full rounded-md border border-emerald-200 bg-white px-3.5 py-2.5 text-sm text-emerald-950 outline-none transition placeholder:text-emerald-700/40 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100"
            placeholder="Ex. 987654321"
          />
          <p v-if="errors.numeroPiece" class="mt-1 text-xs text-amber-700">
            {{ errors.numeroPiece }}
          </p>
        </div>

        <div>
          <label for="user-prenom" class="mb-1.5 block text-xs font-semibold text-emerald-900">
            Prénom
          </label>
          <input
            id="user-prenom"
            v-model="form.prenom"
            type="text"
            class="w-full rounded-md border border-emerald-200 bg-white px-3.5 py-2.5 text-sm text-emerald-950 outline-none transition placeholder:text-emerald-700/40 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100"
            placeholder="Prénom"
          />
          <p v-if="errors.prenom" class="mt-1 text-xs text-amber-700">{{ errors.prenom }}</p>
        </div>

        <div>
          <label for="user-nom" class="mb-1.5 block text-xs font-semibold text-emerald-900">
            Nom
          </label>
          <input
            id="user-nom"
            v-model="form.nom"
            type="text"
            class="w-full rounded-md border border-emerald-200 bg-white px-3.5 py-2.5 text-sm uppercase text-emerald-950 outline-none transition placeholder:normal-case placeholder:text-emerald-700/40 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100"
            placeholder="Nom"
          />
          <p v-if="errors.nom" class="mt-1 text-xs text-amber-700">{{ errors.nom }}</p>
        </div>
      </div>

      <div>
        <label for="user-email" class="mb-1.5 block text-xs font-semibold text-emerald-900">
          Email <span class="font-normal text-emerald-700/50">(optionnel)</span>
        </label>
        <input
          id="user-email"
          v-model="form.email"
          type="email"
          autocomplete="email"
          class="w-full rounded-md border border-emerald-200 bg-white px-3.5 py-2.5 text-sm text-emerald-950 outline-none transition placeholder:text-emerald-700/40 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100"
          placeholder="prenom.nom@exemple.com"
        />
        <p v-if="errors.email" class="mt-1 text-xs text-amber-700">{{ errors.email }}</p>
      </div>

      <p
        v-if="error"
        class="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
      >
        {{ error }}
      </p>
    </form>

    <template #footer>
      <button
        type="button"
        class="inline-flex items-center justify-center rounded-md border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-sm font-semibold text-emerald-950 transition hover:border-emerald-700 hover:bg-emerald-700 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        :disabled="saving"
        @click="emit('close')"
      >
        Annuler
      </button>
      <button
        type="submit"
        form="user-form"
        class="inline-flex items-center justify-center rounded-md bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-emerald-900/10 transition hover:bg-emerald-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
        :disabled="saving"
      >
        {{ saving ? 'Enregistrement…' : isEditing ? 'Enregistrer' : 'Ajouter' }}
      </button>
    </template>
  </BaseModal>
</template>
