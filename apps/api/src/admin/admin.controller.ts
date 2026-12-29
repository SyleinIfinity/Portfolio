import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { AuthenticatedUser } from '../auth/auth.types';
import { AdminService } from './admin.service';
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

@ApiTags('Admin CRUD (M1–M7)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Patch('profile')
  updateProfile(
    @Req() req: { user: AuthenticatedUser },
    @Body() dto: UpdateProfileDto,
  ) {
    return this.adminService.updateProfile(req.user, dto);
  }

  @Post('education')
  createEducation(
    @Req() req: { user: AuthenticatedUser },
    @Body() dto: EducationDto,
  ) {
    return this.adminService.createEducation(req.user, dto);
  }

  @Patch('education/:id')
  updateEducation(
    @Req() req: { user: AuthenticatedUser },
    @Param('id') id: string,
    @Body() dto: UpdateEducationDto,
  ) {
    return this.adminService.updateEducation(req.user, id, dto);
  }

  @Delete('education/:id')
  deleteEducation(
    @Req() req: { user: AuthenticatedUser },
    @Param('id') id: string,
  ) {
    return this.adminService.deleteEducation(req.user, id);
  }

  @Post('skills')
  createSkill(@Req() req: { user: AuthenticatedUser }, @Body() dto: SkillDto) {
    return this.adminService.createSkill(req.user, dto);
  }

  @Patch('skills/:id')
  updateSkill(
    @Req() req: { user: AuthenticatedUser },
    @Param('id') id: string,
    @Body() dto: UpdateSkillDto,
  ) {
    return this.adminService.updateSkill(req.user, id, dto);
  }

  @Delete('skills/:id')
  deleteSkill(
    @Req() req: { user: AuthenticatedUser },
    @Param('id') id: string,
  ) {
    return this.adminService.deleteSkill(req.user, id);
  }

  @Post('projects')
  createProject(
    @Req() req: { user: AuthenticatedUser },
    @Body() dto: ProjectDto,
  ) {
    return this.adminService.createProject(req.user, dto);
  }

  @Patch('projects/:id')
  updateProject(
    @Req() req: { user: AuthenticatedUser },
    @Param('id') id: string,
    @Body() dto: UpdateProjectDto,
  ) {
    return this.adminService.updateProject(req.user, id, dto);
  }

  @Delete('projects/:id')
  deleteProject(
    @Req() req: { user: AuthenticatedUser },
    @Param('id') id: string,
  ) {
    return this.adminService.deleteProject(req.user, id);
  }

  @Post('achievements')
  createAchievement(
    @Req() req: { user: AuthenticatedUser },
    @Body() dto: AchievementDto,
  ) {
    return this.adminService.createAchievement(req.user, dto);
  }

  @Patch('achievements/:id')
  updateAchievement(
    @Req() req: { user: AuthenticatedUser },
    @Param('id') id: string,
    @Body() dto: UpdateAchievementDto,
  ) {
    return this.adminService.updateAchievement(req.user, id, dto);
  }

  @Delete('achievements/:id')
  deleteAchievement(
    @Req() req: { user: AuthenticatedUser },
    @Param('id') id: string,
  ) {
    return this.adminService.deleteAchievement(req.user, id);
  }

  @Post('experiences')
  createExperience(
    @Req() req: { user: AuthenticatedUser },
    @Body() dto: ExperienceDto,
  ) {
    return this.adminService.createExperience(req.user, dto);
  }

  @Patch('experiences/:id')
  updateExperience(
    @Req() req: { user: AuthenticatedUser },
    @Param('id') id: string,
    @Body() dto: UpdateExperienceDto,
  ) {
    return this.adminService.updateExperience(req.user, id, dto);
  }

  @Delete('experiences/:id')
  deleteExperience(
    @Req() req: { user: AuthenticatedUser },
    @Param('id') id: string,
  ) {
    return this.adminService.deleteExperience(req.user, id);
  }

  @Get('posts')
  listPosts() {
    return this.adminService.listAllPosts();
  }

  @Post('posts')
  createPost(
    @Req() req: { user: AuthenticatedUser },
    @Body() dto: BlogPostDto,
  ) {
    return this.adminService.createPost(req.user, dto);
  }

  @Patch('posts/:id')
  updatePost(
    @Req() req: { user: AuthenticatedUser },
    @Param('id') id: string,
    @Body() dto: UpdateBlogPostDto,
  ) {
    return this.adminService.updatePost(req.user, id, dto);
  }

  @Delete('posts/:id')
  deletePost(@Req() req: { user: AuthenticatedUser }, @Param('id') id: string) {
    return this.adminService.deletePost(req.user, id);
  }

  @Get('audit-logs')
  getAuditLogs() {
    return this.adminService.getAuditLogs();
  }

  @Post('reset-demo')
  resetDemo(@Req() req: { user: AuthenticatedUser }) {
    return this.adminService.resetDemo(req.user);
  }
}
