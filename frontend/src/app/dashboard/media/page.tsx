'use client';

import * as React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Trash2, Upload, Loader2, Image as ImageIcon } from 'lucide-react';
import { apiRequest, uploadWithProgress, ApiError } from '@/lib/apiClient';
import { useToast } from '@/components/feedback/ToastProvider';
import { LoadingState, EmptyState, ErrorState } from '@/components/feedback/States';
import { formatFileSize } from '@/lib/utils';
import type { MediaItem } from '@/types';

export default function MediaLibraryPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const [uploading, setUploading] = React.useState(false);

  const { data: items = [], isLoading, error, refetch } = useQuery({
    queryKey: ['media'],
    queryFn: () => apiRequest<MediaItem[]>('/media'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/media/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['media'] });
      toast.info('Image deleted');
    },
    onError: (err) => {
      toast.error('Delete failed', err instanceof ApiError ? err.message : 'Try again.');
    },
  });

  const handleUpload = async (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('role', 'gallery');
    setUploading(true);
    try {
      await uploadWithProgress<MediaItem>('/media/upload', fd);
      void qc.invalidateQueries({ queryKey: ['media'] });
      toast.success('Uploaded to media library');
    } catch (err) {
      toast.error('Upload failed', err instanceof ApiError ? err.message : 'Try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-gold-deep mb-1">Assets</p>
          <h1 className="font-display text-4xl font-medium text-charcoal">Media Library</h1>
          <p className="text-sm text-stone-muted mt-1">
            All cover portraits and gallery photographs stored across your invitations.
          </p>
        </div>

        <label className="cursor-pointer">
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleUpload(f);
              e.target.value = '';
            }}
          />
          <span className="inline-flex h-11 items-center gap-2 rounded-full bg-gold px-6 text-sm font-medium text-cream shadow-gold hover:bg-gold-hover transition-colors">
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            Upload Image
          </span>
        </label>
      </div>

      {isLoading ? (
        <LoadingState label="Loading media library..." />
      ) : error ? (
        <ErrorState
          message={error instanceof ApiError ? error.message : 'Failed to load media.'}
          onRetry={() => refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<ImageIcon className="h-5 w-5" />}
          title="No photos uploaded yet"
          description="Upload cover portraits or celebration gallery images from here or directly inside the Invitation Editor."
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="group rounded-2xl border border-sand bg-cream overflow-hidden shadow-card"
            >
              <div className="aspect-square relative overflow-hidden bg-beige">
                <img
                  src={item.url}
                  alt={item.originalFilename}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => deleteMutation.mutate(item.id)}
                  className="absolute top-2 right-2 h-8 w-8 rounded-full bg-crimson/90 text-cream flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-label="Delete image"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="p-3">
                <p className="text-xs font-medium text-charcoal truncate">{item.originalFilename}</p>
                <p className="text-[11px] text-stone-muted capitalize mt-0.5">
                  {item.role} · {formatFileSize(item.sizeBytes)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
