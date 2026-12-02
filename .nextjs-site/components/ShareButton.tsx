'use client';

import { useState } from 'react';
import { trackEvent } from '@/lib/analytics';
import { ShareIcon } from '@/components/Icons';

export interface ShareConfig {
  title?: string;
  text?: string;
  url?: string;
  includeTitleInText?: boolean;
  eventAction: string;
  eventLabel?: string;
}

export type ShareConfigSource = ShareConfig | (() => ShareConfig | undefined);

interface ShareButtonProps {
  shareConfig: ShareConfigSource;
  className?: string;
  iconClassName?: string;
  label?: string;
  showLabel?: boolean;
}

export default function ShareButton({
  shareConfig,
  className = 'p-2 hover:bg-stone-100 rounded-lg transition-colors group active:scale-95',
  iconClassName = 'w-5 h-5 text-stone-700 group-hover:text-brand transition-colors',
  label = '分享',
  showLabel = false,
}: ShareButtonProps) {
  const [copied, setCopied] = useState<string | null>(null);

  const handleShare = async () => {
    const config = typeof shareConfig === 'function' ? shareConfig() : shareConfig;
    if (!config) return;

    const url = config.url || window.location.href;
    const text = config.includeTitleInText
      ? [config.title, config.text].filter(Boolean).join('\n')
      : config.text;
    const shareData = {
      title: config.title,
      text,
      url,
    };

    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share(shareData);
      } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(config.includeTitleInText ? [text, url].filter(Boolean).join('\n') : url);
        setCopied(config.includeTitleInText ? '分享内容已复制' : '链接已复制');
        window.setTimeout(() => setCopied(null), 1800);
      }
      trackEvent('share', config.eventAction, config.eventLabel || config.title);
    } catch {
      // User cancelled the native share sheet or clipboard was unavailable.
    }
  };

  return (
    <span className="relative inline-flex">
      <button type="button" onClick={handleShare} className={className} aria-label={label} title={label}>
        <ShareIcon className={iconClassName} />
        {showLabel && <span>{label}</span>}
      </button>
      {copied && (
        <span className="absolute right-0 top-full mt-2 whitespace-nowrap rounded-md border border-stone-200 bg-(--color-surface) px-2.5 py-1.5 text-xs font-semibold text-stone-700 shadow-sm">
          {copied}
        </span>
      )}
    </span>
  );
}
