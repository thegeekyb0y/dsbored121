"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface RefreshSessionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** e.g. "12:34" — the time that will be saved. */
  elapsedLabel: string;
  onConfirm: () => void;
}

export function RefreshSessionDialog({
  open,
  onOpenChange,
  elapsedLabel,
  onConfirm,
}: RefreshSessionDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Refresh ends this session</DialogTitle>
          <DialogDescription>
            You&apos;ve studied {elapsedLabel}. It will be saved to your stats,
            and the timer will start again from 00:00.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="flex-col sm:flex-row">
          <Button
            type="button"
            variant="secondary"
            onClick={() => onOpenChange(false)}
          >
            Keep studying
          </Button>
          <Button type="button" variant="primary" onClick={onConfirm}>
            Save &amp; refresh
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
