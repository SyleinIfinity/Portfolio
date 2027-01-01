import { PartialType } from '@nestjs/swagger';
import {
  AchievementCategory,
  DigitalDomain,
  ExperienceType,
  ProjectStatus,
  SkillCategory,
} from '@prisma/client';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class UpdateProfileDto {
  @IsOptional() @IsString() fullName?: string;
  @IsOptional() @IsString() handle?: string;
  @IsOptional() @IsString() roleTitleVi?: string;
  @IsOptional() @IsString() roleTitleEn?: string;
  @IsOptional() @IsString() universityVi?: string;
  @IsOptional() @IsString() universityEn?: string;
  @IsOptional() @IsString() facultyVi?: string;
  @IsOptional() @IsString() facultyEn?: string;
  @IsOptional() @IsString() majorVi?: string;
  @IsOptional() @IsString() majorEn?: string;
  @IsOptional() @IsString() cohort?: string;
  @IsOptional() @IsString() studentId?: string;
  @IsOptional() @IsString() gpa?: string;
  @IsOptional() @IsString() locationVi?: string;
  @IsOptional() @IsString() locationEn?: string;
  @IsOptional() @IsString() bioVi?: string;
  @IsOptional() @IsString() bioEn?: string;
  @IsOptional() @IsString() careerGoalVi?: string;
  @IsOptional() @IsString() careerGoalEn?: string;
  @IsOptional() @IsString() avatarUrl?: string;
  @IsOptional() @IsString() email?: string;
  @IsOptional() @IsString() githubUrl?: string;
  @IsOptional() @IsString() linkedinUrl?: string | null;
  @IsOptional() @IsString() domain?: string;
  @IsOptional() @IsString() englishNoteVi?: string;
  @IsOptional() @IsString() englishNoteEn?: string;
  @IsOptional() @IsString() focusVi?: string;
  @IsOptional() @IsString() focusEn?: string;
  @IsOptional() @IsString() availabilityVi?: string;
  @IsOptional() @IsString() availabilityEn?: string;
  @IsOptional() @IsString() contactNoteVi?: string;
  @IsOptional() @IsString() contactNoteEn?: string;
}

export class EducationDto {
  @IsString() institutionVi: string;
  @IsString() institutionEn: string;
  @IsString() programVi: string;
  @IsString() programEn: string;
  @IsString() period: string;
  @IsOptional() @IsString() gpa?: string | null;
  @IsArray() @IsString({ each: true }) highlightsVi: string[];
  @IsArray() @IsString({ each: true }) highlightsEn: string[];
  @IsArray() @IsString({ each: true }) courses: string[];
  @IsOptional() @IsInt() sortOrder?: number;
}

export class SkillDto {
  @IsString() name: string;
  @IsEnum(SkillCategory) category: SkillCategory;
  @IsEnum(DigitalDomain) digitalDomain: DigitalDomain;
  @IsInt() @Min(0) @Max(100) proficiency: number;
  @IsString() levelLabelVi: string;
  @IsString() levelLabelEn: string;
  @IsString() evidenceNoteVi: string;
  @IsString() evidenceNoteEn: string;
  @IsOptional() @IsString() evidenceUrl?: string | null;
  @IsOptional() @IsInt() sortOrder?: number;
}

export class ProjectDto {
  @IsString() slug: string;
  @IsString() titleVi: string;
  @IsString() titleEn: string;
  @IsString() period: string;
  @IsString() roleVi: string;
  @IsString() roleEn: string;
  @IsOptional() @IsEnum(ProjectStatus) status?: ProjectStatus;
  @IsString() problemVi: string;
  @IsString() problemEn: string;
  @IsString() solutionVi: string;
  @IsString() solutionEn: string;
  @IsString() architectureNotesVi: string;
  @IsString() architectureNotesEn: string;
  @IsOptional() @IsString() architectureMermaid?: string | null;
  @IsString() impactVi: string;
  @IsString() impactEn: string;
  @IsOptional() @IsString() teamSize?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) responsibilitiesVi?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) responsibilitiesEn?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) deliverablesVi?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) deliverablesEn?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) challengesVi?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) challengesEn?: string[];
  @IsOptional() @IsString() lessonsVi?: string;
  @IsOptional() @IsString() lessonsEn?: string;
  @IsOptional() @IsString() coverImageUrl?: string | null;
  @IsOptional() @IsArray() @IsString({ each: true }) galleryUrls?: string[];
  @IsArray() @IsString({ each: true }) techStack: string[];
  @IsArray() @IsEnum(DigitalDomain, { each: true }) digitalDomains: DigitalDomain[];
  @IsOptional() @IsString() repoUrl?: string | null;
  @IsOptional() @IsString() liveUrl?: string | null;
  @IsOptional() @IsString() evidenceUrl?: string | null;
  @IsOptional() @IsBoolean() featured?: boolean;
  @IsOptional() @IsInt() sortOrder?: number;
}

export class AchievementDto {
  @IsString() verificationCode: string;
  @IsString() titleVi: string;
  @IsString() titleEn: string;
  @IsString() issuerVi: string;
  @IsString() issuerEn: string;
  @IsString() issueDate: string;
  @IsEnum(AchievementCategory) category: AchievementCategory;
  @IsEnum(DigitalDomain) digitalDomain: DigitalDomain;
  @IsString() descriptionVi: string;
  @IsString() descriptionEn: string;
  @IsOptional() @IsString() officialUrl?: string | null;
  @IsOptional() @IsString() evidenceFilePath?: string | null;
  @IsOptional() @IsArray() @IsString({ each: true }) evidenceGallery?: string[];
  @IsOptional() @IsInt() sortOrder?: number;
}

export class ExperienceDto {
  @IsString() titleVi: string;
  @IsString() titleEn: string;
  @IsString() organizationVi: string;
  @IsString() organizationEn: string;
  @IsEnum(ExperienceType) type: ExperienceType;
  @IsString() period: string;
  @IsInt() @Min(2015) @Max(2035) year: number;
  @IsString() summaryVi: string;
  @IsString() summaryEn: string;
  @IsArray() @IsString({ each: true }) highlightsVi: string[];
  @IsArray() @IsString({ each: true }) highlightsEn: string[];
  @IsOptional() @IsString() evidenceUrl?: string | null;
  @IsOptional() @IsInt() sortOrder?: number;
}

export class BlogPostDto {
  @IsString() slug: string;
  @IsString() titleVi: string;
  @IsString() titleEn: string;
  @IsString() excerptVi: string;
  @IsString() excerptEn: string;
  @IsString() contentVi: string;
  @IsString() contentEn: string;
  @IsArray() @IsString({ each: true }) tags: string[];
  @IsOptional() @IsBoolean() published?: boolean;
}

export class UpdateEducationDto extends PartialType(EducationDto) {}
export class UpdateSkillDto extends PartialType(SkillDto) {}
export class UpdateProjectDto extends PartialType(ProjectDto) {}
export class UpdateAchievementDto extends PartialType(AchievementDto) {}
export class UpdateExperienceDto extends PartialType(ExperienceDto) {}
export class UpdateBlogPostDto extends PartialType(BlogPostDto) {}
