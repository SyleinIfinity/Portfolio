import { Injectable, NotFoundException } from '@nestjs/common';
import { VerificationStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CryptoService } from '../crypto/crypto.service';
import { SeedService } from '../seed/seed.service';
import { AuthenticatedUser } from '../auth/auth.types';
import {
  AchievementDto,
  BlogPostDto,
  EducationDto,
  ExperienceDto,
  ProjectDto,
  SkillDto,
  UpdateAchievementDto,
  UpdateBlogPostDto,
  UpdateEducationDto,
  UpdateExperienceDto,
  UpdateProfileDto,
  UpdateProjectDto,
  UpdateSkillDto,
} from './admin.dto';

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly crypto: CryptoService,
    private readonly seedService: SeedService,
  ) {}

  private async log(
    actor: AuthenticatedUser,
    action: string,
    entityType: string,
    entityId: string | null,
    summary: string,
  ) {
    await this.prisma.auditLog.create({
      data: {
        actorId: actor.id,
        actorEmail: actor.email,
        actorRole: actor.role,
        action,
        entityType,
        entityId,
        summary,
      },
    });
  }

  // M1 Profile
  async updateProfile(actor: AuthenticatedUser, dto: UpdateProfileDto) {
    const updated = await this.prisma.profile.update({
      where: { id: 'main' },
      data: dto,
    });
    await this.log(actor, 'UPDATE', 'Profile', 'main', 'Cập nhật hồ sơ M1');
    return updated;
  }

  // M2 Education
  async createEducation(actor: AuthenticatedUser, dto: EducationDto) {
    const created = await this.prisma.education.create({ data: dto });
    await this.log(
      actor,
      'CREATE',
      'Education',
      created.id,
      `Thêm học vấn: ${created.institutionVi}`,
    );
    return created;
  }

  async updateEducation(
    actor: AuthenticatedUser,
    id: string,
    dto: UpdateEducationDto,
  ) {
    const updated = await this.prisma.education.update({
      where: { id },
      data: dto,
    });
    await this.log(
      actor,
      'UPDATE',
      'Education',
      id,
      `Cập nhật học vấn: ${updated.institutionVi}`,
    );
    return updated;
  }

  async deleteEducation(actor: AuthenticatedUser, id: string) {
    const deleted = await this.prisma.education.delete({ where: { id } });
    await this.log(
      actor,
      'DELETE',
      'Education',
      id,
      `Xóa học vấn: ${deleted.institutionVi}`,
    );
    return { deleted: true, id };
  }

  // M3 Skills
  async createSkill(actor: AuthenticatedUser, dto: SkillDto) {
    const created = await this.prisma.skill.create({ data: dto });
    await this.log(
      actor,
      'CREATE',
      'Skill',
      created.id,
      `Thêm kỹ năng: ${created.name}`,
    );
    return created;
  }

  async updateSkill(
    actor: AuthenticatedUser,
    id: string,
    dto: UpdateSkillDto,
  ) {
    const updated = await this.prisma.skill.update({
      where: { id },
      data: dto,
    });
    await this.log(
      actor,
      'UPDATE',
      'Skill',
      id,
      `Cập nhật kỹ năng: ${updated.name}`,
    );
    return updated;
  }

  async deleteSkill(actor: AuthenticatedUser, id: string) {
    const deleted = await this.prisma.skill.delete({ where: { id } });
    await this.log(
      actor,
      'DELETE',
      'Skill',
      id,
      `Xóa kỹ năng: ${deleted.name}`,
    );
    return { deleted: true, id };
  }

  // M4 Projects
  async createProject(actor: AuthenticatedUser, dto: ProjectDto) {
    const created = await this.prisma.project.create({ data: dto });
    await this.log(
      actor,
      'CREATE',
      'Project',
      created.id,
      `Thêm dự án: ${created.titleVi}`,
    );
    return created;
  }

  async updateProject(
    actor: AuthenticatedUser,
    id: string,
    dto: UpdateProjectDto,
  ) {
    const updated = await this.prisma.project.update({
      where: { id },
      data: dto,
    });
    await this.log(
      actor,
      'UPDATE',
      'Project',
      id,
      `Cập nhật dự án: ${updated.titleVi}`,
    );
    return updated;
  }

  async deleteProject(actor: AuthenticatedUser, id: string) {
    const deleted = await this.prisma.project.delete({ where: { id } });
    await this.log(
      actor,
      'DELETE',
      'Project',
      id,
      `Xóa dự án: ${deleted.titleVi}`,
    );
    return { deleted: true, id };
  }

  // M5 Achievements (recomputes hash and resets to PENDING on edit to guarantee anti-tampering!)
  async createAchievement(actor: AuthenticatedUser, dto: AchievementDto) {
    const evidenceSha256 = this.crypto.computeAchievementEvidenceHash({
      verificationCode: dto.verificationCode,
      titleVi: dto.titleVi,
      issuerVi: dto.issuerVi,
      issueDate: dto.issueDate,
      evidenceFilePath: dto.evidenceFilePath,
    });
    const created = await this.prisma.achievement.create({
      data: {
        ...dto,
        evidenceGallery: dto.evidenceGallery ?? [],
        evidenceSha256,
        verificationStatus: VerificationStatus.PENDING,
      },
    });
    await this.log(
      actor,
      'CREATE',
      'Achievement',
      created.id,
      `Thêm minh chứng mới (${created.verificationCode}) ở trạng thái PENDING`,
    );
    return created;
  }

  async updateAchievement(
    actor: AuthenticatedUser,
    id: string,
    dto: UpdateAchievementDto,
  ) {
    const existing = await this.prisma.achievement.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new NotFoundException('Achievement not found');
    }
    const merged = {
      verificationCode: dto.verificationCode ?? existing.verificationCode,
      titleVi: dto.titleVi ?? existing.titleVi,
      issuerVi: dto.issuerVi ?? existing.issuerVi,
      issueDate: dto.issueDate ?? existing.issueDate,
      evidenceFilePath:
        dto.evidenceFilePath !== undefined
          ? dto.evidenceFilePath
          : existing.evidenceFilePath,
    };
    const nextSha = this.crypto.computeAchievementEvidenceHash(merged);
    const coreChanged =
      merged.verificationCode !== existing.verificationCode ||
      merged.titleVi !== existing.titleVi ||
      merged.issuerVi !== existing.issuerVi ||
      merged.issueDate !== existing.issueDate ||
      nextSha !== existing.evidenceSha256;

    const updated = await this.prisma.achievement.update({
      where: { id },
      data: {
        ...dto,
        evidenceSha256: nextSha,
        ...(coreChanged
          ? {
              verificationStatus: VerificationStatus.PENDING,
              signatureEd25519: null,
              verifiedAt: null,
              verifiedById: null,
              verifierNote:
                'Nội dung cốt lõi đã thay đổi — tự động chuyển về PENDING để chống làm giả sau khi ký.',
            }
          : {}),
      },
    });
    await this.log(
      actor,
      'UPDATE',
      'Achievement',
      id,
      `Cập nhật minh chứng ${updated.verificationCode}${coreChanged ? ' (reset về PENDING)' : ''}`,
    );
    return updated;
  }

  async deleteAchievement(actor: AuthenticatedUser, id: string) {
    const deleted = await this.prisma.achievement.delete({ where: { id } });
    await this.log(
      actor,
      'DELETE',
      'Achievement',
      id,
      `Xóa minh chứng: ${deleted.verificationCode}`,
    );
    return { deleted: true, id };
  }

  // M6 Experiences
  async createExperience(actor: AuthenticatedUser, dto: ExperienceDto) {
    const created = await this.prisma.experience.create({ data: dto });
    await this.log(
      actor,
      'CREATE',
      'Experience',
      created.id,
      `Thêm hoạt động/kinh nghiệm: ${created.titleVi}`,
    );
    return created;
  }

  async updateExperience(
    actor: AuthenticatedUser,
    id: string,
    dto: UpdateExperienceDto,
  ) {
    const updated = await this.prisma.experience.update({
      where: { id },
      data: dto,
    });
    await this.log(
      actor,
      'UPDATE',
      'Experience',
      id,
      `Cập nhật kinh nghiệm: ${updated.titleVi}`,
    );
    return updated;
  }

  async deleteExperience(actor: AuthenticatedUser, id: string) {
    const deleted = await this.prisma.experience.delete({ where: { id } });
    await this.log(
      actor,
      'DELETE',
      'Experience',
      id,
      `Xóa kinh nghiệm: ${deleted.titleVi}`,
    );
    return { deleted: true, id };
  }

  // M7 Blog posts
  async listAllPosts() {
    return this.prisma.blogPost.findMany({ orderBy: { publishedAt: 'desc' } });
  }

  async createPost(actor: AuthenticatedUser, dto: BlogPostDto) {
    const created = await this.prisma.blogPost.create({ data: dto });
    await this.log(
      actor,
      'CREATE',
      'BlogPost',
      created.id,
      `Tạo bài viết M7: ${created.titleVi}`,
    );
    return created;
  }

  async updatePost(
    actor: AuthenticatedUser,
    id: string,
    dto: UpdateBlogPostDto,
  ) {
    const updated = await this.prisma.blogPost.update({
      where: { id },
      data: dto,
    });
    await this.log(
      actor,
      'UPDATE',
      'BlogPost',
      id,
      `Cập nhật bài viết M7: ${updated.titleVi}`,
    );
    return updated;
  }

  async deletePost(actor: AuthenticatedUser, id: string) {
    const deleted = await this.prisma.blogPost.delete({ where: { id } });
    await this.log(
      actor,
      'DELETE',
      'BlogPost',
      id,
      `Xóa bài viết M7: ${deleted.titleVi}`,
    );
    return { deleted: true, id };
  }

  async getAuditLogs() {
    return this.prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 60,
    });
  }

  async resetDemo(actor: AuthenticatedUser) {
    return this.seedService.resetDemoData(actor.email);
  }
}
