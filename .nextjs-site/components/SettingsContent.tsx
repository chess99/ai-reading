'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ReadingEvents } from '@/lib/analytics';
import { BRAND_NAME } from '@/lib/brand';
import { requestUpdateCheck } from '@/lib/pwa-updates';
import {
  applyPreferences,
  DEFAULT_PREFERENCES,
  FontSizePreference,
  PREFERENCES_CHANGE_EVENT,
  readPreferences,
  ReadingPreferences,
  savePreferences,
  ThemePreference,
} from '@/lib/reading-preferences';

interface SettingsContentProps {
  onNavigate?: () => void;
}

interface BuildManifest {
  booksCount?: number;
  books?: Record<string, unknown>;
}

const themeOptions: Array<{ value: ThemePreference; label: string }> = [
  { value: 'light', label: '暖纸浅色' },
  { value: 'dark', label: '夜间深色' },
  { value: 'system', label: '跟随系统' },
];

const fontSizeOptions: Array<{ value: FontSizePreference; label: string }> = [
  { value: 'sm', label: '小' },
  { value: 'md', label: '标准' },
  { value: 'lg', label: '大' },
  { value: 'xl', label: '特大' },
];

const feedbackIssueUrl =
  'https://github.com/chess99/ai-reading/issues/new?' +
  new URLSearchParams({
    title: '反馈：',
    body: [
      '## 反馈类型',
      '<!-- Bug / 体验建议 / 内容问题 / 其他 -->',
      '',
      '## 具体描述',
      '',
      '## 相关页面',
      '<!-- 如果方便，请粘贴出现问题的页面链接 -->',
      '',
      '## 设备与浏览器',
      '<!-- 例如：iPhone Safari / Windows Chrome -->',
    ].join('\n'),
  }).toString();

export default function SettingsContent({ onNavigate }: SettingsContentProps) {
  const [preferences, setPreferences] = useState<ReadingPreferences>(DEFAULT_PREFERENCES);
  const [offlineMode, setOfflineMode] = useState(false);
  const [offlineStatus, setOfflineStatus] = useState('');
  const [isPrefetching, setIsPrefetching] = useState(false);
  const [cachedCount, setCachedCount] = useState(0);
  const [bookCount, setBookCount] = useState(0);
  const [prefetchProgress, setPrefetchProgress] = useState(0);
  const [confirmClearCache, setConfirmClearCache] = useState(false);
  const [storageStatus, setStorageStatus] = useState('');
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);
  const [updateStatus, setUpdateStatus] = useState('');

  useEffect(() => {
    const syncPrefs = () => setPreferences(readPreferences());
    syncPrefs();
    window.addEventListener(PREFERENCES_CHANGE_EVENT, syncPrefs);
    window.addEventListener('storage', syncPrefs);
    return () => {
      window.removeEventListener(PREFERENCES_CHANGE_EVENT, syncPrefs);
      window.removeEventListener('storage', syncPrefs);
    };
  }, []);

  const updatePreferences = (patch: Partial<ReadingPreferences>) => {
    const next: ReadingPreferences = { ...preferences, ...patch };
    setPreferences(next);
    savePreferences(next);
    applyPreferences(next);
  };

  const handleCheckUpdate = async () => {
    setIsCheckingUpdate(true);
    const result = await requestUpdateCheck();
    setUpdateStatus({
      available: '有更新可用', current: '已是最新版本', offline: '当前离线，联网后再检查',
      failed: '暂时无法检查，请稍后重试', unsupported: '请刷新页面获取最新内容',
    }[result]);
    setIsCheckingUpdate(false);
  };

  useEffect(() => {
    const saved = localStorage.getItem('offline-mode');
    setOfflineMode(saved === 'true');
    checkCachedBooks();
    loadBookCount();
  }, []);

  const loadBuildManifest = async (): Promise<BuildManifest | null> => {
    try {
      const response = await fetch('/build-manifest.json');
      return response.ok ? await response.json() : null;
    } catch {
      return null;
    }
  };

  const loadBookCount = async () => {
    const manifest = await loadBuildManifest();
    if (!manifest) return;
    setBookCount(manifest.booksCount ?? Object.keys(manifest.books ?? {}).length);
  };

  const checkCachedBooks = async () => {
    if (!('caches' in window)) return;
    try {
      const cache = await caches.open('reading-v2');
      const requests = await cache.keys();
      setCachedCount(
        requests.filter(r => r.url.includes('/books/') && !r.url.includes('__next')).length
      );
    } catch {}
  };

  const handleOfflineModeToggle = async () => {
    const newValue = !offlineMode;
    setOfflineStatus('');
    if (newValue && !navigator.serviceWorker?.controller) {
      setOfflineStatus('Service Worker 未就绪，请刷新页面后重试');
      return;
    }
    setOfflineMode(newValue);
    localStorage.setItem('offline-mode', String(newValue));
    ReadingEvents.trackOfflineMode(newValue);
    if (newValue) await prefetchAllBooks();
  };

  const prefetchAllBooks = async () => {
    if (!navigator.serviceWorker?.controller) {
      setOfflineStatus('Service Worker 未就绪，请刷新页面后重试');
      return;
    }
    setIsPrefetching(true);
    setPrefetchProgress(0);
    const manifest = await loadBuildManifest();
    const bookUrls = Object.keys(manifest?.books ?? {}).map(slug => `/books/${slug}/`);
    setBookCount(manifest?.booksCount ?? bookUrls.length);
    if (bookUrls.length === 0) {
      setIsPrefetching(false);
      return;
    }
    const batchSize = 5;
    for (let i = 0; i < bookUrls.length; i += batchSize) {
      navigator.serviceWorker.controller.postMessage({
        type: 'PREFETCH_BOOKS',
        data: { urls: bookUrls.slice(i, i + batchSize) },
      });
      setPrefetchProgress(Math.floor(Math.min(((i + batchSize) / bookUrls.length) * 100, 100)));
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    setIsPrefetching(false);
    setPrefetchProgress(100);
    setTimeout(checkCachedBooks, 1000);
  };

  const executeClearCache = async () => {
    try {
      const cacheNames = await caches.keys();
      await Promise.all(cacheNames.map(name => caches.delete(name)));
      setCachedCount(0);
      setConfirmClearCache(false);
      setStorageStatus('缓存已清除');
    } catch {
      setConfirmClearCache(false);
      setStorageStatus('清除缓存失败');
    }
  };

  return (
    <div>
      {/* 阅读外观 */}
      <div className="settings-section">
        <h2 className="font-bold text-stone-950 mb-3">阅读外观</h2>

        <div className="space-y-4">
          <div>
            <p className="text-sm font-medium text-stone-700 mb-2">界面主题</p>
            <div role="group" aria-label="界面主题" className="grid grid-cols-3 gap-2">
              {themeOptions.map(option => {
                const active = preferences.theme === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updatePreferences({ theme: option.value })}
                    className={`min-h-10 rounded-lg border px-3 text-sm font-semibold transition-colors ${
                      active
                        ? 'border-brand/50 bg-brand/12 text-brand'
                        : 'border-(--color-border) bg-(--color-surface) text-stone-700 hover:bg-(--color-surface-muted)'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-stone-700 mb-2">正文字号</p>
            <div role="group" aria-label="正文字号" className="grid grid-cols-4 gap-2">
              {fontSizeOptions.map(option => {
                const active = preferences.fontSize === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updatePreferences({ fontSize: option.value })}
                    className={`min-h-10 rounded-lg border px-2 text-sm font-semibold transition-colors ${
                      active
                        ? 'border-brand/50 bg-brand/12 text-brand'
                        : 'border-(--color-border) bg-(--color-surface) text-stone-700 hover:bg-(--color-surface-muted)'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
            <p
              className="mt-3 rounded-lg bg-(--color-field) px-3.5 py-2.5 text-stone-700"
              style={{ fontSize: 'var(--reader-font-size)', lineHeight: 'var(--reader-line-height)' }}
            >
              阅读时，清晰的版面与合眼的字距能让人更久地留在思考里。
            </p>
          </div>
        </div>
      </div>

      {/* 离线模式 */}
      <div className="settings-section">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h2 className="font-bold text-stone-950 mb-1">离线模式</h2>
            <p className="text-sm text-stone-600">开启后将缓存站内全部书籍解读，方便无网络时离线阅读</p>
          </div>
          <button
            role="switch"
            aria-label="离线模式"
            aria-checked={offlineMode}
            onClick={handleOfflineModeToggle}
            disabled={isPrefetching}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full before:absolute before:-inset-y-3 before:inset-x-0 transition-colors focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 ${
              offlineMode ? 'bg-brand' : 'bg-stone-300'
            } ${isPrefetching ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${offlineMode ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>
        {offlineStatus && (
          <p role="status" className="mb-3 text-sm font-medium text-brand">{offlineStatus}</p>
        )}
        {isPrefetching && (
          <div className="mt-3">
            <div className="flex items-center justify-between text-sm text-stone-600 mb-2">
              <span>下载中...</span>
              <span>{prefetchProgress}%</span>
            </div>
            <div className="h-2 bg-stone-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-brand transition-all duration-300"
                style={{ width: `${prefetchProgress}%` }}
              />
            </div>
          </div>
        )}
        <div className="mt-3 rounded-lg bg-(--color-field) px-3 py-2.5">
          <div className="flex items-center justify-between text-sm">
            <span className="text-stone-600">已缓存书籍</span>
            <span className="font-semibold text-stone-950">{cachedCount} / {bookCount}</span>
          </div>
        </div>
      </div>

      {/* 存储管理 */}
      <div className="settings-section">
        <h2 className="font-bold text-stone-950 mb-3">存储管理</h2>
        {confirmClearCache ? (
          <div className="rounded-lg border border-(--color-border) bg-(--color-field) p-3.5">
            <p className="text-sm font-medium text-stone-800 mb-3">确定要清除所有缓存吗？这将删除所有已下载的离线书籍。</p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={executeClearCache}
                className="min-h-10 rounded-lg bg-(--color-cta-bg) px-4 text-sm font-semibold text-(--color-cta-text) transition-opacity hover:opacity-85"
              >
                确认清除
              </button>
              <button
                type="button"
                onClick={() => setConfirmClearCache(false)}
                className="min-h-10 rounded-lg border border-(--color-border) bg-(--color-surface) px-4 text-sm font-semibold text-stone-700 hover:bg-(--color-surface-muted)"
              >
                取消
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => { setStorageStatus(''); setConfirmClearCache(true); }}
            className="min-h-11 px-4 py-2 border border-(--color-border) text-stone-700 rounded-lg font-semibold hover:bg-(--color-surface-muted) transition-colors active:scale-[0.99]"
          >
            清除所有缓存
          </button>
        )}
        {storageStatus && (
          <p role="status" className="mt-2.5 text-sm text-stone-600">{storageStatus}</p>
        )}
      </div>

      {/* 反馈与补充 */}
      <div className="settings-section">
        <h2 className="font-bold text-stone-950 mb-1">反馈与补充</h2>
        <p className="mb-3 text-sm leading-6 text-stone-600">
          没有找到想看的书？可以提交书名和作者，请求补充到书库。
        </p>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <Link
            href="/request-book"
            prefetch={false}
            onClick={onNavigate}
            className="inline-flex min-h-11 items-center rounded-lg bg-(--color-cta-bg) px-4 text-sm font-semibold text-(--color-cta-text) transition-opacity hover:opacity-85"
          >
            申请加入书库
          </Link>
          <a
            href={feedbackIssueUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 text-sm text-stone-600 transition-colors hover:text-brand"
          >
            <span>遇到 Bug 或内容问题？</span>
            <span className="font-bold text-brand whitespace-nowrap">提交反馈 →</span>
          </a>
        </div>
      </div>

      {/* 站点信息 */}
      <div className="settings-section">
        <h2 className="font-bold text-stone-950 mb-3">站点信息</h2>
        <div className="divide-y divide-(--color-border) text-sm">
          <div className="flex items-center justify-between gap-3 py-2.5">
            <div>
              <p className="font-semibold text-stone-950">版本更新</p>
              <p aria-live="polite" className="mt-0.5 leading-5 text-stone-500">{updateStatus || '检查最新内容和版本'}</p>
            </div>
            <button onClick={handleCheckUpdate} disabled={isCheckingUpdate}
              className="min-h-11 shrink-0 rounded-lg border border-(--color-border) px-3 font-semibold text-stone-700 hover:bg-(--color-surface-muted) disabled:opacity-50">
              {isCheckingUpdate ? '检查中…' : '检查更新'}
            </button>
          </div>
          <Link
            href="/listen"
            prefetch={false}
            onClick={onNavigate}
            className="flex items-center justify-between gap-3 rounded-md py-2.5 transition-colors hover:text-brand"
          >
            <span>
              <span className="block font-semibold text-stone-950">订阅收听</span>
              <span className="mt-0.5 block leading-5 text-stone-500">用全文 RSS 在朗读器中听书籍解读与主题阅读</span>
            </span>
            <span className="font-bold text-brand">→</span>
          </Link>
          <Link
            href="/about"
            prefetch={false}
            onClick={onNavigate}
            className="flex items-center justify-between gap-3 rounded-md py-2.5 transition-colors hover:text-brand"
          >
            <span>
              <span className="block font-semibold text-stone-950">关于{BRAND_NAME}</span>
              <span className="mt-0.5 block leading-5 text-stone-500">内容整理方式、使用边界与质量标准</span>
            </span>
            <span className="font-bold text-brand">→</span>
          </Link>
          <a
            href="https://github.com/chess99/ai-reading"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between gap-3 rounded-md py-2.5 transition-colors hover:text-brand"
          >
            <span className="font-semibold text-stone-700">GitHub 仓库</span>
            <span className="font-bold text-brand">→</span>
          </a>
        </div>
      </div>
    </div>
  );
}
