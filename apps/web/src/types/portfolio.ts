export type DigitalDomain =
  | 'DATA_INFO'
  | 'COMM_COLLAB'
  | 'DIGITAL_CONTENT'
  | 'SAFETY'
  | 'PROBLEM_SOLVING'
  | 'AI_APPLICATION';

export type SkillCategory = 'TECHNICAL' | 'DEVOPS' | 'BA_SOFT' | 'LANGUAGE';
export type ProjectStatus = 'COMPLETED' | 'IN_PROGRESS';
export type AchievementCategory =
  | 'INTERNSHIP'
  | 'SCHOLARSHIP'
  | 'ACADEMIC'
  | 'COMMUNITY'
  | 'CERTIFICATE';
export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'REVOKED';
export type ExperienceType =
  | 'INTERNSHIP'
  | 'LEADERSHIP'
  | 'VOLUNTEER'
  | 'CLUB'
  | 'WORK';

export type MediaCategory = 'AVATAR' | 'EVIDENCE' | 'PROJECT' | 'GENERAL';

export interface MediaAsset {
  id: string;
  filename: string;
  folder: string;
  storagePath: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  sha256: string;
  url: string;
  category: MediaCategory;
  altVi?: string | null;
  altEn?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Profile {
  id: string;
  fullName: string;
  handle: string;
  roleTitleVi: string;
  roleTitleEn: string;
  universityVi: string;
  universityEn: string;
  facultyVi: string;
  facultyEn: string;
  majorVi: string;
  majorEn: string;
  cohort: string;
  studentId: string;
  gpa: string;
  locationVi: string;
  locationEn: string;
  bioVi: string;
  bioEn: string;
  careerGoalVi: string;
  careerGoalEn: string;
  avatarUrl: string;
  email: string;
  githubUrl: string;
  linkedinUrl?: string | null;
  domain: string;
  englishNoteVi: string;
  englishNoteEn: string;
  focusVi: string;
  focusEn: string;
  availabilityVi: string;
  availabilityEn: string;
  contactNoteVi: string;
  contactNoteEn: string;
  updatedAt: string;
}

export interface Education {
  id: string;
  institutionVi: string;
  institutionEn: string;
  programVi: string;
  programEn: string;
  period: string;
  gpa?: string | null;
  highlightsVi: string[];
  highlightsEn: string[];
  courses: string[];
  sortOrder: number;
}

export interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
  digitalDomain: DigitalDomain;
  proficiency: number;
  levelLabelVi: string;
  levelLabelEn: string;
  evidenceNoteVi: string;
  evidenceNoteEn: string;
  evidenceUrl?: string | null;
  sortOrder: number;
}

export interface Project {
  id: string;
  slug: string;
  titleVi: string;
  titleEn: string;
  period: string;
  roleVi: string;
  roleEn: string;
  status: ProjectStatus;
  problemVi: string;
  problemEn: string;
  solutionVi: string;
  solutionEn: string;
  architectureNotesVi: string;
  architectureNotesEn: string;
  architectureMermaid?: string | null;
  impactVi: string;
  impactEn: string;
  teamSize: string;
  responsibilitiesVi: string[];
  responsibilitiesEn: string[];
  deliverablesVi: string[];
  deliverablesEn: string[];
  challengesVi: string[];
  challengesEn: string[];
  lessonsVi: string;
  lessonsEn: string;
  coverImageUrl?: string | null;
  galleryUrls: string[];
  techStack: string[];
  digitalDomains: DigitalDomain[];
  repoUrl?: string | null;
  liveUrl?: string | null;
  evidenceUrl?: string | null;
  featured: boolean;
  sortOrder: number;
}

export interface Achievement {
  id: string;
  verificationCode: string;
  titleVi: string;
  titleEn: string;
  issuerVi: string;
  issuerEn: string;
  issueDate: string;
  category: AchievementCategory;
  digitalDomain: DigitalDomain;
  descriptionVi: string;
  descriptionEn: string;
  officialUrl?: string | null;
  evidenceFilePath?: string | null;
  evidenceGallery: string[];
  evidenceSha256: string;
  verificationStatus: VerificationStatus;
  verifiedBy?: {
    name: string;
    title?: string | null;
    organization?: string | null;
  } | null;
  verifiedAt?: string | null;
  signatureEd25519?: string | null;
  verifierNote?: string | null;
  signatureValid?: boolean;
  sortOrder: number;
}

export interface Experience {
  id: string;
  titleVi: string;
  titleEn: string;
  organizationVi: string;
  organizationEn: string;
  type: ExperienceType;
  period: string;
  year: number;
  summaryVi: string;
  summaryEn: string;
  highlightsVi: string[];
  highlightsEn: string[];
  evidenceUrl?: string | null;
  sortOrder: number;
}

export interface BlogPost {
  id: string;
  slug: string;
  titleVi: string;
  titleEn: string;
  excerptVi: string;
  excerptEn: string;
  contentVi: string;
  contentEn: string;
  tags: string[];
  published: boolean;
  publishedAt: string;
}

export interface RadarDomainPoint {
  domain: DigitalDomain;
  code: string;
  labelVi: string;
  labelEn: string;
  shortVi: string;
  shortEn: string;
  circularRef: string;
  score: number;
  skillCount: number;
  projectCount: number;
  achievementCount: number;
  skillIds: string[];
  projectIds: string[];
  achievementIds: string[];
}

export interface PortfolioPayload {
  profile: Profile;
  education: Education[];
  skills: Skill[];
  projects: Project[];
  achievements: Achievement[];
  experiences: Experience[];
  blogPosts: BlogPost[];
  digitalCompetenceRadar: RadarDomainPoint[];
  meta: {
    publicKeyFingerprint: string;
    signingAlgorithm: string;
    totalProjects: number;
    totalSkills: number;
    totalAchievements: number;
    verifiedAchievements: number;
    generatedAt: string;
  };
}

export interface HealthPayload {
  status: 'ok' | 'degraded';
  db: 'connected' | 'error';
  dbLatencyMs: number;
  uptimeSeconds: number;
  nodeVersion: string;
  appVersion: string;
  commitSha: string;
  domain: string;
  signingKeyFingerprint: string;
  timestamp: string;
}

export interface VerificationResponse {
  achievement: Achievement;
  owner: {
    fullName: string;
    domain: string;
    universityVi: string;
    cohort: string;
    studentId: string;
  } | null;
  cryptography: {
    algorithm: string;
    publicKeyFingerprint: string;
    publicKeyPem: string;
    signatureValid: boolean;
    verifyUrl: string;
    qrDataUrl: string;
  };
}

export interface TamperCheckResponse {
  verificationCode: string;
  matched: boolean;
  verdict: 'INTACT' | 'TAMPERED';
  expectedHash: string;
  actualHash: string;
  checkedAt: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'VERIFIER';
  title?: string | null;
  organization?: string | null;
}

export interface AuditLogItem {
  id: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  summary: string;
  createdAt: string;
}
