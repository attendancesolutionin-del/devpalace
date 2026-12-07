'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Copy,
  Eye,
  EyeOff,
  HardDrive,
  Image as ImageIcon,
  Loader2,
  Pencil,
  RefreshCw,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  MEDIA_CATEGORIES,
  type MediaCategory,
  type MediaItem,
} from '../../lib/shared/schemas';
import { cleanMediaCaption, mediaSrc, mediaThumbSrc } from '../../lib/shared/media';

/* ------------------------------------------------------------------ */
/* Shared styles                                                       */
/* ------------------------------------------------------------------ */

const labelCls = 'block text-[12px] font-semibold text-[var(--dp-text-secondary)] mb-1';
const fieldCls =
  'w-full px-3 py-2 rounded-[8px] border border-[var(--dp-border-strong)] bg-white text-[14px] text-[var(--dp-text)] focus:border-[var(--dp-berry)] focus:outline-none';
const btnPrimary =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[8px] text-[13px] font-semibold bg-[var(--dp-berry-dark)] text-white hover:bg-[var(--dp-berry-deep)] disabled:opacity-50 cursor-pointer';
const btnGhost =
  'inline-flex items-center justify-center gap-2 px-3 py-2 rounded-[8px] text-[13px] font-semibold border border-[var(--dp-border-strong)] text-[var(--dp-text)] hover:bg-[#F7F5F2] disabled:opacity-50 cursor-pointer';
const btnIcon =
  'p-2 rounded-[7px] hover:bg-[#F7F5F2] text-[var(--dp-text-secondary)] cursor-pointer disabled:opacity-40';

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

interface MediaUsageEntry {
  label: string;
  path: string;
}
type MediaUsageMap = Record<string, MediaUsageEntry[]>;

interface SupabaseHealth {
  configured: boolean;
  reachable: boolean;
  bucket: string;
  message: string;
}

interface UploadTask {
  key: string;
  file: File;
  preview: string;
  alt: string;
  caption: string;
  category: MediaCategory;
  status: 'queued' | 'uploading' | 'done' | 'error';
  progress: number;
  error?: string;
}

type StatusFilter = 'all' | 'published' | 'hidden' | 'featured';
type SortOrder = 'newest' | 'oldest' | 'manual';

interface MediaLibraryProps {
  apiFetch: <T>(url: string, opts?: RequestInit) => Promise<T>;
  token: string;
  onSaved: (message: string) => void;
  onError: (message: string) => void;
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function formatBytes(bytes: number): string {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function altFromFilename(name: string, category: MediaCategory): string {
  const base = name
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const readable = base.length >= 3 ? `${base} — ` : '';
  return `${readable}Dev Palace ${category.replace(/-/g, ' ')} photograph`.slice(0, 240);
}

function uploadWithProgress(
  url: string,
  form: FormData,
  token: string,
  onProgress: (fraction: number) => void,
): Promise<MediaItem> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) onProgress(event.loaded / event.total);
    };
    xhr.onload = () => {
      let body: unknown = {};
      try {
        body = JSON.parse(xhr.responseText);
      } catch {
        body = {};
      }
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(body as MediaItem);
      } else {
        reject(new Error((body as { error?: string }).error || `Upload failed (${xhr.status})`));
      }
    };
    xhr.onerror = () => reject(new Error('Network error while uploading. Please retry.'));
    xhr.ontimeout = () => reject(new Error('The upload timed out. Please retry.'));
    xhr.timeout = 90_000;
    xhr.send(form);
  });
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export function AdminMediaLibrary({ apiFetch, token, onSaved, onError }: MediaLibraryProps) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [usage, setUsage] = useState<MediaUsageMap>({});
  const [storage, setStorage] = useState<SupabaseHealth | null>(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'all' | MediaCategory>('all');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [sort, setSort] = useState<SortOrder>('newest');

  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);

  const [queue, setQueue] = useState<UploadTask[]>([]);
  const [defaultCategory, setDefaultCategory] = useState<MediaCategory>('banquet-hall');
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [editing, setEditing] = useState<MediaItem | null>(null);
  const [editForm, setEditForm] = useState({
    altText: '',
    caption: '',
    category: 'banquet-hall' as MediaCategory,
    published: true,
    featured: false,
    isSamplePreview: false,
    focalPointX: 50,
    focalPointY: 50,
  });
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState('');

  const [lightboxId, setLightboxId] = useState<string | null>(null);
  const [deleteTargets, setDeleteTargets] = useState<MediaItem[] | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const reload = useCallback(async () => {
    const [mediaItems, usageMap, health] = await Promise.all([
      apiFetch<MediaItem[]>('/api/admin/media'),
      apiFetch<MediaUsageMap>('/api/admin/media/usage').catch(() => ({})),
      apiFetch<SupabaseHealth>('/api/admin/media/storage').catch(() => null),
    ]);
    setItems(mediaItems);
    setUsage(usageMap);
    setStorage(health);
    setSelected((current) => {
      const next = new Set([...current].filter((id) => mediaItems.some((m) => m.id === id)));
      return next.size === current.size ? current : next;
    });
  }, [apiFetch]);

  useEffect(() => {
    setLoading(true);
    reload()
      .catch((err) => onError(err instanceof Error ? err.message : 'Could not load the media library.'))
      .finally(() => setLoading(false));
  }, [reload, onError]);

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    const list = items.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (status === 'published' && !item.published) return false;
      if (status === 'hidden' && item.published) return false;
      if (status === 'featured' && !item.featured) return false;
      if (!needle) return true;
      return `${item.altText} ${item.caption} ${item.category} ${item.id}`
        .toLowerCase()
        .includes(needle);
    });
    return [...list].sort((a, b) => {
      if (sort === 'manual') return a.sortOrder - b.sortOrder;
      const direction = sort === 'newest' ? -1 : 1;
      return direction * a.uploadedAt.localeCompare(b.uploadedAt);
    });
  }, [items, search, category, status, sort]);

  const stats = useMemo(
    () => ({
      total: items.length,
      published: items.filter((m) => m.published).length,
      hidden: items.filter((m) => !m.published).length,
      featured: items.filter((m) => m.featured).length,
      supabase: items.filter((m) => m.storageProvider === 'supabase').length,
      local: items.filter((m) => m.storageProvider === 'local').length,
      asset: items.filter((m) => m.storageProvider === 'asset').length,
    }),
    [items],
  );

  const lightboxItem = lightboxId ? items.find((m) => m.id === lightboxId) ?? null : null;
  const lightboxIndex = lightboxItem ? filtered.findIndex((m) => m.id === lightboxItem.id) : -1;

  useEffect(() => {
    if (!lightboxItem) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setLightboxId(null);
      if (event.key === 'ArrowRight' && lightboxIndex >= 0) {
        const next = filtered[(lightboxIndex + 1) % filtered.length];
        if (next) setLightboxId(next.id);
      }
      if (event.key === 'ArrowLeft' && lightboxIndex >= 0) {
        const prev = filtered[(lightboxIndex - 1 + filtered.length) % filtered.length];
        if (prev) setLightboxId(prev.id);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxItem, lightboxIndex, filtered]);

  /* ---------------------------- uploads ---------------------------- */

  function enqueueFiles(files: FileList | File[]) {
    const accepted: UploadTask[] = [];
    const rejected: string[] = [];
    for (const file of Array.from(files)) {
      if (!ACCEPTED_TYPES.includes(file.type)) {
        rejected.push(`${file.name} is not a JPEG, PNG, or WebP file`);
        continue;
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        rejected.push(`${file.name} is larger than 10 MB`);
        continue;
      }
      accepted.push({
        key: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        preview: URL.createObjectURL(file),
        alt: altFromFilename(file.name, defaultCategory),
        caption: '',
        category: defaultCategory,
        status: 'queued',
        progress: 0,
      });
    }
    if (rejected.length > 0) onError(rejected.join(' · '));
    if (accepted.length > 0) setQueue((current) => [...current, ...accepted]);
  }

  function updateTask(key: string, patch: Partial<UploadTask>) {
    setQueue((current) => current.map((task) => (task.key === key ? { ...task, ...patch } : task)));
  }

  async function startUploads() {
    const pending = queue.filter((task) => task.status === 'queued');
    if (pending.length === 0) return;
    let uploaded = 0;
    for (const task of pending) {
      updateTask(task.key, { status: 'uploading', progress: 0.02, error: undefined });
      try {
        const form = new FormData();
        form.append('file', task.file);
        form.append('altText', task.alt.trim());
        form.append('caption', task.caption.trim());
        form.append('category', task.category);
        form.append('published', 'true');
        form.append('featured', 'false');
        const item = await uploadWithProgress('/api/admin/media/upload', form, token, (fraction) =>
          updateTask(task.key, { progress: Math.max(0.02, fraction) }),
        );
        updateTask(task.key, { status: 'done', progress: 1 });
        setItems((current) => [item, ...current.filter((m) => m.id !== item.id)]);
        uploaded += 1;
      } catch (err) {
        updateTask(task.key, {
          status: 'error',
          error: err instanceof Error ? err.message : 'Upload failed',
        });
      }
    }
    await reload().catch(() => undefined);
    if (uploaded > 0) {
      onSaved(`${uploaded} photograph${uploaded === 1 ? '' : 's'} optimized and stored.`);
      setQueue((current) => {
        current.filter((task) => task.status === 'done').forEach((task) => URL.revokeObjectURL(task.preview));
        return current.filter((task) => task.status !== 'done');
      });
    }
  }

  /* --------------------------- metadata ---------------------------- */

  function openEditor(item: MediaItem) {
    setEditing(item);
    setEditError('');
    setEditForm({
      altText: item.altText,
      caption: cleanMediaCaption(item.caption),
      category: item.category,
      published: item.published,
      featured: item.featured,
      isSamplePreview: item.isSamplePreview,
      focalPointX: item.focalPointX,
      focalPointY: item.focalPointY,
    });
  }

  async function saveEditor() {
    if (!editing) return;
    if (editForm.altText.trim().length < 3) {
      setEditError('Alt text is required so the photograph is accessible.');
      return;
    }
    setEditSaving(true);
    setEditError('');
    try {
      const saved = await apiFetch<MediaItem>(`/api/admin/media/${editing.id}`, {
        method: 'PUT',
        body: JSON.stringify({ ...editForm, revision: editing.revision }),
      });
      setItems((current) => current.map((m) => (m.id === saved.id ? saved : m)));
      setEditing(null);
      onSaved('Photograph details saved.');
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Could not save this photograph.');
    } finally {
      setEditSaving(false);
    }
  }

  async function togglePublished(item: MediaItem) {
    try {
      const saved = await apiFetch<MediaItem>(`/api/admin/media/${item.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          revision: item.revision,
          altText: item.altText,
          caption: cleanMediaCaption(item.caption),
          category: item.category,
          focalPointX: item.focalPointX,
          focalPointY: item.focalPointY,
          published: !item.published,
          featured: item.featured,
          isSamplePreview: item.isSamplePreview,
        }),
      });
      setItems((current) => current.map((m) => (m.id === saved.id ? saved : m)));
      onSaved(saved.published ? 'Photograph published to the gallery.' : 'Photograph hidden from the gallery.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Could not update this photograph.');
    }
  }

  async function replaceImage(item: MediaItem, file: File) {
    if (!ACCEPTED_TYPES.includes(file.type) || file.size > MAX_UPLOAD_BYTES) {
      onError('Choose a JPEG, PNG, or WebP photograph up to 10 MB.');
      return;
    }
    setBusy(true);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('altText', item.altText);
      form.append('caption', cleanMediaCaption(item.caption));
      form.append('category', item.category);
      form.append('replaceId', item.id);
      form.append('focalPointX', String(item.focalPointX));
      form.append('focalPointY', String(item.focalPointY));
      await uploadWithProgress('/api/admin/media/upload', form, token, () => undefined);
      await reload();
      onSaved('Photograph replaced — every page slot now uses the new image.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Replacement failed.');
    } finally {
      setBusy(false);
    }
  }

  /* ---------------------------- deletion --------------------------- */

  function requestDelete(targets: MediaItem[]) {
    setDeleteTargets(targets);
  }

  async function confirmDelete() {
    if (!deleteTargets || deleteTargets.length === 0) return;
    setDeleteBusy(true);
    try {
      if (deleteTargets.length === 1) {
        await apiFetch(`/api/admin/media/${deleteTargets[0].id}`, { method: 'DELETE' });
      } else {
        await apiFetch('/api/admin/media/bulk', {
          method: 'POST',
          body: JSON.stringify({ action: 'delete', ids: deleteTargets.map((m) => m.id) }),
        });
      }
      const removed = new Set(deleteTargets.map((m) => m.id));
      setItems((current) => current.filter((m) => !removed.has(m.id)));
      setSelected(new Set());
      setDeleteTargets(null);
      onSaved(`${removed.size} photograph${removed.size === 1 ? '' : 's'} deleted.`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Could not delete the selected photograph(s).');
    } finally {
      setDeleteBusy(false);
    }
  }

  /* ----------------------------- bulk ------------------------------ */

  async function runBulk(action: 'publish' | 'hide' | 'feature' | 'unfeature') {
    if (selected.size === 0) return;
    setBusy(true);
    try {
      await apiFetch('/api/admin/media/bulk', {
        method: 'POST',
        body: JSON.stringify({ action, ids: [...selected] }),
      });
      await reload();
      setSelected(new Set());
      onSaved(`Updated ${selected.size} photograph${selected.size === 1 ? '' : 's'}.`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Bulk update failed.');
    } finally {
      setBusy(false);
    }
  }

  function toggleSelection(id: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function copyUrl(item: MediaItem) {
    try {
      const src = mediaSrc(item);
      const absolute = src.startsWith('http')
        ? src
        : new URL(src, window.location.origin).toString();
      await navigator.clipboard.writeText(absolute);
      onSaved('Image URL copied.');
    } catch {
      onError('The browser blocked clipboard access.');
    }
  }

  /* ----------------------------- render ---------------------------- */

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-[13px] text-[var(--dp-text-muted)] py-10">
        <Loader2 className="w-4 h-4 animate-spin" /> Loading the media library…
      </div>
    );
  }

  const deleteUsages = deleteTargets
    ? deleteTargets.flatMap((item) => (usage[item.id] ?? []).map((entry) => ({ ...entry, id: item.id })))
    : [];

  return (
    <div className="space-y-6">
      {/* Storage + stats */}
      <section className="grid grid-cols-1 xl:grid-cols-[1.5fr_1fr] gap-4">
        <div className="bg-white rounded-[14px] border border-[var(--dp-border)] p-5">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-[10px] bg-[var(--dp-surface-soft)] flex items-center justify-center shrink-0">
              <Cloud className="w-5 h-5 text-[var(--dp-berry-dark)]" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold text-[var(--dp-text)]">Image storage</h2>
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    storage?.reachable
                      ? 'bg-[#E8F5EC] text-[#1D6B3A]'
                      : storage?.configured
                        ? 'bg-[#FDF3E1] text-[#8A5A12]'
                        : 'bg-[#F2F0ED] text-[#6B6257]'
                  }`}
                >
                  {storage?.reachable ? 'Supabase connected' : storage?.configured ? 'Needs attention' : 'Local fallback'}
                </span>
              </div>
              <p className="mt-1 text-[13px] leading-relaxed text-[var(--dp-text-secondary)]">
                {storage?.message ||
                  'Uploads are optimized to WebP and stored in the persistent DATA_DIR. Configure Supabase to serve them from cloud storage.'}
              </p>
              <div className="mt-3 flex flex-wrap gap-4 text-[12px] text-[var(--dp-text-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <Cloud className="w-3.5 h-3.5" /> {stats.supabase} on Supabase
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <HardDrive className="w-3.5 h-3.5" /> {stats.local} local
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5" /> {stats.asset} bundled
                </span>
              </div>
              {!storage?.configured ? (
                <details className="mt-3 text-[12px] text-[var(--dp-text-secondary)]">
                  <summary className="cursor-pointer font-semibold text-[var(--dp-berry-dark)]">
                    How to enable Supabase Storage
                  </summary>
                  <ol className="mt-2 ml-4 list-decimal space-y-1">
                    <li>Create a Supabase project and a public Storage bucket (for example dev-palace-media).</li>
                    <li>Set SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and SUPABASE_BUCKET in .env.local.</li>
                    <li>Restart the site. New uploads are stored in Supabase automatically.</li>
                  </ol>
                </details>
              ) : null}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-2 gap-3">
          {[
            { label: 'Photographs', value: stats.total },
            { label: 'Published', value: stats.published },
            { label: 'Hidden', value: stats.hidden },
            { label: 'Featured strip', value: stats.featured },
          ].map((card) => (
            <div
              key={card.label}
              className="bg-white rounded-[12px] border border-[var(--dp-border)] px-4 py-3"
            >
              <p className="text-[11px] uppercase tracking-wider text-[var(--dp-text-muted)]">{card.label}</p>
              <p className="text-2xl font-semibold text-[var(--dp-text)] tabular-nums">{card.value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Upload */}
      <section className="bg-white rounded-[14px] border border-[var(--dp-border)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[var(--dp-text)]">Upload photographs</h2>
            <p className="text-[12px] text-[var(--dp-text-muted)]">
              JPEG, PNG or WebP up to 10 MB. Each upload is auto-rotated, capped at 2400px, converted to WebP and given a card thumbnail before it reaches storage.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-[12px] font-semibold text-[var(--dp-text-secondary)]" htmlFor="upload-category">
              Category
            </label>
            <select
              id="upload-category"
              value={defaultCategory}
              onChange={(e) => setDefaultCategory(e.target.value as MediaCategory)}
              className={`${fieldCls} w-40 py-1.5`}
            >
              {MEDIA_CATEGORIES.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            if (event.dataTransfer.files.length > 0) enqueueFiles(event.dataTransfer.files);
          }}
          className={`rounded-[12px] border-2 border-dashed p-6 text-center transition-colors ${
            dragging ? 'border-[var(--dp-berry)] bg-[var(--dp-surface-soft)]' : 'border-[var(--dp-border-strong)] bg-[#FCFBF9]'
          }`}
        >
          <Upload className="w-6 h-6 mx-auto text-[var(--dp-text-muted)]" />
          <p className="mt-2 text-[13px] font-medium text-[var(--dp-text)]">
            Drag and drop photographs here
          </p>
          <p className="text-[12px] text-[var(--dp-text-muted)]">or</p>
          <button type="button" onClick={() => fileInputRef.current?.click()} className={`${btnGhost} mt-2`}>
            Choose files
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(event) => {
              if (event.target.files) enqueueFiles(event.target.files);
              event.target.value = '';
            }}
          />
        </div>

        {queue.length > 0 ? (
          <div className="space-y-2">
            {queue.map((task) => (
              <div
                key={task.key}
                className="rounded-[9px] border border-[var(--dp-border)] p-3 space-y-2"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-9 rounded-[5px] bg-[#F4F0EB] overflow-hidden shrink-0">
                    <img src={task.preview} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] font-semibold text-[var(--dp-text)] truncate">{task.file.name}</p>
                    <p className="text-[11px] text-[var(--dp-text-muted)]">
                      {formatBytes(task.file.size)}
                      {task.status === 'done' ? ' · Uploaded' : ''}
                      {task.status === 'error' ? ` · ${task.error}` : ''}
                    </p>
                  </div>
                  {task.status === 'uploading' ? (
                    <span className="text-[11px] font-semibold text-[var(--dp-berry-dark)] tabular-nums">
                      {Math.round(task.progress * 100)}%
                    </span>
                  ) : null}
                  {task.status === 'done' ? (
                    <Check className="w-4 h-4 text-[#1D6B3A]" />
                  ) : task.status === 'error' ? (
                    <AlertTriangle className="w-4 h-4 text-[var(--dp-error)]" />
                  ) : (
                    <button
                      type="button"
                      aria-label={`Remove ${task.file.name}`}
                      onClick={() => {
                        URL.revokeObjectURL(task.preview);
                        setQueue((current) => current.filter((q) => q.key !== task.key));
                      }}
                      className={btnIcon}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                {task.status === 'uploading' ? (
                  <div className="h-1.5 rounded-full bg-[#EFEAE4] overflow-hidden">
                    <div
                      className="h-full bg-[var(--dp-berry-dark)] transition-[width] duration-150"
                      style={{ width: `${Math.round(task.progress * 100)}%` }}
                    />
                  </div>
                ) : null}
                {task.status === 'queued' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      value={task.alt}
                      onChange={(e) => updateTask(task.key, { alt: e.target.value })}
                      placeholder="Description (alt text) *"
                      className={`${fieldCls} py-1.5 text-[12px]`}
                    />
                    <input
                      value={task.caption}
                      onChange={(e) => updateTask(task.key, { caption: e.target.value })}
                      placeholder="Gallery caption (optional)"
                      className={`${fieldCls} py-1.5 text-[12px]`}
                    />
                    <select
                      value={task.category}
                      onChange={(e) => updateTask(task.key, { category: e.target.value as MediaCategory })}
                      className={`${fieldCls} py-1.5 text-[12px]`}
                      aria-label={`Category for ${task.file.name}`}
                    >
                      {MEDIA_CATEGORIES.map((value) => (
                        <option key={value} value={value}>
                          {value}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : null}
              </div>
            ))}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={startUploads}
                disabled={busy || queue.every((task) => task.status !== 'queued')}
                className={btnPrimary}
              >
                {queue.some((task) => task.status === 'uploading') ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Upload className="w-4 h-4" />
                )}
                Upload {queue.filter((task) => task.status === 'queued').length || ''} photograph(s)
              </button>
              {queue.some((task) => task.status === 'error') ? (
                <button
                  type="button"
                  onClick={() =>
                    setQueue((current) =>
                      current.map((task) =>
                        task.status === 'error'
                          ? { ...task, status: 'queued' as const, progress: 0, error: undefined }
                          : task,
                      ),
                    )
                  }
                  disabled={queue.some((task) => task.status === 'uploading')}
                  className={btnGhost}
                >
                  <RefreshCw className="w-4 h-4" /> Retry failed
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  queue.forEach((task) => URL.revokeObjectURL(task.preview));
                  setQueue([]);
                }}
                disabled={queue.some((task) => task.status === 'uploading')}
                className={btnGhost}
              >
                Clear queue
              </button>
            </div>
          </div>
        ) : null}
      </section>

      {/* Toolbar */}
      <section className="bg-white rounded-[14px] border border-[var(--dp-border)] p-4 space-y-3">
        <div className="flex flex-col lg:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--dp-text-muted)]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search photographs by description or ID"
              className={`${fieldCls} pl-9`}
              aria-label="Search photographs"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as 'all' | MediaCategory)}
            className={`${fieldCls} lg:w-48`}
            aria-label="Filter by category"
          >
            <option value="all">All categories</option>
            {MEDIA_CATEGORIES.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as StatusFilter)}
            className={`${fieldCls} lg:w-40`}
            aria-label="Filter by visibility"
          >
            <option value="all">All visibility</option>
            <option value="published">Published</option>
            <option value="hidden">Hidden</option>
            <option value="featured">Featured strip</option>
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOrder)}
            className={`${fieldCls} lg:w-40`}
            aria-label="Sort photographs"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="manual">Gallery order</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-[12px] text-[var(--dp-text-muted)]">
            Showing {filtered.length} of {items.length} photographs
          </div>
          <div className="flex items-center gap-3 text-[12px]">
            <button
              type="button"
              onClick={() =>
                setSelected(
                  selected.size === filtered.length
                    ? new Set()
                    : new Set(filtered.map((item) => item.id)),
                )
              }
              className="font-semibold text-[var(--dp-berry-dark)] hover:underline cursor-pointer"
            >
              {selected.size === filtered.length && filtered.length > 0 ? 'Clear selection' : 'Select all shown'}
            </button>
            <button
              type="button"
              onClick={() => reload().catch(() => onError('Could not refresh the library.'))}
              className="inline-flex items-center gap-1 font-semibold text-[var(--dp-text-secondary)] hover:underline cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
          </div>
        </div>

        {selected.size > 0 ? (
          <div className="flex flex-wrap items-center gap-2 rounded-[9px] bg-[var(--dp-surface-soft)] px-3 py-2">
            <span className="text-[12px] font-semibold text-[var(--dp-text)]">{selected.size} selected</span>
            <button type="button" onClick={() => runBulk('publish')} disabled={busy} className={btnGhost}>
              <Eye className="w-3.5 h-3.5" /> Publish
            </button>
            <button type="button" onClick={() => runBulk('hide')} disabled={busy} className={btnGhost}>
              <EyeOff className="w-3.5 h-3.5" /> Hide
            </button>
            <button type="button" onClick={() => runBulk('feature')} disabled={busy} className={btnGhost}>
              <Star className="w-3.5 h-3.5" /> Feature
            </button>
            <button type="button" onClick={() => runBulk('unfeature')} disabled={busy} className={btnGhost}>
              Unfeature
            </button>
            <button
              type="button"
              onClick={() => requestDelete(items.filter((item) => selected.has(item.id)))}
              disabled={busy}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-[8px] text-[13px] font-semibold text-[var(--dp-error)] border border-[var(--dp-error)]/40 hover:bg-[var(--dp-error-soft)] cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </button>
            <button
              type="button"
              onClick={() => setSelected(new Set())}
              className="ml-auto text-[12px] text-[var(--dp-text-muted)] hover:underline cursor-pointer"
            >
              Clear
            </button>
          </div>
        ) : null}
      </section>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-[14px] border border-dashed border-[var(--dp-border-strong)] p-10 text-center">
          <ImageIcon className="w-8 h-8 mx-auto text-[var(--dp-text-muted)]" />
          <p className="mt-3 text-[14px] font-semibold text-[var(--dp-text)]">No photographs match these filters</p>
          <p className="text-[12px] text-[var(--dp-text-muted)]">Clear the search or upload a new photograph.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((item) => {
            const itemUsage = usage[item.id] ?? [];
            return (
              <div
                key={item.id}
                className={`bg-white rounded-[12px] border overflow-hidden flex flex-col ${
                  selected.has(item.id) ? 'border-[var(--dp-berry)] ring-2 ring-[var(--dp-berry)]/15' : 'border-[var(--dp-border)]'
                }`}
              >
                <div className="aspect-[4/3] bg-[#F4F0EB] relative group">
                  <button
                    type="button"
                    onClick={() => setLightboxId(item.id)}
                    className="block w-full h-full cursor-zoom-in"
                    aria-label={`View ${item.altText}`}
                  >
                    <img
                      src={mediaThumbSrc(item)}
                      alt={item.altText}
                      loading="lazy"
                      style={{ objectPosition: `${item.focalPointX}% ${item.focalPointY}%` }}
                      className="w-full h-full object-cover"
                    />
                  </button>
                  <label className="absolute top-2 left-2 w-6 h-6 rounded-[6px] bg-white/95 border border-[var(--dp-border)] flex items-center justify-center cursor-pointer shadow-sm">
                    <input
                      type="checkbox"
                      checked={selected.has(item.id)}
                      onChange={() => toggleSelection(item.id)}
                      className="sr-only"
                      aria-label={`Select ${item.altText}`}
                    />
                    {selected.has(item.id) ? <Check className="w-3.5 h-3.5" /> : null}
                  </label>
                  <div className="absolute top-2 right-2 flex flex-wrap gap-1 justify-end">
                    {item.featured ? (
                      <span className="text-[10px] font-bold uppercase tracking-wide bg-[var(--dp-berry-dark)]/90 text-white px-1.5 py-0.5 rounded">
                        Featured
                      </span>
                    ) : null}
                    {!item.published ? (
                      <span className="text-[10px] font-bold uppercase tracking-wide bg-black/70 text-white px-1.5 py-0.5 rounded">
                        Hidden
                      </span>
                    ) : null}
                    {item.isSamplePreview ? (
                      <span className="text-[10px] font-bold uppercase tracking-wide bg-[#8A5A12]/90 text-white px-1.5 py-0.5 rounded">
                        Sample
                      </span>
                    ) : null}
                  </div>
                  {itemUsage.length > 0 ? (
                    <span className="absolute bottom-2 left-2 text-[10px] font-semibold text-white bg-black/70 px-1.5 py-0.5 rounded">
                      Used on {itemUsage.length} slot{itemUsage.length === 1 ? '' : 's'}
                    </span>
                  ) : null}
                </div>
                <div className="p-3 flex-1 flex flex-col gap-2">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[var(--dp-text-muted)]">
                      {item.category} · {item.storageProvider} · {item.width}×{item.height} · {formatBytes(item.bytes)}
                    </p>
                    <p className="text-[13px] font-medium text-[var(--dp-text)] mt-0.5 line-clamp-2">
                      {item.altText}
                    </p>
                    {itemUsage.length > 0 ? (
                      <p className="mt-1 text-[11px] text-[var(--dp-text-muted)] line-clamp-1">
                        {itemUsage.map((entry) => entry.label).join(' · ')}
                      </p>
                    ) : null}
                  </div>
                  <div className="mt-auto pt-2 border-t border-[var(--dp-border)] flex items-center justify-between gap-1">
                    <div className="flex items-center gap-0.5">
                      <button type="button" onClick={() => openEditor(item)} className={btnIcon} aria-label="Edit photograph details" title="Edit details">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button type="button" onClick={() => togglePublished(item)} className={btnIcon} aria-label={item.published ? 'Hide photograph' : 'Publish photograph'} title={item.published ? 'Hide from gallery' : 'Publish to gallery'}>
                        {item.published ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                      <button type="button" onClick={() => copyUrl(item)} className={btnIcon} aria-label="Copy image URL" title="Copy image URL">
                        <Copy className="w-4 h-4" />
                      </button>
                      <label className={`${btnIcon} inline-flex`} title="Replace image file" aria-label="Replace image file">
                        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="sr-only"
                          onChange={(event) => {
                            const file = event.target.files?.[0];
                            if (file) void replaceImage(item, file);
                            event.target.value = '';
                          }}
                        />
                      </label>
                    </div>
                    <button
                      type="button"
                      onClick={() => requestDelete([item])}
                      className="p-2 rounded-[7px] text-[var(--dp-error)] hover:bg-[var(--dp-error-soft)] cursor-pointer"
                      aria-label="Delete photograph"
                      title="Delete photograph"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Lightbox */}
      {lightboxItem ? (
        <div
          className="fixed inset-0 z-[70] bg-black/80 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Photograph preview"
          onClick={() => setLightboxId(null)}
        >
          <div className="relative max-w-5xl w-full max-h-full flex flex-col" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between text-white pb-3 gap-3">
              <div className="min-w-0">
                <p className="text-[14px] font-semibold truncate">{lightboxItem.altText}</p>
                <p className="text-[12px] text-white/70">
                  {lightboxItem.category} · {lightboxItem.width}×{lightboxItem.height} · {formatBytes(lightboxItem.bytes)} · uploaded {formatDate(lightboxItem.uploadedAt)}
                </p>
              </div>
              <button type="button" onClick={() => setLightboxId(null)} className="p-2 rounded-[8px] hover:bg-white/10 cursor-pointer" aria-label="Close preview">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="relative flex items-center justify-center bg-black rounded-[10px] overflow-hidden">
              <img
                src={mediaSrc(lightboxItem)}
                alt={lightboxItem.altText}
                className="max-h-[70vh] w-auto max-w-full object-contain"
              />
              {filtered.length > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const next = filtered[(lightboxIndex - 1 + filtered.length) % filtered.length];
                      if (next) setLightboxId(next.id);
                    }}
                    className="absolute left-2 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/50 text-white hover:bg-black/70 cursor-pointer"
                    aria-label="Previous photograph"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = filtered[(lightboxIndex + 1) % filtered.length];
                      if (next) setLightboxId(next.id);
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/50 text-white hover:bg-black/70 cursor-pointer"
                    aria-label="Next photograph"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              ) : null}
            </div>
            <div className="pt-3 flex flex-wrap items-center gap-2 text-white/80 text-[12px]">
              {(usage[lightboxItem.id] ?? []).length > 0 ? (
                <span>
                  Used on: {(usage[lightboxItem.id] ?? []).map((entry) => entry.label).join(' · ')}
                </span>
              ) : (
                <span>Not used on any page yet.</span>
              )}
              <button type="button" onClick={() => { openEditor(lightboxItem); setLightboxId(null); }} className="ml-auto inline-flex items-center gap-1.5 rounded-[7px] border border-white/30 px-2.5 py-1.5 font-semibold hover:bg-white/10 cursor-pointer">
                <Pencil className="w-3.5 h-3.5" /> Edit details
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Edit drawer */}
      {editing ? (
        <div className="fixed inset-0 z-[75] bg-black/50 flex items-start sm:items-center justify-center p-3 sm:p-6 overflow-y-auto" role="dialog" aria-modal="true" aria-label="Edit photograph" onClick={() => setEditing(null)}>
          <div className="bg-white w-full max-w-2xl rounded-[14px] shadow-xl my-4" onClick={(event) => event.stopPropagation()}>
            <div className="px-5 py-4 border-b border-[var(--dp-border)] flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-[var(--dp-text)]">Edit photograph</h3>
                <p className="text-[12px] text-[var(--dp-text-muted)]">Details are shared wherever this photograph is used.</p>
              </div>
              <button type="button" onClick={() => setEditing(null)} className="p-2 rounded-[7px] hover:bg-[#F7F5F2] cursor-pointer" aria-label="Close editor">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="w-full sm:w-48 shrink-0">
                  <div className="aspect-[4/3] rounded-[9px] overflow-hidden bg-[#F4F0EB] border border-[var(--dp-border)]">
                    <img
                      src={mediaThumbSrc(editing)}
                      alt=""
                      style={{ objectPosition: `${editForm.focalPointX}% ${editForm.focalPointY}%` }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] text-[var(--dp-text-muted)]">
                    {editing.width}×{editing.height} · {formatBytes(editing.bytes)}
                  </p>
                  <p className="text-[11px] text-[var(--dp-text-muted)]">Stored on {editing.storageProvider}</p>
                </div>
                <div className="flex-1 space-y-3">
                  <div>
                    <label className={labelCls} htmlFor="media-alt">Description (alt text) *</label>
                    <textarea
                      id="media-alt"
                      rows={2}
                      value={editForm.altText}
                      onChange={(e) => setEditForm({ ...editForm, altText: e.target.value })}
                      className={fieldCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls} htmlFor="media-caption">Gallery caption</label>
                    <input
                      id="media-caption"
                      value={editForm.caption}
                      onChange={(e) => setEditForm({ ...editForm, caption: e.target.value })}
                      className={fieldCls}
                      placeholder="Shown in the gallery lightbox"
                    />
                  </div>
                  <div>
                    <label className={labelCls} htmlFor="media-category">Category</label>
                    <select
                      id="media-category"
                      value={editForm.category}
                      onChange={(e) => setEditForm({ ...editForm, category: e.target.value as MediaCategory })}
                      className={fieldCls}
                    >
                      {MEDIA_CATEGORIES.map((value) => (
                        <option key={value} value={value}>
                          {value}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls} htmlFor="focal-x">Focal point — horizontal ({editForm.focalPointX}%)</label>
                  <input
                    id="focal-x"
                    type="range"
                    min={0}
                    max={100}
                    value={editForm.focalPointX}
                    onChange={(e) => setEditForm({ ...editForm, focalPointX: Number(e.target.value) })}
                    className="w-full accent-[var(--dp-berry-dark)]"
                  />
                </div>
                <div>
                  <label className={labelCls} htmlFor="focal-y">Focal point — vertical ({editForm.focalPointY}%)</label>
                  <input
                    id="focal-y"
                    type="range"
                    min={0}
                    max={100}
                    value={editForm.focalPointY}
                    onChange={(e) => setEditForm({ ...editForm, focalPointY: Number(e.target.value) })}
                    className="w-full accent-[var(--dp-berry-dark)]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-5 text-[13px]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editForm.published}
                    onChange={(e) => setEditForm({ ...editForm, published: e.target.checked })}
                  />
                  <span>Published in the public gallery</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editForm.featured}
                    onChange={(e) => setEditForm({ ...editForm, featured: e.target.checked })}
                  />
                  <span>Include in the homepage featured strip</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editForm.isSamplePreview}
                    onChange={(e) => setEditForm({ ...editForm, isSamplePreview: e.target.checked })}
                  />
                  <span>Illustrative sample (labels the photo)</span>
                </label>
              </div>

              {(usage[editing.id] ?? []).length > 0 ? (
                <div className="rounded-[8px] bg-[var(--dp-surface-soft)] p-3 text-[12px] text-[var(--dp-text-secondary)]">
                  <p className="font-semibold">Used on</p>
                  <ul className="mt-1 space-y-0.5">
                    {(usage[editing.id] ?? []).map((entry) => (
                      <li key={entry.label}>
                        {entry.label} <span className="text-[var(--dp-text-muted)]">({entry.path})</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {editError ? <p className="text-[12px] text-[var(--dp-error)]">{editError}</p> : null}
            </div>
            <div className="px-5 py-4 border-t border-[var(--dp-border)] flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  const target = editing;
                  setEditing(null);
                  requestDelete([target]);
                }}
                className="inline-flex items-center gap-2 text-[13px] font-semibold text-[var(--dp-error)] hover:underline cursor-pointer"
              >
                <Trash2 className="w-4 h-4" /> Delete photograph
              </button>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setEditing(null)} className={btnGhost}>
                  Cancel
                </button>
                <button type="button" onClick={saveEditor} disabled={editSaving} className={btnPrimary}>
                  {editSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  Save details
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Delete confirmation */}
      {deleteTargets ? (
        <div className="fixed inset-0 z-[80] bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Confirm deletion" onClick={() => setDeleteTargets(null)}>
          <div className="bg-white w-full max-w-lg rounded-[14px] shadow-xl" onClick={(event) => event.stopPropagation()}>
            <div className="p-5 space-y-3">
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-full bg-[var(--dp-error-soft)] flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5 text-[var(--dp-error)]" />
                </span>
                <div>
                  <h3 className="text-base font-semibold text-[var(--dp-text)]">
                    Delete {deleteTargets.length} photograph{deleteTargets.length === 1 ? '' : 's'}?
                  </h3>
                  <p className="text-[13px] text-[var(--dp-text-secondary)] mt-1">
                    This removes the image from the library and deletes the stored file. Bundled sample images stay in the codebase.
                  </p>
                </div>
              </div>
              <div className="max-h-48 overflow-y-auto rounded-[9px] border border-[var(--dp-border)] divide-y divide-[var(--dp-border)]">
                {deleteTargets.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 p-2">
                    <img src={mediaThumbSrc(item)} alt="" className="w-12 h-9 rounded-[4px] object-cover bg-[#F4F0EB]" />
                    <div className="min-w-0">
                      <p className="text-[12px] font-medium text-[var(--dp-text)] truncate">{item.altText}</p>
                      <p className="text-[11px] text-[var(--dp-text-muted)]">{item.category} · {item.storageProvider}</p>
                    </div>
                  </div>
                ))}
              </div>
              {deleteUsages.length > 0 ? (
                <div className="rounded-[8px] bg-[#FDF3E1] p-3 text-[12px] text-[#6B4708]">
                  <p className="font-semibold">This image is still in use</p>
                  <ul className="mt-1 ml-4 list-disc space-y-0.5">
                    {deleteUsages.slice(0, 8).map((entry) => (
                      <li key={`${entry.id}-${entry.label}`}>{entry.label}</li>
                    ))}
                  </ul>
                  <p className="mt-1">Reassign those slots under Pages or Spaces &amp; Events before deleting.</p>
                </div>
              ) : null}
            </div>
            <div className="px-5 py-4 border-t border-[var(--dp-border)] flex justify-end gap-2">
              <button type="button" onClick={() => setDeleteTargets(null)} className={btnGhost}>
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleteBusy || deleteUsages.length > 0}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[8px] text-[13px] font-semibold bg-[var(--dp-error)] text-white hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                {deleteBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                Delete permanently
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
