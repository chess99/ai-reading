'use client';

import type { RefObject } from 'react';
import Link from 'next/link';
import { navigationCurrent } from '@/lib/navigation-section';
import { usePathname, useRouter } from 'next/navigation';
import { getStoredPreviousPath } from '@/lib/navigation-history';
import { SearchIcon, SettingsIcon, SidebarIcon, TocIcon } from '@/components/Icons';
import ShareButton, { type ShareConfigSource } from '@/components/ShareButton';
import { BRAND_NAME } from '@/lib/brand';

interface HeaderProps {
  mode?: 'home' | 'book';
  bookTitle?: string;
  shareConfig?: ShareConfigSource;
  onTocClick?: () => void;
  tocExpanded?: boolean;
  onMenuClick?: () => void;
  onSettingsClick?: () => void;
  sidebarExpanded?: boolean;
  sidebarControls?: string;
  progressRef?: RefObject<HTMLDivElement | null>;
}

const desktopNav = [
  { href: '/', label: '首页' },
  { href: '/topics', label: '主题' },
  { href: '/library', label: '书库' },
] as const;

export default function Header({ mode = 'home', bookTitle, shareConfig, onTocClick, tocExpanded, onMenuClick, onSettingsClick, sidebarExpanded, sidebarControls, progressRef }: HeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchCurrent = navigationCurrent(pathname, '/search');
  const aboutCurrent = navigationCurrent(pathname, '/about');
  // 两侧预留相同宽度；分享和目录并排时需容纳两个 44px 点击区及其间距。
  const mobileSideWidth = shareConfig && onTocClick ? '[--header-side:5.625rem]' : '[--header-side:3.5rem]';

  const handleBack = () => {
    if (typeof window !== 'undefined' && getStoredPreviousPath(window.sessionStorage)) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  return (
    <header className={`app-header sticky top-0 z-50 bg-(--color-surface) border-b border-stone-200/80 shadow-[0_1px_0_rgba(79,58,35,0.08)] ${mode === 'home' ? 'hidden md:block' : 'block'}`}>
      <div className="mx-auto w-full px-4 md:px-6">
        {/* Desktop header */}
        <div className="hidden md:flex items-center justify-between gap-4 h-16">
          <div className="flex items-center gap-2 lg:gap-3 min-w-0">
            <button
              onClick={onMenuClick}
              className={`touch-icon inline-flex -ml-2 transition-colors active:scale-95 ${
                sidebarExpanded
                  ? 'bg-brand/12 text-brand'
                  : 'text-stone-600 hover:bg-stone-100 hover:text-stone-950'
              }`}
              aria-label={sidebarExpanded ? '收起书库索引' : '打开书库索引'}
              aria-expanded={sidebarExpanded}
              aria-controls={sidebarControls}
              title={sidebarExpanded ? '收起书库索引' : '打开书库索引'}
            >
              <SidebarIcon className="w-5 h-5" />
            </button>
            <Link
              href="/"
              className="inline-flex min-h-11 items-center whitespace-nowrap text-lg lg:text-xl font-black hover:opacity-80 transition-opacity heading-gradient"
            >
              {BRAND_NAME}
            </Link>
            <span aria-hidden="true" className="mx-1 h-4 w-px shrink-0 bg-stone-200 lg:mx-1.5" />
            <nav aria-label="主导航" className="flex items-center gap-1">
              {desktopNav.map(item => {
                const active = navigationCurrent(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active}
                    className={`flex h-10 items-center rounded-lg px-3.5 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 ${
                      active ? 'bg-brand/10 text-brand' : 'text-stone-600 hover:bg-stone-100/80 hover:text-stone-950'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-1.5 lg:gap-2 shrink-0">
            <Link
              href="/search"
              aria-current={searchCurrent}
              aria-label="搜索书名、作者或正文"
              className={`inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm transition-colors lg:w-52 xl:w-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 ${
                searchCurrent
                  ? 'border-brand/40 bg-brand/10 text-brand font-semibold'
                  : 'border-(--color-card-border) bg-(--color-field) text-stone-500 hover:border-brand/35 hover:bg-(--color-field-hover) hover:text-stone-700'
              }`}
            >
              <SearchIcon className="h-4 w-4 shrink-0" />
              <span className="truncate lg:hidden">搜索</span>
              <span className="hidden flex-1 truncate text-left lg:inline">搜索书名或正文</span>
              <kbd
                aria-hidden="true"
                className={`hidden lg:inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[11px] leading-none ${
                  searchCurrent
                    ? 'border-brand/30 bg-(--color-surface)/75 text-brand'
                    : 'border-(--color-card-border) bg-(--color-surface) text-stone-400'
                }`}
              >
                /
              </kbd>
            </Link>
            <Link
              href="/about"
              prefetch={false}
              aria-current={aboutCurrent}
              className={`inline-flex h-10 items-center rounded-lg px-3 text-sm whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 ${
                aboutCurrent
                  ? 'bg-brand/10 text-brand font-semibold'
                  : 'font-medium text-stone-600 hover:bg-stone-100/80 hover:text-stone-950'
              }`}
            >
              关于
            </Link>
            <button
              onClick={onSettingsClick}
              className="touch-icon inline-flex hover:bg-stone-100 group active:scale-95"
              aria-label="设置"
              title="设置"
            >
              <SettingsIcon className="w-5 h-5 text-stone-700 group-hover:text-brand transition-colors" />
            </button>
          </div>
        </div>

        {/* Mobile header (hidden on home/topics/library/settings via outer class) */}
        <div className={`grid h-14 grid-cols-[var(--header-side)_minmax(0,1fr)_var(--header-side)] items-center md:hidden ${mobileSideWidth}`}>
          {mode === 'book' ? (
            <button
              onClick={handleBack}
              className="flex min-h-11 justify-self-start items-center gap-1 text-stone-800 font-semibold text-sm -ml-1 px-1 min-w-[56px] active:scale-95"
              aria-label="返回"
            >
              <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span>返回</span>
            </button>
          ) : (
            <div className="w-[56px]" />
          )}

          <div className="min-w-0 px-2 text-center">
            {mode === 'book' ? (
              <span className="block truncate text-sm font-semibold text-stone-950">
                {bookTitle}
              </span>
            ) : (
              <Link href="/" className="text-xl font-black hover:opacity-80 transition-opacity heading-gradient">
                {BRAND_NAME}
              </Link>
            )}
          </div>

          <div className="flex items-center gap-0.5 justify-self-end">
            {mode === 'book' && shareConfig && (
              <ShareButton shareConfig={shareConfig} className="touch-icon inline-flex hover:bg-stone-100 group active:scale-95" />
            )}
            {mode === 'book' && onTocClick && (
              <button
                onClick={onTocClick}
                className={`touch-icon inline-flex transition-colors active:scale-95 ${
                  tocExpanded
                    ? 'bg-brand/12 text-brand'
                    : 'text-stone-700 hover:bg-stone-100'
                }`}
                aria-label={tocExpanded ? '收起目录' : '打开目录'}
                aria-expanded={tocExpanded}
                aria-controls="book-toc-drawer"
                title={tocExpanded ? '收起目录' : '打开目录'}
              >
                <TocIcon className="w-5 h-5" />
              </button>
            )}
            {mode === 'home' && (
              <button
                onClick={onSettingsClick}
                className="touch-icon inline-flex hover:bg-stone-100 group active:scale-95"
                aria-label="设置"
                title="设置"
              >
                <SettingsIcon className="w-5 h-5 text-stone-700 group-hover:text-brand transition-colors" />
              </button>
            )}
          </div>
        </div>
      </div>
      {mode === 'book' && (
        <div ref={progressRef} aria-hidden="true" className="reading-progress-bar" />
      )}
    </header>
  );
}
