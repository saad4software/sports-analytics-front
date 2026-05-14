<script setup lang="ts">
import type { FrameModel } from '~/types/FrameModel'
import type { GenericResponse } from '~/types/GenericResponse'
import type { VideoDetailsModel } from '~/types/VideoDetailsModel'

type FramesPayload = FrameModel[] | {
  count?: number
  next?: string | null
  previous?: string | null
  results?: FrameModel[]
}

type VideoDetailsPayload = VideoDetailsModel & {
  count?: number
  next?: string | null
  previous?: string | null
  frames?: FramesPayload
}

const route = useRoute()
const title = useTitle()
const toast = useToast()
const token = useCookie('token', { default: () => '' })
const locale = useCookie('i18n_redirected', { default: () => '' })

definePageMeta({
  middleware: 'auth',
  layout: 'dashboard',
})

title.value = 'sports analytics'

useSeoMeta({
  title: 'Video details | sports analytics',
})

const limit = ref(Math.max(1, Number(route.query.limit ?? 10) || 10))
const offset = ref(Math.max(0, Number(route.query.offset ?? 0) || 0))
const video = ref<VideoDetailsPayload | null>(null)
const frames = ref<FrameModel[]>([])
const totalFrames = ref(0)
const nextPageUrl = ref<string | null>(null)
const previousPageUrl = ref<string | null>(null)
const isLoading = ref(true)

const videoId = computed(() => String(route.params.id))
const firstTeamColor = computed(() => video.value?.first_team_color || '#0891b2')
const secondTeamColor = computed(() => video.value?.second_team_color || '#e11d48')
const chartWidth = 900
const chartHeight = 320
const chartPadding = {
  top: 28,
  right: 28,
  bottom: 44,
  left: 48,
}

const maxCount = computed(() => {
  const values = frames.value.flatMap(frame => [frame.first_team_count, frame.second_team_count])
  return Math.max(1, ...values)
})

const yTicks = computed(() => {
  const top = maxCount.value
  const steps = Math.min(5, top)

  return Array.from({ length: steps + 1 }, (_, index) => Math.round((top / steps) * index))
})

const chartPoints = computed(() => {
  const plotWidth = chartWidth - chartPadding.left - chartPadding.right
  const plotHeight = chartHeight - chartPadding.top - chartPadding.bottom
  const divisor = Math.max(1, frames.value.length - 1)

  return frames.value.map((frame, index) => {
    const x = chartPadding.left + (plotWidth / divisor) * index
    const firstY = chartPadding.top + plotHeight - (frame.first_team_count / maxCount.value) * plotHeight
    const secondY = chartPadding.top + plotHeight - (frame.second_team_count / maxCount.value) * plotHeight

    return {
      frame,
      x,
      firstY,
      secondY,
    }
  })
})

const firstTeamPath = computed(() => makePath(chartPoints.value.map(point => [point.x, point.firstY])))
const secondTeamPath = computed(() => makePath(chartPoints.value.map(point => [point.x, point.secondY])))
const canGoPrevious = computed(() => offset.value > 0 || Boolean(previousPageUrl.value))
const canGoNext = computed(() => {
  if (nextPageUrl.value) {
    return true
  }

  return totalFrames.value > offset.value + frames.value.length
})

const pageLabel = computed(() => {
  if (!frames.value.length) {
    return 'No frames'
  }

  const start = offset.value + 1
  const end = offset.value + frames.value.length

  return totalFrames.value ? `${start}-${end} of ${totalFrames.value}` : `${start}-${end}`
})

function makePath(points: number[][]) {
  return points.map(([x, y], index) => `${index === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`).join(' ')
}

function formatDate(value?: string) {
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

function normalizeVideoPayload(response: GenericResponse<VideoDetailsPayload> | VideoDetailsPayload) {
  return 'data' in response && response.data ? response.data : response as VideoDetailsPayload
}

function normalizeFrames(payload: VideoDetailsPayload) {
  const payloadFrames = payload.frames

  if (Array.isArray(payloadFrames)) {
    return {
      frames: payloadFrames,
      count: payload.count ?? payloadFrames.length,
      next: payload.next ?? null,
      previous: payload.previous ?? null,
    }
  }

  return {
    frames: payloadFrames?.results ?? [],
    count: payloadFrames?.count ?? payload.count ?? payloadFrames?.results?.length ?? 0,
    next: payloadFrames?.next ?? payload.next ?? null,
    previous: payloadFrames?.previous ?? payload.previous ?? null,
  }
}

async function loadVideo() {
  isLoading.value = true

  try {
    const response = await $fetch<GenericResponse<VideoDetailsPayload> | VideoDetailsPayload>(`/api/videos/${videoId.value}`, {
      method: 'GET',
      query: {
        limit: limit.value,
        offset: offset.value,
      },
      headers: {
        'Content-type': 'application/json',
        Authorization: `Bearer ${token.value}`,
        'Accept-Language': locale.value,
      },
    })
    const payload = normalizeVideoPayload(response)
    const normalizedFrames = normalizeFrames(payload)

    video.value = payload
    frames.value = normalizedFrames.frames
    totalFrames.value = normalizedFrames.count
    nextPageUrl.value = normalizedFrames.next
    previousPageUrl.value = normalizedFrames.previous
  } catch (error: any) {
    toast.add({
      title: 'Error',
      description: error.data?.message || 'Unable to load video details.',
      color: 'error',
    })
  } finally {
    isLoading.value = false
  }
}

async function changePage(direction: 'next' | 'previous') {
  const nextOffset = direction === 'next'
    ? offset.value + limit.value
    : Math.max(0, offset.value - limit.value)

  offset.value = nextOffset
  await navigateTo({
    path: `/dashboard/videos/${videoId.value}`,
    query: {
      limit: limit.value,
      offset: offset.value,
    },
  }, { replace: true })
  await loadVideo()
}

onMounted(loadVideo)
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <p class="text-sm font-medium uppercase tracking-wide text-cyan-700 dark:text-cyan-400">Video analysis</p>
        <h1 class="mt-2 text-3xl font-semibold tracking-normal text-slate-950 dark:text-slate-50">
          {{ video?.original_filename || `Video ${videoId}` }}
        </h1>
        <p class="mt-2 max-w-2xl text-slate-600 dark:text-slate-300">
          Frame-by-frame player counts for each tracked team.
        </p>
      </div>

      <UButton
        to="/dashboard/videos"
        color="neutral"
        variant="outline"
        icon="i-lucide-arrow-left"
      >
        Videos
      </UButton>
    </div>

    <section class="grid gap-4 md:grid-cols-4">
      <div class="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20">
        <p class="text-sm text-slate-500 dark:text-slate-400">Status</p>
        <UBadge class="mt-2" color="neutral" variant="subtle">
          {{ video?.status || 'unknown' }}
        </UBadge>
      </div>
      <div class="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20">
        <p class="text-sm text-slate-500 dark:text-slate-400">Created</p>
        <p class="mt-2 font-medium text-slate-950 dark:text-slate-50">{{ formatDate(video?.created_at) }}</p>
      </div>
      <div class="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20">
        <p class="text-sm text-slate-500 dark:text-slate-400">Team 1</p>
        <p class="mt-2 inline-flex items-center gap-2 font-medium text-slate-950 dark:text-slate-50">
          <span class="size-4 rounded-full ring-1 ring-slate-200 dark:ring-slate-700" :style="colorStyle(firstTeamColor)" />
          {{ video?.first_team_color || '-' }}
        </p>
      </div>
      <div class="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20">
        <p class="text-sm text-slate-500 dark:text-slate-400">Team 2</p>
        <p class="mt-2 inline-flex items-center gap-2 font-medium text-slate-950 dark:text-slate-50">
          <span class="size-4 rounded-full ring-1 ring-slate-200 dark:ring-slate-700" :style="colorStyle(secondTeamColor)" />
          {{ video?.second_team_color || '-' }}
        </p>
      </div>
    </section>

    <section class="rounded-lg border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20">
      <div class="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
        <div>
          <h2 class="text-lg font-semibold text-slate-950 dark:text-slate-50">Players per frame</h2>
          <p class="text-sm text-slate-500 dark:text-slate-400">{{ pageLabel }}</p>
        </div>

        <div class="flex items-center gap-2">
          <UButton
            color="neutral"
            variant="outline"
            icon="i-lucide-chevron-left"
            :disabled="isLoading"
            @click="changePage('previous')"
          >
            Previous
          </UButton>
          <UButton
            color="neutral"
            variant="outline"
            trailing-icon="i-lucide-chevron-right"
            :disabled="isLoading"
            @click="changePage('next')"
          >
            Next
          </UButton>
        </div>
      </div>

      <div class="p-5">
        <div class="mb-4 flex flex-wrap items-center gap-4 text-sm text-slate-600 dark:text-slate-300">
          <span class="inline-flex items-center gap-2">
            <span class="h-0.5 w-8 rounded-full" :style="{ backgroundColor: firstTeamColor }" />
            Team 1 players
          </span>
          <span class="inline-flex items-center gap-2">
            <span class="h-0.5 w-8 rounded-full" :style="{ backgroundColor: secondTeamColor }" />
            Team 2 players
          </span>
        </div>

        <div class="relative overflow-x-auto bg-slate-100 dark:bg-slate-800 rounded-lg">
          <svg
            v-if="frames.length"
            :viewBox="`0 0 ${chartWidth} ${chartHeight}`"
            role="img"
            aria-label="Line chart of players detected per frame"
            class="h-80 min-w-[720px] w-full"
          >
            <line
              :x1="chartPadding.left"
              :x2="chartWidth - chartPadding.right"
              :y1="chartHeight - chartPadding.bottom"
              :y2="chartHeight - chartPadding.bottom"
              class="stroke-slate-300 dark:stroke-slate-600"
              stroke-width="1"
            />
            <line
              :x1="chartPadding.left"
              :x2="chartPadding.left"
              :y1="chartPadding.top"
              :y2="chartHeight - chartPadding.bottom"
              class="stroke-slate-300 dark:stroke-slate-600"
              stroke-width="1"
            />

            <g v-for="tick in yTicks" :key="tick">
              <line
                :x1="chartPadding.left"
                :x2="chartWidth - chartPadding.right"
                :y1="chartPadding.top + (chartHeight - chartPadding.top - chartPadding.bottom) - (tick / maxCount) * (chartHeight - chartPadding.top - chartPadding.bottom)"
                :y2="chartPadding.top + (chartHeight - chartPadding.top - chartPadding.bottom) - (tick / maxCount) * (chartHeight - chartPadding.top - chartPadding.bottom)"
                class="stroke-slate-200 dark:stroke-slate-700"
                stroke-width="1"
              />
              <text
                :x="chartPadding.left - 12"
                :y="chartPadding.top + (chartHeight - chartPadding.top - chartPadding.bottom) - (tick / maxCount) * (chartHeight - chartPadding.top - chartPadding.bottom) + 4"
                text-anchor="end"
                class="fill-slate-500 dark:fill-slate-400 text-xs"
              >
                {{ tick }}
              </text>
            </g>

            <path :d="firstTeamPath" fill="none" :stroke="firstTeamColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
            <path :d="secondTeamPath" fill="none" :stroke="secondTeamColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />

            <g v-for="point in chartPoints" :key="point.frame.frame_number">
              <circle :cx="point.x" :cy="point.firstY" r="4" :fill="firstTeamColor">
                <title>Frame {{ point.frame.frame_number }}: {{ point.frame.first_team_count }} team 1 players</title>
              </circle>
              <circle :cx="point.x" :cy="point.secondY" r="4" :fill="secondTeamColor">
                <title>Frame {{ point.frame.frame_number }}: {{ point.frame.second_team_count }} team 2 players</title>
              </circle>
              <text
                :x="point.x"
                :y="chartHeight - 16"
                text-anchor="middle"
                class="fill-slate-500 dark:fill-slate-400 text-xs"
              >
                {{ point.frame.frame_number }}
              </text>
            </g>
          </svg>

          <div v-else class="flex h-80 items-center justify-center rounded-lg border border-dashed border-slate-300 text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
            {{ isLoading ? 'Loading frames...' : 'No frames available for this page.' }}
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
