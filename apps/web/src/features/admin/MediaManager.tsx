import React, { useCallback, useEffect, useState } from 'react';
import { FileText, FolderOpen, Trash2, Upload, UserCheck } from 'lucide-react';
import { api } from '../../lib/api';
import { useI18n } from '../../lib/i18n';
import { CopyButton } from '../../components/ui/CopyButton';
import { FilterPills } from '../../components/ui/FilterPills';
import type { MediaAsset, MediaCategory } from '../../types/portfolio';

const FOLDER_FILTERS = [
  { value: '', label: 'Tất cả' },
  { value: 'avatar', label: 'avatar/' },
  { value: 'credentials', label: 'credentials/' },
  { value: 'projects', label: 'projects/' },
  { value: 'general', label: 'general/' },
];

export function MediaManager({
  busy,
  runAction,
  projectSlugs = [],
}: {
  busy: boolean;
  runAction: (fn: () => Promise<unknown>, msg: string) => Promise<boolean>;
  projectSlugs?: string[];
}) {
  const { t } = useI18n();
  const [items, setItems] = useState<MediaAsset[]>([]);
  const [folderFilter, setFolderFilter] = useState('');
  const [category, setCategory] = useState<MediaCategory>('PROJECT');
  const [subFolder, setSubFolder] = useState('');
  const [altVi, setAltVi] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await api.listAdminMedia(folderFilter ? { folder: folderFilter } : undefined));
    } finally {
      setLoading(false);
    }
  }, [folderFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ok = await runAction(
      () =>
        api.uploadMedia(file, {
          category,
          subFolder: subFolder.trim() || undefined,
          altVi: altVi.trim() || undefined,
        }),
      t('Đã lưu media đúng phân thư mục và metadata DB.', 'Uploaded media into structured folder.'),
    );
    if (ok) {
      setAltVi('');
      await load();
    }
    e.target.value = '';
  };

  const baseForCat: Record<MediaCategory, string> = {
    AVATAR: 'avatar',
    EVIDENCE: 'credentials',
    PROJECT: 'projects',
    GENERAL: 'general',
  };
  const previewPath = subFolder.trim()
    ? `${baseForCat[category]}/${subFolder.trim().toLowerCase()}/`
    : `${baseForCat[category]}/`;

  return (
    <div className="space-y-6">
      {/* Structured Upload Form */}
      <div className="space-y-3 rounded-xl border border-line bg-subtle/40 p-4">
        <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-12">
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs text-muted">{t('Phân loại', 'Category')}</label>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value as MediaCategory);
                setSubFolder('');
              }}
              className="field-input"
            >
              <option value="AVATAR">AVATAR</option>
              <option value="EVIDENCE">EVIDENCE</option>
              <option value="PROJECT">PROJECT</option>
              <option value="GENERAL">GENERAL</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <label className="mb-1 block text-xs text-muted">{t('Thư mục con', 'Subfolder')}</label>
            <input
              type="text"
              value={subFolder}
              onChange={(e) => setSubFolder(e.target.value)}
              placeholder={category === 'PROJECT' ? 'recipe-hub' : category === 'EVIDENCE' ? 'vnpt-2026' : ''}
              className="field-input font-mono text-xs"
            />
          </div>

          <div className="md:col-span-4">
            <label className="mb-1 block text-xs text-muted">{t('Mô tả (Alt)', 'Alt text')}</label>
            <input
              type="text"
              value={altVi}
              onChange={(e) => setAltVi(e.target.value)}
              placeholder={t('Mô tả ngắn ảnh/PDF...', 'Short description...')}
              className="field-input"
            />
          </div>

          <div className="md:col-span-3">
            <label className="btn-primary w-full py-2">
              <Upload className="h-3.5 w-3.5" />
              {t('Tải tệp lên', 'Upload file')}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
                onChange={handleUpload}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-faint">
          <span className="inline-flex items-center gap-1.5 font-mono">
            <FolderOpen className="h-3.5 w-3.5 text-accent" />
            /media/{previewPath}
          </span>
          {category === 'PROJECT' && projectSlugs.length > 0 && (
            <div className="flex flex-wrap items-center gap-1">
              {projectSlugs.map((slug) => (
                <button
                  key={slug}
                  type="button"
                  onClick={() => setSubFolder(slug)}
                  className="rounded border border-line bg-surface px-2 py-0.5 font-mono text-[10px] text-muted hover:text-ink"
                >
                  {slug}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Folder filter bar */}
      <FilterPills
        options={FOLDER_FILTERS}
        value={folderFilter}
        onChange={setFolderFilter}
      />

      {loading ? (
        <div className="h-40 rounded-xl bg-subtle animate-pulse" />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((asset) => {
            const isImg = asset.mimeType.startsWith('image/');
            return (
              <div
                key={asset.id}
                className="flex flex-col justify-between overflow-hidden rounded-xl border border-line bg-surface"
              >
                <div className="flex h-40 items-center justify-center bg-subtle p-2">
                  {isImg ? (
                    <img
                      src={asset.url}
                      alt={asset.altVi || asset.filename}
                      className="max-h-full max-w-full rounded object-contain"
                    />
                  ) : (
                    <FileText className="h-10 w-10 text-faint" />
                  )}
                </div>

                <div className="space-y-2 p-3.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="pill">{asset.folder}/</span>
                    <span className="font-mono text-[10px] text-faint">
                      {(asset.sizeBytes / 1024).toFixed(1)} KB
                    </span>
                  </div>
                  <div className="truncate font-mono text-[11px] text-ink" title={asset.storagePath}>
                    {asset.storagePath}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <CopyButton value={asset.url} label="URL" className="btn-secondary px-2 py-1" />
                    {isImg && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          runAction(
                            () => api.updateProfile({ avatarUrl: asset.url }),
                            t('Đã cập nhật ảnh đại diện.', 'Updated avatar.'),
                          )
                        }
                        className="btn-secondary px-2 py-1"
                      >
                        <UserCheck className="h-3 w-3" />
                        Avatar
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        const ok = await runAction(
                          () => api.deleteMedia(asset.id),
                          t('Đã xóa tệp và metadata.', 'Deleted media asset.'),
                        );
                        if (ok) await load();
                      }}
                      className="btn-secondary ml-auto border-danger/30 px-2 py-1 text-danger hover:bg-danger/10"
                      aria-label={t('Xóa', 'Delete')}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
