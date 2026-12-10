'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'
import { Loader2, Trash2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

interface JobDeleteButtonProps {
  jobId: string
  jobNumber: string
  hasEstimate: boolean
}

export function JobDeleteButton({ jobId, jobNumber, hasEstimate }: JobDeleteButtonProps) {
  const t = useTranslations('jobDetail')
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [alsoEstimate, setAlsoEstimate] = useState(true)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    setIsDeleting(true)
    const supabase = createClient()
    const { error } = await supabase.rpc('delete_job_with_restock', {
      p_job_id: jobId,
      p_delete_estimate: hasEstimate && alsoEstimate,
    })
    setIsDeleting(false)

    if (error) {
      console.error('Failed to delete job:', error)
      toast.error(t('deleteJobFailed'))
      return
    }

    setOpen(false)
    toast.success(t('deleteJobSuccess'))
    router.push('/dashboard/jobs')
    router.refresh()
  }

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="flex-1 sm:flex-none text-destructive hover:text-destructive border-destructive/30 hover:bg-destructive/10"
      >
        <Trash2 className="h-4 w-4 sm:mr-2" />
        <span className="hidden sm:inline">{t('deleteJob')}</span>
        <span className="sr-only sm:hidden">{t('deleteJob')}</span>
      </Button>

      <AlertDialog open={open} onOpenChange={(next) => !isDeleting && setOpen(next)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('deleteJobTitle', { number: jobNumber })}</AlertDialogTitle>
            <AlertDialogDescription className="leading-relaxed">
              {t('deleteJobDesc')}
            </AlertDialogDescription>
          </AlertDialogHeader>

          {hasEstimate && (
            <div className="flex items-start gap-3 rounded-md border border-border/50 bg-muted/30 p-3">
              <Checkbox
                id="delete-linked-estimate"
                checked={alsoEstimate}
                onCheckedChange={(v) => setAlsoEstimate(v === true)}
                disabled={isDeleting}
                className="mt-0.5"
              />
              <Label htmlFor="delete-linked-estimate" className="text-sm font-normal leading-relaxed">
                {t('deleteJobAlsoEstimate')}
              </Label>
            </div>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>{t('cancelDelete')}</AlertDialogCancel>
            <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
              {isDeleting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {t('deleteJob')}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
