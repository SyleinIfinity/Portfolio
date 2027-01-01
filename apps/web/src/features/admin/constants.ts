import type { DigitalDomain, SkillCategory } from '../../types/portfolio';

export type AdminTab =
  | 'profile'
  | 'media'
  | 'education'
  | 'skills'
  | 'projects'
  | 'achievements'
  | 'experiences'
  | 'posts'
  | 'verifier'
  | 'audit';

export const DOMAIN_OPTIONS: { value: DigitalDomain; labelVi: string; labelEn: string }[] = [
  { value: 'DATA_INFO', labelVi: 'D1: Dữ liệu & Thông tin', labelEn: 'D1: Data & Info' },
  { value: 'COMM_COLLAB', labelVi: 'D2: Giao tiếp & Hợp tác', labelEn: 'D2: Comm & Collab' },
  { value: 'DIGITAL_CONTENT', labelVi: 'D3: Nội dung số', labelEn: 'D3: Digital Content' },
  { value: 'SAFETY', labelVi: 'D4: An toàn số', labelEn: 'D4: Safety' },
  { value: 'PROBLEM_SOLVING', labelVi: 'D5: Giải quyết vấn đề', labelEn: 'D5: Problem Solving' },
  { value: 'AI_APPLICATION', labelVi: 'D6: Ứng dụng AI', labelEn: 'D6: AI Application' },
];

export const SKILL_CATEGORIES: { value: SkillCategory; labelVi: string; labelEn: string }[] = [
  { value: 'TECHNICAL', labelVi: 'Phát triển phần mềm', labelEn: 'Engineering' },
  { value: 'DEVOPS', labelVi: 'DevOps & Hạ tầng', labelEn: 'DevOps & Infra' },
  { value: 'BA_SOFT', labelVi: 'BA & Đội nhóm', labelEn: 'BA & Team' },
  { value: 'LANGUAGE', labelVi: 'Ngoại ngữ', labelEn: 'Languages' },
];
