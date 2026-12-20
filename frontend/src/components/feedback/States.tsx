import * as React from 'react';
import { Loader2, AlertCircle, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function LoadingState({
  label = 'Preparing your studio...',
  className = '',
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center py-16 px-4 text-center ${className}`}
    >
      <Loader2 className="h-7 w-7 animate-spin text-gold mb-3" />
      <p className="text-sm text-stone-muted tracking-wide">{label}</p>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-editorial border border-dashed border-sand-dark bg-cream/70 py-16 px-6 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gold-soft text-gold-deep">
        {icon || <Sparkles className="h-5 w-5" />}
      </div>
      <h3 className="font-display text-2xl font-medium text-charcoal mb-2">{title}</h3>
      <p className="max-w-md text-sm text-stone-muted mb-6">{description}</p>
      {actionLabel && onAction && (
        <Button variant="gold" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-editorial border border-crimson/25 bg-crimson-soft/70 py-12 px-6 text-center">
      <AlertCircle className="h-8 w-8 text-crimson mb-3" />
      <h3 className="font-display text-xl font-medium text-charcoal mb-1">{title}</h3>
      <p className="max-w-md text-sm text-stone-muted mb-5">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Try Again
        </Button>
      )}
    </div>
  );
}
