'use client';

import * as React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

export function CropModal({
  open,
  onOpenChange,
  imageUrl,
  initialFocal,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  imageUrl: string;
  initialFocal: { x: number; y: number; zoom: number };
  onSave: (focal: { x: number; y: number; zoom: number }) => void;
}) {
  const [x, setX] = React.useState(initialFocal.x);
  const [y, setY] = React.useState(initialFocal.y);
  const [zoom, setZoom] = React.useState(initialFocal.zoom);

  React.useEffect(() => {
    setX(initialFocal.x);
    setY(initialFocal.y);
    setZoom(initialFocal.zoom);
  }, [initialFocal, open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Crop &amp; Reposition Focal Point</DialogTitle>
          <DialogDescription>
            Adjust horizontal position, vertical position, and zoom level for the framed photo.
          </DialogDescription>
        </DialogHeader>

        <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl border border-gold/40 bg-beige relative">
          <img
            src={imageUrl}
            alt="Crop preview"
            className="h-full w-full object-cover transition-transform duration-100"
            style={{
              objectPosition: `${x}% ${y}%`,
              transform: `scale(${zoom})`,
            }}
          />
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex justify-between">
              <Label>Horizontal Focus</Label>
              <span className="text-xs text-stone-muted">{Math.round(x)}%</span>
            </div>
            <Slider value={[x]} min={0} max={100} step={1} onValueChange={([v]) => setX(v ?? 50)} />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between">
              <Label>Vertical Focus</Label>
              <span className="text-xs text-stone-muted">{Math.round(y)}%</span>
            </div>
            <Slider value={[y]} min={0} max={100} step={1} onValueChange={([v]) => setY(v ?? 50)} />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between">
              <Label>Zoom</Label>
              <span className="text-xs text-stone-muted">{zoom.toFixed(2)}×</span>
            </div>
            <Slider
              value={[zoom]}
              min={1}
              max={2.2}
              step={0.05}
              onValueChange={([v]) => setZoom(v ?? 1)}
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant="gold"
            size="sm"
            onClick={() => {
              onSave({ x, y, zoom });
              onOpenChange(false);
            }}
          >
            Apply Framing
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
