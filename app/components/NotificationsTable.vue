<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { GenericResponse } from '~/types/GenericResponse'
import type { NotificationModel } from '~/types/NotificationModel'

type NotificationsResponse = {
  count?: number
  results?: NotificationModel[]
}

const notifications = ref<NotificationModel[]>([])
const total = ref(0)
const isLoading = ref(true)

const columns: TableColumn<NotificationModel>[] = [
  {
    accessorKey: 'type',
    header: 'Type',
  },
  {
    accessorKey: 'message',
    header: 'Message',
  },
]

function loadNotifications() {
  isLoading.value = true

  getRequest('/api/notifications', (res: GenericResponse<NotificationsResponse | NotificationModel[]>) => {
    const data = res.data

    if (Array.isArray(data)) {
      notifications.value = data
      total.value = data.length
      isLoading.value = false
      return
    }

    notifications.value = data?.results ?? []
    total.value = data?.count ?? notifications.value.length
    isLoading.value = false
  })
}

onMounted(loadNotifications)
</script>

<template>
  <section class="rounded-lg border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20">
    <div class="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
      <div>
        <h2 class="text-lg font-semibold text-slate-950 dark:text-slate-50">Notifications</h2>
        <p class="text-sm text-slate-500 dark:text-slate-400">{{ total }} notifications found</p>
      </div>

      <UButton
        color="neutral"
        variant="outline"
        icon="i-lucide-refresh-cw"
        :loading="isLoading"
        @click="loadNotifications"
      >
        Refresh
      </UButton>
    </div>

    <UTable
      :data="notifications"
      :columns="columns"
      :loading="isLoading"
      class="w-full"
    >
      <template #type-cell="{ row }">
        <UBadge color="neutral" variant="subtle">
          {{ row.original.type || 'unknown' }}
        </UBadge>
      </template>

      <template #message-cell="{ row }">
        <span class="text-slate-700 dark:text-slate-200">{{ row.original.message || '-' }}</span>
      </template>

      <template #empty>
        <div class="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
          No notifications available.
        </div>
      </template>
    </UTable>
  </section>
</template>
