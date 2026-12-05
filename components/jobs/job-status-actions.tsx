'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { 
  Play, 
  Pause, 
  CheckCircle, 
  FileCheck, 
  Clock,
  Loader2 
} from 'lucide-react'

interface JobStatusActionsProps {
  jobId: string
  currentStatus: string
}

export function JobStatusActions({ jobId, currentStatus }: JobStatusActionsProps) {
  const router = useRouter()
  const t = useTranslations('jobs')
  const [isLoading, setIsLoading] = useState<string | null>(null)
  const [showSuccess, setShowSuccess] = useState(false)

  type StatusIcon = React.ComponentType<{ className?: string }>
  type StatusStep = {
    next: string
    label: string
    icon: StatusIcon
    alt?: { status: string; label: string; icon: StatusIcon }
  }

  const statusFlow: Record<string, StatusStep | null> = {
    pending: { next: 'in_progress', label: t('startJob'), icon: Play },
    in_progress: { next: 'completed', label: t('markComplete'), icon: CheckCircle, alt: { status: 'awaiting_parts', label: t('awaitingParts'), icon: Pause } },
    awaiting_parts: { next: 'in_progress', label: t('resumeWork'), icon: Play },
    completed: { next: 'invoiced', label: t('markInvoiced'), icon: FileCheck },
    invoiced: null,
  }

  const handleStatusChange = async (newStatus: string) => {
    setIsLoading(newStatus)

    try {
      const supabase = createClient()
      
      const updateData: Record<string, unknown> = {
        status: newStatus,
        updated_at: new Date().toISOString(),
      }

      // Set timestamps based on status
      if (newStatus === 'in_progress' && currentStatus === 'pending') {
        updateData.start_date = new Date().toISOString()
      } else if (newStatus === 'completed') {
        updateData.completed_date = new Date().toISOString()
      }

      const { error } = await supabase
        .from('job_cards')
        .update(updateData)
        .eq('id', jobId)

      if (error) throw error

      // Celebrate job completion with a brief checkmark pop, then refresh
      if (newStatus === 'completed') {
        setShowSuccess(true)
        setTimeout(() => {
          setShowSuccess(false)
          router.refresh()
        }, 2500)
      } else {
        router.refresh()
      }
    } catch (err) {
      console.error('Failed to update status:', err)
      toast.error(t('statusUpdateFailed'))
    } finally {
      setIsLoading(null)
    }
  }

  const flow = statusFlow[currentStatus]
  
  if (!flow) return null

  return (
    <div className="relative bg-card/50 backdrop-blur-xl border border-border/50 rounded-lg p-6">
      {/* Job completed celebration popup */}
      {showSuccess && (
        <div
          className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 rounded-lg bg-card/80 backdrop-blur-sm"
          role="status"
          aria-live="polite"
        >
          <span className="job-complete-pop flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 ring-4 ring-emerald-500/25">
            <CheckCircle className="h-9 w-9 text-emerald-500 job-complete-check" strokeWidth={2.5} />
          </span>
          <span className="text-sm font-semibold text-emerald-500">{t('jobCompleted')}</span>
        </div>
      )}

      <h2 className="text-lg font-semibold mb-4">{t('updateStatus')}</h2>
      
      <div className="flex items-center gap-3">
        <Button
          onClick={() => handleStatusChange(flow.next)}
          disabled={isLoading !== null}
          className="bg-primary hover:bg-primary/90"
        >
          {isLoading === flow.next ? (
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
          ) : (
            <flow.icon className="h-4 w-4 mr-2" />
          )}
          {flow.label}
        </Button>

        {flow.alt && (
          <Button
            variant="outline"
            onClick={() => flow.alt && handleStatusChange(flow.alt.status)}
            disabled={isLoading !== null}
          >
            {isLoading === flow.alt.status ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <flow.alt.icon className="h-4 w-4 mr-2" />
            )}
            {flow.alt.label}
          </Button>
        )}
      </div>

      {/* Status Progress */}
      <div className="mt-6 flex items-center gap-2">
        {['pending', 'in_progress', 'completed', 'invoiced'].map((status, index) => {
          const isActive = status === currentStatus
          const isPast = ['pending', 'in_progress', 'completed', 'invoiced'].indexOf(currentStatus) > index

          return (
            <div key={status} className="flex items-center gap-2 flex-1">
              <div className={cn(
                'h-2 flex-1 rounded-full transition-colors',
                isActive ? 'bg-primary' : isPast ? 'bg-primary/50' : 'bg-muted'
              )} />
            </div>
          )
        })}
      </div>
      <div className="mt-2 flex justify-between text-xs text-muted-foreground">
        <span>{t('pending')}</span>
        <span>{t('inProgress')}</span>
        <span>{t('completed')}</span>
        <span>{t('invoiced')}</span>
      </div>
    </div>
  )
}
