<script setup lang="ts">
definePageMeta({
  middleware: 'auth',
  layout: 'dashboard',
})

const title = useTitle()
title.value = 'sports analytics'

useSeoMeta({
  title: 'Videos | sports analytics',
})
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <p class="text-sm font-medium uppercase tracking-wide text-cyan-700 dark:text-cyan-400">Dashboard</p>
        <h1 class="mt-2 text-3xl font-semibold tracking-normal text-slate-950 dark:text-slate-50">Video library</h1>
        <p class="mt-2 max-w-2xl text-slate-600 dark:text-slate-300">
          Review uploaded videos and their processing status from the analytics pipeline.
        </p>
      </div>

      <UButton
        to="/dashboard/videos/upload"
        color="primary"
        variant="solid"
        size="lg"
        icon="i-lucide-upload-cloud"
      >
        Upload video
      </UButton>
    </div>

    <VideosTable />
  </div>
</template>
