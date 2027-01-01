import {
  Award,
  BookOpen,
  Briefcase,
  Code2,
  FileText,
  FolderGit2,
  GraduationCap,
  Image as ImageIcon,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useI18n } from '../../lib/i18n';
import type { AdminTab } from './constants';

export function AdminSidebar({
  role,
  activeTab,
  onSelect,
}: {
  role: 'ADMIN' | 'VERIFIER';
  activeTab: AdminTab;
  onSelect: (tab: AdminTab) => void;
}) {
  const { t } = useI18n();

  const items: { id: AdminTab; label: string; icon: React.ReactNode }[] =
    role === 'ADMIN'
      ? [
          { id: 'profile', label: t('Hồ sơ', 'Profile'), icon: <User className="h-4 w-4" /> },
          { id: 'media', label: t('Thư viện Media', 'Media Library'), icon: <ImageIcon className="h-4 w-4" /> },
          { id: 'education', label: t('Học vấn', 'Education'), icon: <GraduationCap className="h-4 w-4" /> },
          { id: 'skills', label: t('Kỹ năng', 'Skills'), icon: <Code2 className="h-4 w-4" /> },
          { id: 'projects', label: t('Dự án', 'Projects'), icon: <FolderGit2 className="h-4 w-4" /> },
          { id: 'achievements', label: t('Chứng chỉ', 'Credentials'), icon: <Award className="h-4 w-4" /> },
          { id: 'experiences', label: t('Hoạt động', 'Activity'), icon: <Briefcase className="h-4 w-4" /> },
          { id: 'posts', label: t('Bài viết', 'Writing'), icon: <BookOpen className="h-4 w-4" /> },
          { id: 'verifier', label: t('Hàng đợi duyệt', 'Verify Queue'), icon: <ShieldCheck className="h-4 w-4" /> },
          { id: 'audit', label: t('Nhật ký', 'Audit Log'), icon: <FileText className="h-4 w-4" /> },
        ]
      : [
          { id: 'verifier', label: t('Hàng đợi duyệt', 'Verify Queue'), icon: <ShieldCheck className="h-4 w-4" /> },
        ];

  return (
    <aside className="lg:w-56 lg:shrink-0">
      <nav className="flex gap-1.5 overflow-x-auto pb-2 lg:flex-col lg:gap-1 lg:pb-0">
        {items.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              className={`inline-flex shrink-0 items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors lg:w-full ${
                active
                  ? 'border-ink bg-ink text-surface'
                  : 'border-transparent bg-transparent text-muted hover:bg-subtle hover:text-ink'
              }`}
            >
              {item.icon}
              <span className="whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
