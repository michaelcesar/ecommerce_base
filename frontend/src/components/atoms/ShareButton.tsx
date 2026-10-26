'use client';

import { Check, Share2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';

interface ShareButtonProps {
  title: string;
  text?: string;
  url?: string;
}

/**
 * Botão "Compartilhar" usando a Web Share API quando disponível, com fallback
 * para `navigator.clipboard.writeText(url)` (mostra check + toast).
 */
export function ShareButton({ title, text, url }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const target =
      url ?? (typeof window !== 'undefined' ? window.location.href : '');
    const shareData = { title, text, url: target };
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share(shareData);
      } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(target);
        setCopied(true);
        toast.success('Link copiado para a área de transferência.');
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      /* user cancelled */
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleShare}
      aria-label="Compartilhar"
    >
      {copied ? (
        <Check className="size-4" aria-hidden="true" />
      ) : (
        <Share2 className="size-4" aria-hidden="true" />
      )}
      Compartilhar
    </Button>
  );
}
