import type React from 'react'
import {
    AlertDialog,
    AlertDialogTrigger,
    AlertDialogContent,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogCancel,
    AlertDialogAction,
} from '@/components/ui/alert-dialog'

interface ConfirmDialogProps {
    title: string
    description?: React.ReactNode
    onConfirm: () => void
    confirmLabel?: string
    children: React.ReactNode
}

export function ConfirmDialog({
    title,
    description,
    onConfirm,
    confirmLabel = 'Confirm',
    children,
}: ConfirmDialogProps) {
    // Radix warns about a missing description unless aria-describedby is explicitly undefined.
    const withoutDescription = description ? {} : { 'aria-describedby': undefined };

    return (
        <AlertDialog>
            <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
            <AlertDialogContent {...withoutDescription}>
                <AlertDialogHeader>
                    <AlertDialogTitle>{title}</AlertDialogTitle>
                    {description && <AlertDialogDescription>{description}</AlertDialogDescription>}
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction variant="destructive" onClick={onConfirm}>{confirmLabel}</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}
