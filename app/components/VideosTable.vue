<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { GenericResponse } from '~/types/GenericResponse'
import type { VideoModel } from '~/types/VideoModel'

const videos = ref<VideoModel[]>([])
const total = ref(0)
const isLoading = ref(true)

const columns: TableColumn<VideoModel>[] = [
  {
    accessorKey: 'id',
    header: 'ID',
  },
  {
    accessorKey: 'original_filename',
    header: 'Video',
  },
  {
    accessorKey: 'status',
    header: 'Status',
  },
  {
    accessorKey: 'first_team_color',
    header: 'Team 1',
  },
  {
    accessorKey: 'second_team_color',
    header: 'Team 2',
  },
  {
    accessorKey: 'created_at',
    header: 'Created',
  },
  {
    id: 'actions',
    header: '',
  },
]

function formatDate(value: string) {
  if (!value) {
    return '-'
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function colorStyle(value: string) {
  return {
    backgroundColor: value || '#cbd5e1',
  }
}

function loadVideos() {
  isLoading.value = true

  getRequest('/api/videos', (res: GenericResponse<VideoModel[]>) => {
    const data = res.data

    if (Array.isArray(data)) {
      videos.value = data
      total.value = data.length
      isLoading.value = false
      return
    }

    videos.value = data?.results ?? []
    total.value = data?.count ?? videos.value.length
    isLoading.value = false
  })
}

onMounted(loadVideos)
</script>

<template>
  <section class="rounded-lg border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20">
    <div class="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
      <div>
        <h2 class="text-lg font-semibold text-slate-950 dark:text-slate-50">Videos</h2>
        <p class="text-sm text-slate-500 dark:text-slate-400">{{ total }} videos found</p>
      </div>

      <div class="flex items-center gap-2">
        <UButton
          to="/dashboard/videos/upload"
          color="primary"
          variant="solid"
          icon="i-lucide-upload-cloud"
        >
          Upload video
        </UButton>
        <UButton
          color="neutral"
          variant="outline"
          icon="i-lucide-refresh-cw"
          :loading="isLoading"
          @click="loadVideos"
        >
          Refresh
        </UButton>
      </div>
    </div>

    <UTable
      :data="videos"
      :columns="columns"
      :loading="isLoading"
      class="w-full"
    >
      <template #status-cell="{ row }">
        <UBadge color="neutral" variant="subtle">
          {{ row.original.status || 'unknown' }}
        </UBadge>
      </template>

      <template #first_team_color-cell="{ row }">
        <span class="inline-flex items-center gap-2 text-slate-700 dark:text-slate-200">
          <span class="size-4 rounded-full ring-1 ring-slate-200 dark:ring-slate-700" :style="colorStyle(row.original.first_team_color)" />
          <span>{{ row.original.first_team_color || '-' }}</span>
        </span>
      </template>

      <template #second_team_color-cell="{ row }">
        <span class="inline-flex items-center gap-2 text-slate-700 dark:text-slate-200">
          <span class="size-4 rounded-full ring-1 ring-slate-200 dark:ring-slate-700" :style="colorStyle(row.original.second_team_color)" />
          <span>{{ row.original.second_team_color || '-' }}</span>
        </span>
      </template>

      <template #created_at-cell="{ row }">
        <span class="text-slate-700 dark:text-slate-200">{{ formatDate(row.original.created_at) }}</span>
      </template>

      <template #actions-cell="{ row }">
        <UButton
          :to="`/dashboard/videos/${row.original.id}`"
          color="neutral"
          variant="ghost"
          icon="i-lucide-external-link"
          aria-label="Open video details"
        />
      </template>

      <template #empty>
        <div class="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
          No videos available.
        </div>
      </template>
    </UTable>
  </section>
</template>
