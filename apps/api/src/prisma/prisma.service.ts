import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  // In-memory data tables
  private static users: any[] = [];
  private static teams: any[] = [];
  private static teamMembers: any[] = [];
  private static projects: any[] = [];
  private static variables: any[] = [];
  private static deployments: any[] = [];
  private static domains: any[] = [];
  private static billings: any[] = [];

  async onModuleInit() {
    console.log('================================================================');
    console.log('DEPLOYLITE: Using In-Memory Mock Database for Zero-Config testing.');
    console.log('No Docker or local PostgreSQL connection is required!');
    console.log('================================================================');
  }

  async onModuleDestroy() {}

  async $connect() {}
  async $disconnect() {}

  async $transaction(fn: (tx: any) => Promise<any>) {
    return fn(this);
  }

  user = {
    findUnique: async (args: { where: { email?: string; id?: string }; select?: any }) => {
      const { email, id } = args.where;
      const user = PrismaService.users.find(u => (email ? u.email === email : u.id === id));
      if (!user) return null;

      // Automatically mock memberships lookup if needed by validateUser
      const memberships = PrismaService.teamMembers
        .filter(m => m.userId === user.id)
        .map(m => {
          const team = PrismaService.teams.find(t => t.id === m.teamId);
          const billing = PrismaService.billings.find(b => b.teamId === m.teamId);
          return {
            ...m,
            team: team ? { ...team, billing } : null,
          };
        });

      return {
        id: user.id,
        email: user.email,
        name: user.name,
        password: user.password,
        memberships,
      };
    },
    create: async (args: { data: any }) => {
      const user = {
        id: 'usr_' + Math.random().toString(36).substring(2, 9),
        name: args.data.name,
        email: args.data.email,
        password: args.data.password,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      PrismaService.users.push(user);
      return user;
    }
  };

  team = {
    create: async (args: { data: any }) => {
      const team = {
        id: 'team_' + Math.random().toString(36).substring(2, 9),
        name: args.data.name,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      PrismaService.teams.push(team);
      return team;
    }
  };

  teamMember = {
    findUnique: async (args: { where: { teamId_userId: { teamId: string; userId: string } } }) => {
      const { teamId, userId } = args.where.teamId_userId;
      const member = PrismaService.teamMembers.find(
        m => m.teamId === teamId && m.userId === userId
      );
      return member || null;
    },
    create: async (args: { data: any }) => {
      const member = {
        id: 'mem_' + Math.random().toString(36).substring(2, 9),
        teamId: args.data.teamId,
        userId: args.data.userId,
        role: args.data.role || 'VIEWER',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      PrismaService.teamMembers.push(member);
      return member;
    }
  };

  billing = {
    create: async (args: { data: any }) => {
      const billing = {
        id: 'bill_' + Math.random().toString(36).substring(2, 9),
        teamId: args.data.teamId,
        plan: args.data.plan || 'STARTER',
        status: args.data.status || 'active',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      PrismaService.billings.push(billing);
      return billing;
    }
  };

  project = {
    findMany: async (args: { where: { teamId: string }; include?: any }) => {
      const projects = PrismaService.projects.filter(p => p.teamId === args.where.teamId);
      return projects.map(p => {
        const mapped = { ...p };
        if (args.include?.deployments) {
          mapped.deployments = PrismaService.deployments
            .filter(d => d.projectId === p.id)
            .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
          if (args.include.deployments.take) {
            mapped.deployments = mapped.deployments.slice(0, args.include.deployments.take);
          }
        }
        if (args.include?.domains) {
          mapped.domains = PrismaService.domains.filter(d => d.projectId === p.id);
        }
        return mapped;
      });
    },
    findUnique: async (args: { where: { id: string }; include?: any }) => {
      const project = PrismaService.projects.find(p => p.id === args.where.id);
      if (!project) return null;
      const mapped = { ...project };
      if (args.include?.variables) {
        mapped.variables = PrismaService.variables.filter(v => v.projectId === project.id);
      }
      if (args.include?.deployments) {
        mapped.deployments = PrismaService.deployments
          .filter(d => d.projectId === project.id)
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      }
      if (args.include?.domains) {
        mapped.domains = PrismaService.domains.filter(d => d.projectId === project.id);
      }
      return mapped;
    },
    create: async (args: { data: any }) => {
      const project = {
        id: 'proj_' + Math.random().toString(36).substring(2, 9),
        name: args.data.name,
        repoName: args.data.repoName,
        repoId: args.data.repoId,
        framework: args.data.framework,
        teamId: args.data.teamId,
        liveUrl: args.data.liveUrl,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      PrismaService.projects.push(project);
      return project;
    },
    delete: async (args: { where: { id: string } }) => {
      PrismaService.projects = PrismaService.projects.filter(p => p.id !== args.where.id);
      PrismaService.deployments = PrismaService.deployments.filter(d => d.projectId !== args.where.id);
      PrismaService.domains = PrismaService.domains.filter(d => d.projectId !== args.where.id);
      PrismaService.variables = PrismaService.variables.filter(v => v.projectId !== args.where.id);
      return { id: args.where.id };
    }
  };

  environmentVariable = {
    upsert: async (args: { where: { projectId_key: { projectId: string; key: string } }; update: any; create: any }) => {
      const { projectId, key } = args.where.projectId_key;
      const idx = PrismaService.variables.findIndex(v => v.projectId === projectId && v.key === key);
      if (idx !== -1) {
        PrismaService.variables[idx].value = args.update.value;
        return PrismaService.variables[idx];
      } else {
        const variable = {
          id: 'env_' + Math.random().toString(36).substring(2, 9),
          projectId,
          key,
          value: args.create.value,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        PrismaService.variables.push(variable);
        return variable;
      }
    },
    delete: async (args: { where: { projectId_key: { projectId: string; key: string } } }) => {
      const { projectId, key } = args.where.projectId_key;
      PrismaService.variables = PrismaService.variables.filter(
        v => !(v.projectId === projectId && v.key === key)
      );
      return { success: true };
    }
  };

  domain = {
    findUnique: async (args: { where: { id?: string; name?: string }; include?: any }) => {
      const domain = PrismaService.domains.find(d => {
        if (args.where.id) return d.id === args.where.id;
        if (args.where.name) return d.name === args.where.name;
        return false;
      });
      if (!domain) return null;

      const mapped = { ...domain };
      if (args.include?.project) {
        mapped.project = PrismaService.projects.find(p => p.id === domain.projectId);
      }
      return mapped;
    },
    create: async (args: { data: any }) => {
      const domain = {
        id: 'dom_' + Math.random().toString(36).substring(2, 9),
        name: args.data.name,
        verified: args.data.verified || false,
        sslIssued: args.data.sslIssued || false,
        projectId: args.data.projectId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      PrismaService.domains.push(domain);
      return domain;
    },
    update: async (args: { where: { id: string }; data: any }) => {
      const idx = PrismaService.domains.findIndex(d => d.id === args.where.id);
      if (idx !== -1) {
        PrismaService.domains[idx] = {
          ...PrismaService.domains[idx],
          ...args.data,
          updatedAt: new Date(),
        };
        return PrismaService.domains[idx];
      }
      throw new Error('Domain not found');
    },
    delete: async (args: { where: { id: string } }) => {
      PrismaService.domains = PrismaService.domains.filter(d => d.id !== args.where.id);
      return { success: true };
    }
  };

  deployment = {
    create: async (args: { data: any }) => {
      const deployment = {
        id: 'dep_' + Math.random().toString(36).substring(2, 9),
        projectId: args.data.projectId,
        status: args.data.status || 'QUEUED',
        commitHash: args.data.commitHash || 'main',
        commitMsg: args.data.commitMsg || '',
        buildLogs: args.data.buildLogs || '',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      PrismaService.deployments.push(deployment);
      return deployment;
    },
    update: async (args: { where: { id: string }; data: any }) => {
      const idx = PrismaService.deployments.findIndex(d => d.id === args.where.id);
      if (idx !== -1) {
        PrismaService.deployments[idx] = {
          ...PrismaService.deployments[idx],
          ...args.data,
          updatedAt: new Date(),
        };
        return PrismaService.deployments[idx];
      }
      throw new Error('Deployment not found');
    }
  };
}
