'use client';

import {
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
  MonarchProvider,
} from '@monarch/react';

/**
 * Next.js App Router client-boundary usage proof.
 */
export function NextClientPanel() {
  return (
    <MonarchProvider defaultTheme="system" storageKey="monarch-next-demo">
      <Dialog>
        <DialogTrigger>Open Status</DialogTrigger>
        <DialogContent>
          <DialogTitle>Next.js App Router Compatible</DialogTitle>
          <Button variant="monarch">Acknowledge</Button>
        </DialogContent>
      </Dialog>
    </MonarchProvider>
  );
}
