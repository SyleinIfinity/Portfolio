-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'VERIFIER');

-- CreateEnum
CREATE TYPE "SkillCategory" AS ENUM ('TECHNICAL', 'DEVOPS', 'BA_SOFT', 'LANGUAGE');

-- CreateEnum
CREATE TYPE "DigitalDomain" AS ENUM ('DATA_INFO', 'COMM_COLLAB', 'DIGITAL_CONTENT', 'SAFETY', 'PROBLEM_SOLVING', 'AI_APPLICATION');

-- CreateEnum
CREATE TYPE "ProjectStatus" AS ENUM ('COMPLETED', 'IN_PROGRESS');

-- CreateEnum
CREATE TYPE "AchievementCategory" AS ENUM ('INTERNSHIP', 'SCHOLARSHIP', 'ACADEMIC', 'COMMUNITY', 'CERTIFICATE');

-- CreateEnum
CREATE TYPE "VerificationStatus" AS ENUM ('PENDING', 'VERIFIED', 'REVOKED');

-- CreateEnum
CREATE TYPE "ExperienceType" AS ENUM ('INTERNSHIP', 'LEADERSHIP', 'VOLUNTEER', 'CLUB', 'WORK');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "title" TEXT,
    "organization" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Profile" (
    "id" TEXT NOT NULL DEFAULT 'main',
    "fullName" TEXT NOT NULL,
    "handle" TEXT NOT NULL,
    "roleTitleVi" TEXT NOT NULL,
    "roleTitleEn" TEXT NOT NULL,
    "universityVi" TEXT NOT NULL,
    "universityEn" TEXT NOT NULL,
    "facultyVi" TEXT NOT NULL,
    "facultyEn" TEXT NOT NULL,
    "majorVi" TEXT NOT NULL,
    "majorEn" TEXT NOT NULL,
    "cohort" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "gpa" TEXT NOT NULL,
    "locationVi" TEXT NOT NULL,
    "locationEn" TEXT NOT NULL,
    "bioVi" TEXT NOT NULL,
    "bioEn" TEXT NOT NULL,
    "careerGoalVi" TEXT NOT NULL,
    "careerGoalEn" TEXT NOT NULL,
    "avatarUrl" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "githubUrl" TEXT NOT NULL,
    "linkedinUrl" TEXT,
    "domain" TEXT NOT NULL,
    "englishNoteVi" TEXT NOT NULL,
    "englishNoteEn" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Profile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Education" (
    "id" TEXT NOT NULL,
    "institutionVi" TEXT NOT NULL,
    "institutionEn" TEXT NOT NULL,
    "programVi" TEXT NOT NULL,
    "programEn" TEXT NOT NULL,
    "period" TEXT NOT NULL,
    "gpa" TEXT,
    "highlightsVi" TEXT[],
    "highlightsEn" TEXT[],
    "courses" TEXT[],
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Education_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Skill" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" "SkillCategory" NOT NULL,
    "digitalDomain" "DigitalDomain" NOT NULL,
    "proficiency" INTEGER NOT NULL,
    "levelLabelVi" TEXT NOT NULL,
    "levelLabelEn" TEXT NOT NULL,
    "evidenceNoteVi" TEXT NOT NULL,
    "evidenceNoteEn" TEXT NOT NULL,
    "evidenceUrl" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Skill_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Project" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "titleVi" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "period" TEXT NOT NULL,
    "roleVi" TEXT NOT NULL,
    "roleEn" TEXT NOT NULL,
    "status" "ProjectStatus" NOT NULL DEFAULT 'COMPLETED',
    "problemVi" TEXT NOT NULL,
    "problemEn" TEXT NOT NULL,
    "solutionVi" TEXT NOT NULL,
    "solutionEn" TEXT NOT NULL,
    "architectureNotesVi" TEXT NOT NULL,
    "architectureNotesEn" TEXT NOT NULL,
    "architectureMermaid" TEXT,
    "impactVi" TEXT NOT NULL,
    "impactEn" TEXT NOT NULL,
    "techStack" TEXT[],
    "digitalDomains" "DigitalDomain"[],
    "repoUrl" TEXT,
    "liveUrl" TEXT,
    "evidenceUrl" TEXT,
    "featured" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Achievement" (
    "id" TEXT NOT NULL,
    "verificationCode" TEXT NOT NULL,
    "titleVi" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "issuerVi" TEXT NOT NULL,
    "issuerEn" TEXT NOT NULL,
    "issueDate" TEXT NOT NULL,
    "category" "AchievementCategory" NOT NULL,
    "digitalDomain" "DigitalDomain" NOT NULL,
    "descriptionVi" TEXT NOT NULL,
    "descriptionEn" TEXT NOT NULL,
    "officialUrl" TEXT,
    "evidenceFilePath" TEXT,
    "evidenceGallery" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "evidenceSha256" TEXT NOT NULL,
    "verificationStatus" "VerificationStatus" NOT NULL DEFAULT 'PENDING',
    "verifiedById" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "signatureEd25519" TEXT,
    "verifierNote" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Achievement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Experience" (
    "id" TEXT NOT NULL,
    "titleVi" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "organizationVi" TEXT NOT NULL,
    "organizationEn" TEXT NOT NULL,
    "type" "ExperienceType" NOT NULL,
    "period" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "summaryVi" TEXT NOT NULL,
    "summaryEn" TEXT NOT NULL,
    "highlightsVi" TEXT[],
    "highlightsEn" TEXT[],
    "evidenceUrl" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Experience_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BlogPost" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "titleVi" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "excerptVi" TEXT NOT NULL,
    "excerptEn" TEXT NOT NULL,
    "contentVi" TEXT NOT NULL,
    "contentEn" TEXT NOT NULL,
    "tags" TEXT[],
    "published" BOOLEAN NOT NULL DEFAULT true,
    "publishedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BlogPost_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "actorId" TEXT,
    "actorEmail" TEXT NOT NULL,
    "actorRole" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT,
    "summary" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Project_slug_key" ON "Project"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Achievement_verificationCode_key" ON "Achievement"("verificationCode");

-- CreateIndex
CREATE UNIQUE INDEX "BlogPost_slug_key" ON "BlogPost"("slug");

-- AddForeignKey
ALTER TABLE "Achievement" ADD CONSTRAINT "Achievement_verifiedById_fkey" FOREIGN KEY ("verifiedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
