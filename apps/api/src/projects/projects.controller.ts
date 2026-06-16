import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('projects')
export class ProjectsController {
  constructor(private projectsService: ProjectsService) {}

  @Get()
  async findAll(@Request() req: any, @Query('teamId') teamId: string) {
    return this.projectsService.findAll(req.user.id, teamId);
  }

  @Get(':id')
  async findOne(@Request() req: any, @Param('id') id: string) {
    return this.projectsService.findOne(req.user.id, id);
  }

  @Post()
  async create(@Request() req: any, @Body() body: any) {
    return this.projectsService.create(req.user.id, body);
  }

  @Delete(':id')
  async delete(@Request() req: any, @Param('id') id: string) {
    return this.projectsService.delete(req.user.id, id);
  }

  // Environment Variables
  @Post(':id/variables')
  async addOrUpdateEnvVar(@Request() req: any, @Param('id') id: string, @Body() body: any) {
    return this.projectsService.addOrUpdateEnvVar(req.user.id, id, body);
  }

  @Delete(':id/variables/:key')
  async deleteEnvVar(@Request() req: any, @Param('id') id: string, @Param('key') key: string) {
    return this.projectsService.deleteEnvVar(req.user.id, id, key);
  }

  // Custom Domains
  @Post(':id/domains')
  async addDomain(@Request() req: any, @Param('id') id: string, @Body('name') name: string) {
    return this.projectsService.addDomain(req.user.id, id, name);
  }

  @Post(':id/domains/:domainId/verify')
  async verifyDomain(@Request() req: any, @Param('id') id: string, @Param('domainId') domainId: string) {
    return this.projectsService.verifyDomain(req.user.id, id, domainId);
  }

  @Delete(':id/domains/:domainId')
  async deleteDomain(@Request() req: any, @Param('id') id: string, @Param('domainId') domainId: string) {
    return this.projectsService.deleteDomain(req.user.id, id, domainId);
  }

  // Deployments
  @Post(':id/deploy')
  async deploy(@Request() req: any, @Param('id') id: string) {
    return this.projectsService.deploy(req.user.id, id);
  }
}
