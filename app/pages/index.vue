<script setup lang="ts">
definePageMeta({
  middleware: 'auth',
  layout: 'dashboard',
})

const title = useTitle()
title.value = 'sports analytics'

useSeoMeta({
  title: 'sports analytics',
})
</script>

<template>
  <div class="space-y-6">
    <div>
      <p class="text-sm font-medium uppercase tracking-wide text-cyan-700">Dashboard</p>
      <h1 class="mt-2 text-3xl font-semibold tracking-normal text-slate-950">Video library</h1>
      <p class="mt-2 max-w-2xl text-slate-600">
        Review uploaded videos and their processing status from the analytics pipeline.
      </p>
    </div>

    <VideosTable />
  </div>
</template>
