import { useState } from 'react';
import { Check, Eye, EyeOff, Pencil, Plus, Trash2, X } from 'lucide-react';
import { api } from '../../lib/api';
import { useI18n } from '../../lib/i18n';
import type { BlogPost } from '../../types/portfolio';

export function PostsManager({
  items,
  busy,
  runAction,
}: {
  items: BlogPost[];
  busy: boolean;
  runAction: (fn: () => Promise<unknown>, msg: string) => Promise<boolean>;
}) {
  const { t } = useI18n();
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [content, setContent] = useState('');
  const [published, setPublished] = useState(true);
  const [editing, setEditing] = useState<BlogPost | null>(null);

  return (
    <div className="space-y-6">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const ok = await runAction(
            () =>
              api.createEntity('posts', {
                slug: slug.trim().toLowerCase(),
                titleVi: title.trim(),
                titleEn: title.trim(),
                excerptVi: content.slice(0, 140),
                excerptEn: content.slice(0, 140),
                contentVi: content.trim(),
                contentEn: content.trim(),
                tags: [],
                published,
              }),
            published ? t('Đã đăng bài viết mới.', 'Published.') : t('Đã lưu nháp.', 'Saved draft.'),
          );
          if (ok) {
            setTitle('');
            setSlug('');
            setContent('');
          }
        }}
        className="space-y-3 rounded-xl border border-line bg-subtle/40 p-4"
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('Tiêu đề', 'Title')} className="field-input" />
          <input type="text" required value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="slug-bai-viet" className="field-input font-mono text-xs" />
        </div>
        <textarea rows={3} required value={content} onChange={(e) => setContent(e.target.value)} placeholder={t('Nội dung...', 'Content...')} className="field-input" />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-ink">
            <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
            {t('Xuất bản ngay', 'Publish immediately')}
          </label>
          <button type="submit" disabled={busy} className="btn-primary py-1.5"><Plus className="h-3.5 w-3.5" />{t('Tạo bài viết', 'Create post')}</button>
        </div>
      </form>

      <div className="divide-y divide-line rounded-xl border border-line">
        {items.map((post) =>
          editing?.id === post.id ? (
            <form
              key={post.id}
              onSubmit={async (e) => {
                e.preventDefault();
                const ok = await runAction(
                  () =>
                    api.updateEntity('posts', post.id, {
                      titleVi: editing.titleVi,
                      titleEn: editing.titleEn,
                      excerptVi: editing.excerptVi,
                      excerptEn: editing.excerptEn,
                      contentVi: editing.contentVi,
                      contentEn: editing.contentEn,
                      published: editing.published,
                    }),
                  t('Đã cập nhật bài viết.', 'Updated post.'),
                );
                if (ok) setEditing(null);
              }}
              className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2"
            >
              <input type="text" required value={editing.titleVi} onChange={(e) => setEditing({ ...editing, titleVi: e.target.value })} placeholder="Title (VI)" className="field-input text-xs" />
              <input type="text" required value={editing.titleEn} onChange={(e) => setEditing({ ...editing, titleEn: e.target.value })} placeholder="Title (EN)" className="field-input text-xs" />
              <input type="text" value={editing.excerptVi} onChange={(e) => setEditing({ ...editing, excerptVi: e.target.value })} placeholder="Excerpt (VI)" className="field-input text-xs" />
              <input type="text" value={editing.excerptEn} onChange={(e) => setEditing({ ...editing, excerptEn: e.target.value })} placeholder="Excerpt (EN)" className="field-input text-xs" />
              <textarea rows={4} value={editing.contentVi} onChange={(e) => setEditing({ ...editing, contentVi: e.target.value })} placeholder="Content (VI)" className="field-input text-xs" />
              <textarea rows={4} value={editing.contentEn} onChange={(e) => setEditing({ ...editing, contentEn: e.target.value })} placeholder="Content (EN)" className="field-input text-xs" />
              <div className="flex flex-wrap items-center justify-between gap-2 md:col-span-2">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-ink">
                  <input type="checkbox" checked={editing.published} onChange={(e) => setEditing({ ...editing, published: e.target.checked })} />
                  {t('Công khai', 'Published')}
                </label>
                <div className="flex gap-2">
                  <button type="submit" disabled={busy} className="btn-primary py-1.5"><Check className="h-3.5 w-3.5" />{t('Lưu', 'Save')}</button>
                  <button type="button" onClick={() => setEditing(null)} className="btn-secondary py-1.5"><X className="h-3.5 w-3.5" />{t('Hủy', 'Cancel')}</button>
                </div>
              </div>
            </form>
          ) : (
            <div key={post.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
              <div>
                <span className="font-medium text-ink">{post.titleVi}</span>
                <span className={`ml-2 rounded-full border px-2 py-0.5 text-[10px] font-medium ${post.published ? 'border-verified/30 text-verified' : 'border-amber/30 text-amber'}`}>
                  {post.published ? t('Công khai', 'Published') : t('Nháp', 'Draft')}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    runAction(
                      () => api.updateEntity('posts', post.id, { published: !post.published }),
                      post.published ? t('Đã ẩn về nháp.', 'Moved to draft.') : t('Đã xuất bản.', 'Published.'),
                    )
                  }
                  className="btn-secondary px-2.5 py-1"
                >
                  {post.published ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                </button>
                <button type="button" onClick={() => setEditing({ ...post })} className="btn-secondary px-2.5 py-1"><Pencil className="h-3 w-3" /></button>
                <button type="button" onClick={() => runAction(() => api.deleteEntity('posts', post.id), t('Đã xóa bài viết.', 'Deleted.'))} className="btn-secondary border-danger/30 px-2.5 py-1 text-danger hover:bg-danger/10"><Trash2 className="h-3 w-3" /></button>
              </div>
            </div>
          ),
        )}
      </div>
    </div>
  );
}
