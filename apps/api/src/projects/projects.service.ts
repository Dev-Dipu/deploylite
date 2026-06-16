import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProjectsService {
  constructor(private prisma: PrismaService) {}

  async checkAccess(userId: string, teamId: string) {
    const membership = await this.prisma.teamMember.findUnique({
      where: {
        teamId_userId: {
          teamId,
          userId,
        },
      },
    });
    if (!membership) {
      throw new ForbiddenException('You do not have access to this team');
    }
    return membership;
  }

  async findAll(userId: string, teamId: string) {
    await this.checkAccess(userId, teamId);
    return this.prisma.project.findMany({
      where: { teamId },
      include: {
        deployments: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
        domains: true,
      },
    });
  }

  async findOne(userId: string, projectId: string) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      include: {
        variables: true,
        deployments: {
          orderBy: { createdAt: 'desc' },
        },
        domains: true,
      },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    await this.checkAccess(userId, project.teamId);
    return project;
  }

  async create(userId: string, body: any) {
    const { name, repoName, repoId, framework, teamId } = body;
    await this.checkAccess(userId, teamId);

    return this.prisma.$transaction(async (tx) => {
      // Create Project
      const project = await tx.project.create({
        data: {
          name,
          repoName,
          repoId: Number(repoId) || 0,
          framework: framework || 'Next.js',
          teamId,
          liveUrl: `${name.toLowerCase()}.deploylite.app`,
        },
      });

      // Issue Default Domain
      await tx.domain.create({
        data: {
          name: `${name.toLowerCase()}.deploylite.app`,
          verified: true,
          sslIssued: true,
          projectId: project.id,
        },
      });

      // Create Initial Deployment in QUEUED status
      const deployment = await tx.deployment.create({
        data: {
          projectId: project.id,
          status: 'QUEUED',
          commitHash: 'main',
          commitMsg: 'Initial Deployment',
          buildLogs: 'Initializing build environment...\n',
        },
      });

      // Trigger a mock build process asynchronously for the MVP
      this.triggerMockBuild(deployment.id);

      return {
        ...project,
        deploymentId: deployment.id,
      };
    });
  }

  async delete(userId: string, projectId: string) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });
    if (!project) {
      throw new NotFoundException('Project not found');
    }
    await this.checkAccess(userId, project.teamId);

    await this.prisma.project.delete({
      where: { id: projectId },
    });

    return { success: true };
  }

  // Environment Variables
  async addOrUpdateEnvVar(userId: string, projectId: string, body: any) {
    const { key, value } = body;
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });
    if (!project) {
      throw new NotFoundException('Project not found');
    }
    await this.checkAccess(userId, project.teamId);

    return this.prisma.environmentVariable.upsert({
      where: {
        projectId_key: {
          projectId,
          key,
        },
      },
      update: { value },
      create: {
        projectId,
        key,
        value,
      },
    });
  }

  async deleteEnvVar(userId: string, projectId: string, key: string) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });
    if (!project) {
      throw new NotFoundException('Project not found');
    }
    await this.checkAccess(userId, project.teamId);

    await this.prisma.environmentVariable.delete({
      where: {
        projectId_key: {
          projectId,
          key,
        },
      },
    });

    return { success: true };
  }

  // Custom Domains
  async addDomain(userId: string, projectId: string, name: string) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });
    if (!project) {
      throw new NotFoundException('Project not found');
    }
    await this.checkAccess(userId, project.teamId);

    return this.prisma.domain.create({
      data: {
        name,
        verified: false,
        sslIssued: false,
        projectId,
      },
    });
  }

  async verifyDomain(userId: string, projectId: string, domainId: string) {
    const domain = await this.prisma.domain.findUnique({
      where: { id: domainId },
      include: { project: true },
    });
    if (!domain || domain.projectId !== projectId) {
      throw new NotFoundException('Domain not found');
    }
    await this.checkAccess(userId, domain.project.teamId);

    // Mock verification (success 100% of the time for demo)
    return this.prisma.domain.update({
      where: { id: domainId },
      data: {
        verified: true,
        sslIssued: true,
      },
    });
  }

  async deleteDomain(userId: string, projectId: string, domainId: string) {
    const domain = await this.prisma.domain.findUnique({
      where: { id: domainId },
      include: { project: true },
    });
    if (!domain || domain.projectId !== projectId) {
      throw new NotFoundException('Domain not found');
    }
    await this.checkAccess(userId, domain.project.teamId);

    await this.prisma.domain.delete({
      where: { id: domainId },
    });

    return { success: true };
  }

  async deploy(userId: string, projectId: string) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });
    if (!project) {
      throw new NotFoundException('Project not found');
    }
    await this.checkAccess(userId, project.teamId);

    const deployment = await this.prisma.deployment.create({
      data: {
        projectId,
        status: 'QUEUED',
        commitHash: 'manual',
        commitMsg: 'Manual Redeploy',
        buildLogs: 'Initializing manual build environment...\n',
      },
    });

    this.triggerMockBuild(deployment.id);

    return deployment;
  }

  // Mock Build engine simulating progress and real-time logs updating every few seconds
  private triggerMockBuild(deploymentId: string) {
    const logsSteps = [
      'Cloning repository github.com/deploylite/project-name...\n',
      'Cloning repository github.com/deploylite/project-name... ✔\n',
      'Detecting framework and build configurations...\n',
      'Found Next.js application. Configuring environment variables...\n',
      'Running: npm install --legacy-peer-deps...\n',
      'added 429 packages, and audited 430 packages in 12s\n',
      'Running: npm run build (next build)...\n',
      'info  - Need to disable some telemetry? Run: npx next telemetry disable\n',
      'info  - Creating an optimized production build...\n',
      'info  - Compiled successfully\n',
      'info  - Collecting page data...\n',
      'Route (app)                              Size     First Load JS\n',
      '┌ ○ /                                    142 B          92.4 kB\n',
      '└ ○ /login                               842 B            95 kB\n',
      '+ First Load JS shared by all            92.1 kB\n',
      'Running container: docker run -d -p 8080:3000 deploylite-app-image\n',
      'Performing container health check...\n',
      'Health check status: 200 OK. Dynamic routing configured via Traefik. ✔\n',
      '🎉 Deployment Successful! App is live.\n',
    ];

    let currentLog = 'Initializing build environment...\n';
    let step = 0;

    const interval = setInterval(async () => {
      if (step >= logsSteps.length) {
        clearInterval(interval);
        // Mark as ready
        await this.prisma.deployment.update({
          where: { id: deploymentId },
          data: { status: 'READY' },
        }).catch(() => {});
        return;
      }

      currentLog += logsSteps[step];
      step++;

      const status = step < logsSteps.length ? 'BUILDING' : 'READY';

      await this.prisma.deployment.update({
        where: { id: deploymentId },
        data: {
          status,
          buildLogs: currentLog,
        },
      }).catch(() => {});
    }, 2500); // Progress updates every 2.5s to simulate build time
  }
}
