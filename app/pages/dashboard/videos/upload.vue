<script setup lang="ts">
import * as v from 'valibot'
import type { FormSubmitEvent } from '@nuxt/ui'
import type { GenericResponse } from '~/types/GenericResponse'
import type { VideoModel } from '~/types/VideoModel'

definePageMeta({
  middleware: 'auth',
  layout: 'dashboard',
})

const title = useTitle()
title.value = 'sports analytics'

useSeoMeta({
  title: 'Upload video | sports analytics',
})

const TEAM_COLOR_OPTIONS: { label: string, value: string, swatch: string }[] = [
  { label: 'Red', value: 'red', swatch: '#dc2626' },
  { label: 'White', value: 'white', swatch: '#f8fafc' },
  { label: 'Black', value: 'black', swatch: '#0f172a' },
]

const schema = v.object({
  first_team_color: v.pipe(v.string(), v.minLength(1, 'Select a team color')),
  second_team_color: v.pipe(v.string(), v.minLength(1, 'Select a team color')),
})

type Schema = v.InferOutput<typeof schema>

const state = reactive<{ first_team_color: string, second_team_color: string }>({
  first_team_color: '',
  second_team_color: '',
})

const toast = useToast()
const token = useCookie('token', { default: () => '' })
const locale = useCookie('i18n_redirected', { default: () => '' })

const file = ref<File | null>(null)
const fileError = ref('')
const isSubmitting = ref(false)

const fileName = computed(() => file.value?.name ?? '')
const fileSize = computed(() => {
  if (!file.value) {
    return ''
  }

  const size = file.value.size
  const units = ['B', 'KB', 'MB', 'GB']
  let value = size
  let unit = 0

  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit++
  }

  return `${value.toFixed(value >= 10 || unit === 0 ? 0 : 1)} ${units[unit]}`
})

function colorSwatch(value: string) {
  const option = TEAM_COLOR_OPTIONS.find(item => item.value === value)
  return option?.swatch ?? '#cbd5e1'
}

function onFileChange(event: Event) {
  const target = event.target as HTMLInputElement
  const selected = target.files?.[0] ?? null
  file.value = selected
  fileError.value = ''
}

function clearFile() {
  file.value = null
  fileError.value = ''
}

async function onSubmit(event: FormSubmitEvent<Schema>) {
  if (!file.value) {
    fileError.value = 'Please choose a video file to upload.'
    return
  }

  const formData = new FormData()

  formData.append('file', file.value)
  formData.append('first_team_color', event.data.first_team_color)
  formData.append('second_team_color', event.data.second_team_color)

  isSubmitting.value = true

  try {
    const response = await $fetch<GenericResponse<VideoModel>>('/api/videos', {
      method: 'POST',
      body: formData,
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token.value}`,
        'Accept-Language': locale.value,
      },
    })

    if (response.message && response.message !== 'Operation successful') {
      const isSuccess = response.status === 'success'
      toast.add({
        title: isSuccess ? 'Success' : 'Error',
        description: response.message,
        color: isSuccess ? 'success' : 'error',
      })
    }

    const created = response.data
    if (created?.id != null) {
      await navigateTo(`/dashboard/videos/${created.id}`)
      return
    }

    await navigateTo('/dashboard/videos')
  } catch (error: any) {
    toast.add({
      title: 'Error',
      description: error.data?.message || 'Unable to upload video.',
      color: 'error',
    })
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <p class="text-sm font-medium uppercase tracking-wide text-cyan-700 dark:text-cyan-400">Dashboard</p>
        <h1 class="mt-2 text-3xl font-semibold tracking-normal text-slate-950 dark:text-slate-50">Upload a new video</h1>
        <p class="mt-2 max-w-2xl text-slate-600 dark:text-slate-300">
          Upload match footage and select the jersey color for each team so the analysis pipeline can track players correctly.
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

    <section class="rounded-lg border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20">
      <UForm :schema="schema" :state="state" class="space-y-6 p-6" @submit="onSubmit">
        <div class="space-y-2">
          <p class="text-sm font-medium text-slate-700 dark:text-slate-200">Video file</p>

          <label
            class="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center transition hover:border-cyan-500 hover:bg-cyan-50 dark:border-slate-700 dark:bg-slate-950/40 dark:hover:border-cyan-400 dark:hover:bg-cyan-950/30"
          >
            <UIcon name="i-lucide-upload-cloud" class="size-8 text-cyan-600 dark:text-cyan-400" />
            <span class="text-sm font-medium text-slate-700 dark:text-slate-200">
              {{ fileName ? 'Replace selected file' : 'Click to choose a video file' }}
            </span>
            <span class="text-xs text-slate-500 dark:text-slate-400">
              MP4, MOV or any supported video format
            </span>
            <input
              type="file"
              accept="video/*"
              class="hidden"
              @change="onFileChange"
            >
          </label>

          <div
            v-if="file"
            class="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-950/40"
          >
            <span class="inline-flex min-w-0 items-center gap-3">
              <UIcon name="i-lucide-file-video" class="size-5 shrink-0 text-cyan-600 dark:text-cyan-400" />
              <span class="min-w-0 truncate text-slate-800 dark:text-slate-100">{{ fileName }}</span>
              <span class="text-xs text-slate-500 dark:text-slate-400">{{ fileSize }}</span>
            </span>
            <UButton
              color="neutral"
              variant="ghost"
              icon="i-lucide-x"
              aria-label="Remove file"
              @click="clearFile"
            />
          </div>

          <p v-if="fileError" class="text-sm text-red-600 dark:text-red-400">{{ fileError }}</p>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <UFormField label="First team color" name="first_team_color" required>
            <USelect
              v-model="state.first_team_color"
              :items="TEAM_COLOR_OPTIONS"
              value-key="value"
              label-key="label"
              placeholder="Select a color"
              class="w-full"
            >
              <template #leading>
                <span
                  v-if="state.first_team_color"
                  class="size-4 rounded-full ring-1 ring-slate-300 dark:ring-slate-600"
                  :style="{ backgroundColor: colorSwatch(state.first_team_color) }"
                />
              </template>
            </USelect>
          </UFormField>

          <UFormField label="Second team color" name="second_team_color" required>
            <USelect
              v-model="state.second_team_color"
              :items="TEAM_COLOR_OPTIONS"
              value-key="value"
              label-key="label"
              placeholder="Select a color"
              class="w-full"
            >
              <template #leading>
                <span
                  v-if="state.second_team_color"
                  class="size-4 rounded-full ring-1 ring-slate-300 dark:ring-slate-600"
                  :style="{ backgroundColor: colorSwatch(state.second_team_color) }"
                />
              </template>
            </USelect>
          </UFormField>
        </div>

        <div class="flex flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-end dark:border-slate-800">
          <UButton
            to="/dashboard/videos"
            color="neutral"
            variant="ghost"
          >
            Cancel
          </UButton>
          <UButton
            type="submit"
            color="primary"
            icon="i-lucide-upload"
            :loading="isSubmitting"
          >
            Upload video
          </UButton>
        </div>
      </UForm>
    </section>
  </div>
</template>
