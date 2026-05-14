<script setup lang="ts">
const title = useTitle()
const { t } = useI18n()

const token = useCookie<string | null>('token')

const navigation = [
  // {
  //   label: 'Videos',
  //   to: '/',
  //   icon: 'i-lucide-video',
  // },
  {
    label: 'Notifications',
    to: '/dashboard/notifications',
    icon: 'i-lucide-bell',
  },
  {
    label: 'Dashboard',
    to: '/dashboard',
    icon: 'i-lucide-layout-dashboard',
  },
]

async function logout() {
  token.value = null
  await navigateTo('/login')
}
</script>

<template>
  <header class="border-b border-slate-200 bg-white/95 text-slate-950 shadow-sm shadow-slate-950/5 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95 dark:text-slate-50 dark:shadow-black/20">
    <UContainer class="flex h-16 items-center justify-between gap-4">
      <NuxtLink to="/" class="flex min-w-0 items-center gap-3">
        <span class="grid size-10 shrink-0 place-items-center rounded-lg bg-cyan-600 text-white shadow-sm shadow-cyan-900/20 dark:bg-cyan-400 dark:text-slate-950 dark:shadow-cyan-400/10">
          <UIcon name="i-lucide-chart-no-axes-combined" class="size-5" />
        </span>
        <span class="truncate text-lg font-semibold">{{ title }}</span>
      </NuxtLink>

      <nav class="flex items-center gap-1">
        <UButton
          v-for="item in navigation"
          :key="item.to"
          :to="item.to"
          :icon="item.icon"
          color="neutral"
          variant="ghost"
          class="text-slate-700 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          {{ item.label }}
        </UButton>
        <UButton
          icon="i-lucide-log-out"
          color="neutral"
          variant="ghost"
          class="text-rose-700 hover:bg-rose-50 hover:text-rose-800 dark:text-rose-300 dark:hover:bg-rose-950/40 dark:hover:text-rose-200"
          @click="logout"
        >
          {{ t('nav.logout') }}
        </UButton>
      </nav>
    </UContainer>
  </header>
</template>
