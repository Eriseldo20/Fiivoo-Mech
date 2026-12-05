'use server'

import { updateTag, revalidatePath } from 'next/cache'
import { CACHE_TAGS } from '@/lib/data/cached-queries'

// Revalidate specific cache tags
export async function revalidateJobs() {
  updateTag(CACHE_TAGS.JOBS)
  updateTag(CACHE_TAGS.DASHBOARD)
}

export async function revalidateEstimates() {
  updateTag(CACHE_TAGS.ESTIMATES)
  updateTag(CACHE_TAGS.DASHBOARD)
}

export async function revalidateCustomers() {
  updateTag(CACHE_TAGS.CUSTOMERS)
  updateTag(CACHE_TAGS.DASHBOARD)
}

export async function revalidateVehicles() {
  updateTag(CACHE_TAGS.VEHICLES)
}

export async function revalidateInventory() {
  updateTag(CACHE_TAGS.INVENTORY)
}

export async function revalidateReminders() {
  updateTag(CACHE_TAGS.REMINDERS)
}

export async function revalidateDashboard() {
  updateTag(CACHE_TAGS.DASHBOARD)
}

// Revalidate all caches
export async function revalidateAll() {
  Object.values(CACHE_TAGS).forEach(tag => {
    updateTag(tag)
  })
}

// Revalidate specific paths
export async function revalidateDashboardPath() {
  revalidatePath('/dashboard')
}

export async function revalidateJobsPath() {
  revalidatePath('/dashboard/jobs')
}

export async function revalidateEstimatesPath() {
  revalidatePath('/dashboard/estimates')
}
