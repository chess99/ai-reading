export interface ShareConfig {
  title?: string;
  text?: string;
  url?: string;
  shareAsLink?: boolean;
  eventAction: string;
  eventLabel?: string;
}

export function getSharePayload(config: ShareConfig, currentUrl: string) {
  const { title, text, shareAsLink } = config;
  const url = config.url || currentUrl;

  // Android Chrome 会把 text 和 URL 拼成普通文本，微信因此无法生成链接卡片。
  return {
    shareData: shareAsLink ? { title, url } : { title, text, url },
    clipboardText: shareAsLink ? [title, text, url].filter(Boolean).join('\n') : url,
  };
}
