'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Image as ImageIcon, Loader2, Search, Upload, X } from 'lucide-react';
import { MEDIA_CATEGORIES, type MediaCategory, type MediaItem } from '../../lib/shared/schemas';
import { cleanMediaCaption, mediaThumbSrc } from '../../lib/shared/media';

const labelCls = 'block text-[12px] font-semibold text-[var(--dp-text-secondary)] mb-1';
const fieldCls =
  'w-full px-3 py-2 rounded-[8px] border border-[var(--dp-border-strong)] bg-white text-[14px] text-[var(--dp-text)] focus:border-[var(--dp-berry)] focus:outline-none';
const btnPrimary =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[8px] text-[13px] font-semibold bg-[var(--dp-berry-dark)] text-white hover:bg-[var(--dp-berry-deep)] disabled:opacity-50 cursor-pointer';
const btnGhost =
  'inline-flex items-center justify-center gap-2 px-3 py-2 rounded-[8px] text-[13px] font-semibold border border-[var(--dp-border-strong)] text-[var(--dp-text)] hover:bg-[#F7F5F2] disabled:opacity-50 cursor-pointer';

interface MediaPickerProps {
  media: MediaItem[];
  value: string;
  onChange: (imageId: string) => void;
  apiFetch: <T>(url: string, opts?: RequestInit) => Promise<T>;
  onMediaAdded?: (item: MediaItem) => void;
  /** Empty selection falls back to the first published photograph. */
  allowAutomatic?: boolean;
  automaticLabel?: string;
  label?: string;
  help?: string;
  disabled?: boolean;
}

export function MediaPicker({
  media,
  value,
  onChange,
  apiFetch,
  onMediaAdded,
  allowAutomatic = false,
  automaticLabel = 'Automatic (first published photograph)',
  label = 'Photograph',
  help,
  disabled = false,
}: MediaPickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | MediaCategory>('all');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [showUpload, setShowUpload] = useState(false);
  const [newCategory, setNewCategory] = useState<MediaCategory>('banquet-hall');
  const [newAlt, setNewAlt] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const selected = media.find((m) => m.id === value);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return media.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!needle) return true;
      return `${item.altText} ${item.caption} ${item.category}`.toLowerCase().includes(needle);
    });
  }, [media, query, category]);

  async function handleUpload() {
    const file = fileRef.current?.files?.[0];
    if (!file) {
      setUploadError('Choose a JPEG, PNG, or WebP photograph.');
      return;
    }
    if (newAlt.trim().length < 3) {
      setUploadError('Add a short description (alt text) for accessibility.');
      return;
    }
    setUploading(true);
    setUploadError('');
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('altText', newAlt.trim());
      form.append('category', newCategory);
      form.append('published', 'true');
      form.append('featured', 'false');
      const item = await apiFetch<MediaItem>('/api/admin/media/upload', {
        method: 'POST',
        body: form,
      });
      onMediaAdded?.(item);
      onChange(item.id);
      if (fileRef.current) fileRef.current.value = '';
      setNewAlt('');
      setShowUpload(false);
      setOpen(false);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <label className={labelCls}>{label}</label>
      <div className="flex items-center gap-3">
        <div className="w-[72px] h-[54px] rounded-[7px] border border-[var(--dp-border)] bg-[#F4F0EB] overflow-hidden shrink-0">
          {selected ? (
            <img
              src={mediaThumbSrc(selected)}
              alt=""
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="w-full h-full flex items-center justify-center text-[var(--dp-text-muted)]">
              <ImageIcon className="w-5 h-5" aria-hidden="true" />
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-medium text-[var(--dp-text)] truncate">
            {selected ? cleanMediaCaption(selected.caption) || selected.altText : allowAutomatic ? 'Automatic selection' : 'No photograph selected'}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOpen(true)}
              disabled={disabled}
              className={btnGhost}
            >
              <Search className="w-3.5 h-3.5" />
              {selected ? 'Change photograph' : 'Choose photograph'}
            </button>
            {allowAutomatic && value ? (
              <button
                type="button"
                onClick={() => onChange('')}
                disabled={disabled}
                className="text-[12px] font-semibold text-[var(--dp-text-muted)] hover:text-[var(--dp-error)] cursor-pointer"
              >
                Use automatic
              </button>
            ) : null}
            {selected ? (
              <span className="text-[11px] text-[var(--dp-text-muted)] uppercase tracking-wide">
                {selected.category} · {selected.storageProvider}
              </span>
            ) : null}
          </div>
        </div>
      </div>
      {help ? <p className="mt-1.5 text-[12px] text-[var(--dp-text-muted)]">{help}</p> : null}

      {open ? (
        <div
          className="fixed inset-0 z-[70] bg-black/50 p-3 sm:p-6 flex items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-label={label}
          onClick={() => setOpen(false)}
        >
          <div
            className="bg-white w-full max-w-3xl max-h-[90vh] rounded-[14px] shadow-xl flex flex-col overflow-hidden"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[var(--dp-border)] flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-[var(--dp-text)]">Choose a photograph</h3>
                <p className="text-[12px] text-[var(--dp-text-muted)]">
                  {media.length} photographs in the gallery library
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="p-2 rounded-[7px] hover:bg-[#F7F5F2] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-5 py-3 border-b border-[var(--dp-border)] flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--dp-text-muted)]" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by description or category"
                  className={`${fieldCls} pl-9`}
                />
              </div>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as 'all' | MediaCategory)}
                className={`${fieldCls} sm:w-48`}
                aria-label="Filter by category"
              >
                <option value="all">All categories</option>
                {MEDIA_CATEGORIES.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {filtered.length === 0 ? (
                <p className="text-[13px] text-[var(--dp-text-muted)] py-10 text-center">
                  No photographs match this filter. Upload a new one below.
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {filtered.map((item) => {
                    const active = item.id === value;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onChange(item.id);
                          setOpen(false);
                        }}
                        aria-pressed={active}
                        className={`text-left rounded-[10px] border overflow-hidden cursor-pointer transition-colors ${
                          active
                            ? 'border-[var(--dp-berry)] ring-2 ring-[var(--dp-berry)]/20'
                            : 'border-[var(--dp-border)] hover:border-[var(--dp-border-strong)]'
                        }`}
                      >
                        <div className="aspect-[4/3] bg-[#F4F0EB] relative">
                          <img
                            src={mediaThumbSrc(item)}
                            alt=""
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                          {active ? (
                            <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[var(--dp-berry-dark)] text-white flex items-center justify-center">
                              <Check className="w-3 h-3" />
                            </span>
                          ) : null}
                          {!item.published ? (
                            <span className="absolute bottom-1.5 left-1.5 text-[10px] font-bold uppercase tracking-wide bg-black/70 text-white px-1.5 py-0.5 rounded">
                              Hidden
                            </span>
                          ) : null}
                        </div>
                        <p className="px-2 py-1.5 text-[11px] leading-snug text-[var(--dp-text-secondary)] line-clamp-2">
                          {item.altText}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="border-t border-[var(--dp-border)] px-5 py-4 bg-[#FCFBF9]">
              {showUpload ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={labelCls}>New photograph</label>
                      <input
                        ref={fileRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="block w-full text-[12px] file:mr-3 file:py-1.5 file:px-2.5 file:rounded-[6px] file:border-0 file:text-[12px] file:font-semibold file:bg-[var(--dp-surface-soft)]"
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Category</label>
                      <select
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value as MediaCategory)}
                        className={fieldCls}
                      >
                        {MEDIA_CATEGORIES.map((value) => (
                          <option key={value} value={value}>
                            {value}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelCls}>Description (alt text) *</label>
                      <input
                        value={newAlt}
                        onChange={(e) => setNewAlt(e.target.value)}
                        placeholder="e.g. Dev Palace air-conditioned hall during a reception"
                        className={fieldCls}
                      />
                    </div>
                  </div>
                  {uploadError ? (
                    <p className="text-[12px] text-[var(--dp-error)]">{uploadError}</p>
                  ) : null}
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={handleUpload} disabled={uploading} className={btnPrimary}>
                      {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                      {uploading ? 'Uploading…' : 'Upload & select'}
                    </button>
                    <button type="button" onClick={() => setShowUpload(false)} className={btnGhost}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button type="button" onClick={() => setShowUpload(true)} className={btnGhost}>
                  <Upload className="w-4 h-4" />
                  Upload a new photograph
                </button>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
