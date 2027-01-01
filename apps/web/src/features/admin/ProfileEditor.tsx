import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { api } from '../../lib/api';
import { useI18n } from '../../lib/i18n';
import type { Profile } from '../../types/portfolio';

export function ProfileEditor({
  profile,
  busy,
  runAction,
}: {
  profile: Profile;
  busy: boolean;
  runAction: (fn: () => Promise<unknown>, msg: string) => Promise<boolean>;
}) {
  const { t } = useI18n();
  const [form, setForm] = useState<Record<string, string>>({});

  useEffect(() => {
    setForm({
      fullName: profile.fullName || '',
      domain: profile.domain || '',
      roleTitleVi: profile.roleTitleVi || '',
      roleTitleEn: profile.roleTitleEn || '',
      email: profile.email || '',
      githubUrl: profile.githubUrl || '',
      linkedinUrl: profile.linkedinUrl || '',
      avatarUrl: profile.avatarUrl || '',
      gpa: profile.gpa || '',
      locationVi: profile.locationVi || '',
      locationEn: profile.locationEn || '',
      focusVi: profile.focusVi || '',
      focusEn: profile.focusEn || '',
      availabilityVi: profile.availabilityVi || '',
      availabilityEn: profile.availabilityEn || '',
      bioVi: profile.bioVi || '',
      bioEn: profile.bioEn || '',
      careerGoalVi: profile.careerGoalVi || '',
      careerGoalEn: profile.careerGoalEn || '',
      contactNoteVi: profile.contactNoteVi || '',
      contactNoteEn: profile.contactNoteEn || '',
      englishNoteVi: profile.englishNoteVi || '',
      englishNoteEn: profile.englishNoteEn || '',
    });
  }, [profile]);

  const set = (key: string, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        runAction(
          () =>
            api.updateProfile({
              ...form,
              linkedinUrl: form.linkedinUrl?.trim() || null,
            }),
          t('Đã lưu thay đổi hồ sơ.', 'Profile updated.'),
        );
      }}
      className="grid grid-cols-1 gap-4 md:grid-cols-2"
    >
      {[
        ['fullName', t('Họ và tên', 'Full name')],
        ['domain', t('Tên miền', 'Domain')],
        ['roleTitleVi', t('Vai trò (VI)', 'Role (VI)')],
        ['roleTitleEn', t('Vai trò (EN)', 'Role (EN)')],
        ['email', 'Email'],
        ['githubUrl', 'GitHub URL'],
        ['linkedinUrl', 'LinkedIn URL'],
        ['avatarUrl', t('Avatar URL (/media/...)', 'Avatar URL (/media/...)')],
        ['gpa', 'GPA'],
        ['locationVi', t('Địa điểm (VI)', 'Location (VI)')],
        ['locationEn', t('Địa điểm (EN)', 'Location (EN)')],
        ['focusVi', t('Trọng tâm chuyên môn (VI)', 'Focus (VI)')],
        ['focusEn', t('Trọng tâm chuyên môn (EN)', 'Focus (EN)')],
        ['availabilityVi', t('Trạng thái sẵn sàng (VI)', 'Availability (VI)')],
        ['availabilityEn', t('Trạng thái sẵn sàng (EN)', 'Availability (EN)')],
      ].map(([key, label]) => (
        <div key={key}>
          <label className="mb-1 block text-xs font-medium text-muted">
            {label}
          </label>
          <input
            type="text"
            value={form[key] || ''}
            onChange={(e) => set(key, e.target.value)}
            className="field-input"
          />
        </div>
      ))}

      {[
        ['bioVi', t('Giới thiệu (VI)', 'Bio (VI)')],
        ['bioEn', t('Giới thiệu (EN)', 'Bio (EN)')],
        ['careerGoalVi', t('Định hướng (VI)', 'Goal (VI)')],
        ['careerGoalEn', t('Định hướng (EN)', 'Goal (EN)')],
        ['contactNoteVi', t('Lời nhắn liên hệ (VI)', 'Contact note (VI)')],
        ['contactNoteEn', t('Lời nhắn liên hệ (EN)', 'Contact note (EN)')],
        ['englishNoteVi', t('Ngoại ngữ (VI)', 'Language note (VI)')],
        ['englishNoteEn', t('Ngoại ngữ (EN)', 'Language note (EN)')],
      ].map(([key, label]) => (
        <div key={key}>
          <label className="mb-1 block text-xs font-medium text-muted">
            {label}
          </label>
          <textarea
            rows={3}
            value={form[key] || ''}
            onChange={(e) => set(key, e.target.value)}
            className="field-input"
          />
        </div>
      ))}

      <div className="pt-1 md:col-span-2">
        <button type="submit" disabled={busy} className="btn-primary">
          <Check className="h-3.5 w-3.5" />
          {t('Lưu hồ sơ', 'Save profile')}
        </button>
      </div>
    </form>
  );
}
