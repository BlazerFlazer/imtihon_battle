'use client';

import { Check, Copy } from 'lucide-react';
import { useEffect, useRef, useState, type ComponentProps } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useHaptics } from '@/lib/haptics/context';
import { IconSwap } from './icon-swap';
import { SwapText } from './swap-text';

type ButtonProps = ComponentProps<typeof Button>;

/**
 * "Copy" that answers back: the copy icon turns into a tick and the label into "Copied", then
 * both turn back after a moment. A toast confirms it too, for screen readers and small screens.
 */
export function CopyButton({
  text,
  label,
  copiedLabel,
  toastText,
  failedText,
  onCopied,
  ...props
}: Omit<ButtonProps, 'onClick' | 'leftIcon' | 'children'> & {
  /** What to copy; a function is called on click (it may fetch the value). */
  text: string | (() => Promise<string> | string);
  label: string;
  copiedLabel: string;
  toastText?: string;
  failedText: string;
  onCopied?: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const haptics = useHaptics();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(typeof text === 'function' ? await text() : text);
      haptics.notify('success');
      if (toastText) toast.success(toastText);
      onCopied?.();
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      haptics.notify('error');
      toast.error(failedText);
    }
  };

  return (
    <Button
      {...props}
      onClick={() => void copy()}
      leftIcon={
        <IconSwap swapKey={copied ? 'done' : 'copy'}>{copied ? <Check /> : <Copy />}</IconSwap>
      }
    >
      <SwapText>{copied ? copiedLabel : label}</SwapText>
    </Button>
  );
}
