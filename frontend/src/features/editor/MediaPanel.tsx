'use client';

import * as React from 'react';
import { Upload, Trash2, Crop, Loader2, ImagePlus } from 'lucide-react';
import { uploadWithProgress, apiRequest, ApiError } from '@/lib/apiClient';
import { useToast } from '@/components/feedback/ToastProvider';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { CropModal } from './CropModal';
import type { MediaItem } from '@/types';

export function MediaPanel({
  invitationId,
  coverImageUrl,
  coverFocalPoint,
  galleryMedia,
  onCoverChange,
  onFocalChange,
  onGalleryChange,
}: {
  invitationId: string;
  coverImageUrl?: string | null;
  coverFocalPoint: { x: number; y: number; zoom: number };
  galleryMedia: MediaItem[];
  onCoverChange: (url: string | null) => void;
  onFocalChange: (focal: { x: number; y: number; zoom: number }) => void;
  onGalleryChange: (items: MediaItem[]) => void;
}) {
  const toast = useToast();
  const [uploadingCover, setUploadingCover] = React.useState(false);
  const [uploadingGallery, setUploadingGallery] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [cropTarget, setCropTarget] = React.useState<{
    type: 'cover' | 'gallery';
    item?: MediaItem;
    url: string;
    focal: { x: number; y: number; zoom: number };
  } | null>(null);

  const handleUpload = async (file: File, role: 'cover' | 'gallery') => {
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(file.type)) {
      toast.error('Invalid file type', 'Please upload a JPEG, PNG, WebP, or AVIF image.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File too large', 'Images must be under 10 MB.');
      return;
    }

    const fd = new FormData();
    fd.append('file', file);
    fd.append('invitationId', invitationId);
    fd.append('role', role);

    if (role === 'cover') setUploadingCover(true);
    else setUploadingGallery(true);
    setProgress(0);

    try {
      const created = await uploadWithProgress<MediaItem>('/media/upload', fd, setProgress);
      if (role === 'cover') {
        onCoverChange(created.url);
        toast.success('Cover photo uploaded');
      } else {
        onGalleryChange([...galleryMedia, created]);
        toast.success('Added to gallery');
      }
    } catch (err) {
      toast.error('Upload failed', err instanceof ApiError ? err.message : 'Check storage config.');
    } finally {
      setUploadingCover(false);
      setUploadingGallery(false);
      setProgress(0);
    }
  };

  const removeMedia = async (item: MediaItem) => {
    try {
      await apiRequest(`/media/${item.id}`, { method: 'DELETE' });
      onGalleryChange(galleryMedia.filter((m) => m.id !== item.id));
      toast.info('Photo removed');
    } catch (err) {
      toast.error('Could not delete photo', err instanceof ApiError ? err.message : 'Try again.');
    }
  };

  const handleSaveCrop = async (focal: { x: number; y: number; zoom: number }) => {
    if (!cropTarget) return;
    if (cropTarget.type === 'cover') {
      onFocalChange(focal);
      toast.success('Cover framing updated');
    } else if (cropTarget.item) {
      try {
        const updated = await apiRequest<MediaItem>(`/media/${cropTarget.item.id}`, {
          method: 'PATCH',
          body: { focalPoint: focal },
        });
        onGalleryChange(galleryMedia.map((g) => (g.id === updated.id ? updated : g)));
        toast.success('Gallery photo framing updated');
      } catch (err) {
        toast.error('Update failed', err instanceof ApiError ? err.message : 'Try again.');
      }
    }
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Cover Photo */}
      <div className="space-y-3">
        <Label>Cover Photo</Label>
        {coverImageUrl ? (
          <div className="space-y-2.5">
            <div className="aspect-[4/3] overflow-hidden rounded-xl border border-sand bg-beige relative">
              <img
                src={coverImageUrl}
                alt="Cover"
                className="h-full w-full object-cover"
                style={{
                  objectPosition: `${coverFocalPoint.x}% ${coverFocalPoint.y}%`,
                  transform: `scale(${coverFocalPoint.zoom})`,
                }}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <label className="cursor-pointer flex-1">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleUpload(f, 'cover');
                    e.target.value = '';
                  }}
                />
                <span className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full border border-sand-dark bg-cream text-xs font-medium hover:border-gold">
                  <Upload className="h-3.5 w-3.5" /> Replace
                </span>
              </label>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setCropTarget({
                    type: 'cover',
                    url: coverImageUrl,
                    focal: coverFocalPoint,
                  })
                }
              >
                <Crop className="h-3.5 w-3.5" /> Crop
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-crimson"
                onClick={() => onCoverChange(null)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ) : (
          <label className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-sand-dark bg-beige/40 p-8 text-center cursor-pointer hover:border-gold transition-colors">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleUpload(f, 'cover');
                e.target.value = '';
              }}
            />
            {uploadingCover ? (
              <>
                <Loader2 className="h-6 w-6 animate-spin text-gold mb-2" />
                <span className="text-xs text-stone-muted">Uploading... {progress}%</span>
              </>
            ) : (
              <>
                <ImagePlus className="h-6 w-6 text-gold-deep mb-2" />
                <span className="text-xs font-medium text-charcoal">Upload Cover Portrait</span>
                <span className="text-[11px] text-stone-muted mt-1">JPG, PNG, WebP · up to 10MB</span>
              </>
            )}
          </label>
        )}
      </div>

      {/* Gallery Photos */}
      <div className="space-y-3 pt-4 border-t border-sand">
        <div className="flex items-center justify-between">
          <Label>Gallery Photos ({galleryMedia.length})</Label>
          <label className="cursor-pointer">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              multiple
              className="hidden"
              onChange={(e) => {
                const files = Array.from(e.target.files || []);
                for (const f of files) {
                  void handleUpload(f, 'gallery');
                }
                e.target.value = '';
              }}
            />
            <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-sand-dark bg-cream px-3 text-xs font-medium hover:border-gold">
              {uploadingGallery ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-gold" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              Add Photos
            </span>
          </label>
        </div>

        {galleryMedia.length === 0 ? (
          <p className="text-xs text-stone-muted bg-beige/40 rounded-xl p-4 text-center">
            No gallery photos yet. Upload couple or celebration memories to showcase on your public
            invitation.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            {galleryMedia.map((img) => (
              <div
                key={img.id}
                className="group relative aspect-square rounded-xl overflow-hidden border border-sand bg-beige"
              >
                <img
                  src={img.url}
                  alt={img.captionEn || img.originalFilename}
                  className="h-full w-full object-cover"
                  style={{
                    objectPosition: `${img.focalPoint?.x ?? 50}% ${img.focalPoint?.y ?? 50}%`,
                    transform: `scale(${img.focalPoint?.zoom ?? 1})`,
                  }}
                />
                <div className="absolute inset-0 bg-charcoal/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setCropTarget({
                        type: 'gallery',
                        item: img,
                        url: img.url,
                        focal: img.focalPoint || { x: 50, y: 50, zoom: 1 },
                      })
                    }
                    className="h-8 w-8 rounded-full bg-cream text-charcoal flex items-center justify-center"
                    aria-label="Crop photo"
                  >
                    <Crop className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void removeMedia(img)}
                    className="h-8 w-8 rounded-full bg-crimson text-cream flex items-center justify-center"
                    aria-label="Delete photo"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {cropTarget && (
        <CropModal
          open={Boolean(cropTarget)}
          onOpenChange={(open) => !open && setCropTarget(null)}
          imageUrl={cropTarget.url}
          initialFocal={cropTarget.focal}
          onSave={handleSaveCrop}
        />
      )}
    </div>
  );
}
