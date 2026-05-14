<script setup lang="ts">

import * as v from 'valibot'
import type { FormSubmitEvent } from '@nuxt/ui'
import type {LoginModel} from "~/types/LoginModel";

definePageMeta({
  layout: 'public',
})

const { t, locale, setLocale } = useI18n()
const localeOptions = ['en', 'de'] as const

useSeoMeta({
  title: () => t('login.meta_title'),
  description: () => t('login.meta_description'),
})

const token = useCookie('token', { default: () => "" })

const schema = v.object({
  username: v.pipe(v.string(), v.minLength(1, 'String must not be empty')),
  password: v.pipe(v.string(), v.minLength(1, 'String must not be empty')),
  grant_type: v.string(),
})

type Schema = v.InferOutput<typeof schema>

const state = reactive({
  username: '',
  password: '',
  grant_type: 'password'
})

async function onSubmit(event: FormSubmitEvent<Schema>) {
  const formData = new FormData()

  formData.append('username', event.data.username)
  formData.append('password', event.data.password)
  formData.append('grant_type', event.data.grant_type)

  postForm('/api/auth/login', formData, async (res:LoginModel)=>{

    token.value = res.access_token || ''
    await navigateTo('/dashboard');

  })
}

</script>

<template>
  <div class="grid min-h-screen bg-slate-950 text-white lg:grid-cols-[0.95fr_1.05fr]">
    <section class="relative hidden overflow-hidden lg:block">
      <div class="absolute inset-0 bg-[radial-gradient(circle_at_35%_30%,rgba(34,211,238,.32),transparent_34%),linear-gradient(145deg,#0f172a,#134e4a_48%,#111827)]" />
      <div class="absolute inset-10 rounded-lg border border-white/10">
        <div class="absolute inset-x-16 top-14 h-72 rounded-[48%] border-2 border-white/25" />
        <div class="absolute left-1/2 top-10 h-[calc(100%-5rem)] w-px bg-white/20" />
        <div class="absolute bottom-10 left-10 right-10 rounded-lg border border-white/10 bg-slate-950/70 p-5 backdrop-blur">
          <div class="flex items-center justify-between">
            <span class="text-sm text-slate-300">{{ t('login.visual_title') }}</span>
            <UBadge color="primary" variant="subtle">{{ t('login.visual_badge') }}</UBadge>
          </div>
          <svg viewBox="0 0 420 140" class="mt-5 h-36 w-full" role="img" :aria-label="t('login.visual_title')">
            <path d="M0 112H420 M0 76H420 M0 40H420" stroke="rgba(255,255,255,.1)" />
            <path d="M10 96 C50 60 82 54 120 78 S190 124 244 72 332 28 410 48" fill="none" stroke="#22d3ee" stroke-width="6" stroke-linecap="round" />
            <path d="M10 52 C62 30 98 46 138 90 S206 118 258 98 332 76 410 102" fill="none" stroke="#fb7185" stroke-width="6" stroke-linecap="round" />
          </svg>
        </div>
      </div>
    </section>

    <section class="flex min-h-screen items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
      <div class="w-full max-w-md">
        <div class="mb-10 flex items-center justify-between">
          <NuxtLink to="/" class="flex items-center gap-3 font-semibold">
            <span class="grid size-10 place-items-center rounded-lg bg-cyan-400 text-slate-950">
              <UIcon name="i-lucide-chart-no-axes-combined" class="size-5" />
            </span>
            <span>{{ t('brand.name') }}</span>
          </NuxtLink>

          <div class="flex gap-1">
            <UButton
              v-for="option in localeOptions"
              :key="option"
              :variant="locale === option ? 'solid' : 'ghost'"
              :color="locale === option ? 'primary' : 'neutral'"
              size="sm"
              class="uppercase"
              @click="setLocale(option)"
            >
              {{ option }}
            </UButton>
          </div>
        </div>

        <UCard class="bg-slate-900/95 text-white ring-white/10">
          <template #header>
            <div>
              <h1 class="text-2xl font-semibold tracking-normal">{{ t('login.title') }}</h1>
              <p class="mt-2 text-sm text-slate-300">{{ t('login.description') }}</p>
            </div>
          </template>

          <UForm :schema="schema" :state="state" @submit="onSubmit" class="space-y-5">
            <UFormField :label="t('login.email_label')" name="email">
              <UInput v-model="state.username" :placeholder="t('login.email_placeholder')" icon="i-lucide-mail" size="lg" class="w-full" />
            </UFormField>

            <UFormField :label="t('login.password_label')" name="password">
              <UInput v-model="state.password" type="password" :placeholder="t('login.password_placeholder')" icon="i-lucide-lock-keyhole" size="lg" class="w-full" />
            </UFormField>

            <div class="flex items-center justify-between gap-4">
              <UCheckbox :label="t('login.remember_label')" />
              <UButton variant="link" color="primary" class="px-0">
                {{ t('login.forgot_password') }}
              </UButton>
            </div>

            <UButton type="submit" block size="lg" icon="i-lucide-log-in">
              {{ t('login.submit') }}
            </UButton>
          </UForm>

          <template #footer>
            <p class="text-center text-sm text-slate-300">
              {{ t('login.footer_text') }}
              <UButton variant="link" color="primary" class="px-1">
                {{ t('login.footer_action') }}
              </UButton>
            </p>
          </template>
        </UCard>
      </div>
    </section>
  </div>
</template>
