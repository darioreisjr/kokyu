'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

import type { AvatarCropDialogProps } from './AvatarCropDialog';

const loadAvatarCropDialog = () => import('./AvatarCropDialog');

const AvatarCropDialog = dynamic(() => loadAvatarCropDialog().then((m) => m.AvatarCropDialog), {
  ssr: false,
});

/**
 * Same props and behavior as `AvatarCropDialog`, minus its weight on
 * first load: the cropper (`react-easy-crop`) and the `Slider` it uses
 * live in their own chunk, since the dialog only ever appears after
 * the user picks a photo.
 *
 * - The chunk is preloaded once the browser is idle after mount, so
 *   it's already there by the time a file is chosen (no wait on the
 *   first open).
 * - The real dialog mounts on its first `open` and then stays mounted,
 *   so MUI's close transition still plays exactly as before.
 */
export function LazyAvatarCropDialog(props: AvatarCropDialogProps) {
  const [hasOpened, setHasOpened] = useState(props.open);
  if (props.open && !hasOpened) {
    setHasOpened(true);
  }

  useEffect(() => {
    const preload = () => void loadAvatarCropDialog();
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(preload);
      return () => window.cancelIdleCallback(id);
    }
    const timeout = window.setTimeout(preload, 1);
    return () => window.clearTimeout(timeout);
  }, []);

  return hasOpened ? <AvatarCropDialog {...props} /> : null;
}
