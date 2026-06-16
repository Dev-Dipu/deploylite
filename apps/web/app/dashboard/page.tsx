'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useUser } from '../../context/UserContext';
import { fetchApi } from '../../lib/api';
import {
  Plus,
  Search,
  ExternalLink,
  Shield,
  Layers,
  Globe,
  Database,
  ArrowUpRight,
  Loader2,
  RefreshCw,
  GitBranch,
} from 'lucide-react';

export default function DashboardHome() {
  const { user } = useUser();
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const activeTeam = user?.memberships?.[0]?.team;

  const loadProjects = async (showRefreshIndicator = false) => {
    if (!activeTeam) return;
    if (showRefreshIndicator) setRefreshing(true);
    try {
      const data = await fetchApi(`/projects?teamId=${activeTeam.id}`);
      setProjects(data);
    } catch (err) {
      console.error('Failed to load projects:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadProjects();
    
    // Set up polling to check build status updates for simulated builds
    const interval = setInterval(() => {
      loadProjects();
    }, 5000);
    
    return () => clearInterval(interval);
  }, [activeTeam]);

  const filteredProjects = projects.filter((project) =>
    project.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Compute metrics
  const totalProjects = projects.length;
  const activeDeployments = projects.filter(
    (p) => p.deployments?.[0]?.status === 'READY' || p.deployments?.[0]?.status === 'BUILDING'
  ).length;
  const totalDomains = projects.reduce((acc, p) => acc + (p.domains?.length || 0), 0);
  
  // Custom metrics based on active plan limits
  const plan = activeTeam?.billing?.plan || 'STARTER';
  const bandwidthLimit = plan === 'STARTER' ? 100 : plan === 'AGENCY' ? 500 : 1000;
  const projectLimit = plan === 'STARTER' ? 5 : plan === 'AGENCY' ? 25 : 'Unlimited';

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400">
        <Loader2 className="animate-spin h-8 w-8 text-violet-500 mb-4" />
        <p className="text-sm font-medium">Fetching projects...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Dashboard</h1>
          <p className="text-slate-405 text-sm mt-1">
            Manage your applications running on <span className="text-violet-400 font-semibold">{activeTeam?.name}</span>.
          </p>
        </div>

        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <button
            onClick={() => loadProjects(true)}
            disabled={refreshing}
            className="p-2.5 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors disabled:opacity-50 cursor-pointer"
            title="Refresh list"
          >
            <RefreshCw className={`h-4.5 w-4.5 ${refreshing ? 'animate-spin' : ''}`} />
          </button>

          <Link
            href="/dashboard/new"
            className="flex-1 sm:flex-initial inline-flex justify-center items-center py-2.5 px-4 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-xl text-sm font-semibold shadow-md shadow-violet-500/10 hover:shadow-violet-500/20 transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4 mr-2" /> New Project
          </Link>
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {/* Projects Card */}
        <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-5 md:p-6 shadow-xl relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Projects</p>
              <h3 className="text-2xl md:text-3xl font-extrabold text-white mt-2">
                {totalProjects}
                <span className="text-sm font-normal text-slate-500 ml-1">/ {projectLimit}</span>
              </h3>
            </div>
            <div className="p-2 rounded-lg bg-violet-600/10 text-violet-400">
              <Layers className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Deployments Card */}
        <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-5 md:p-6 shadow-xl relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Deployments</p>
              <h3 className="text-2xl md:text-3xl font-extrabold text-white mt-2">{activeDeployments}</h3>
            </div>
            <div className="p-2 rounded-lg bg-indigo-600/10 text-indigo-400">
              <Database className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Domains Card */}
        <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-5 md:p-6 shadow-xl relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Custom Domains</p>
              <h3 className="text-2xl md:text-3xl font-extrabold text-white mt-2">{totalDomains}</h3>
            </div>
            <div className="p-2 rounded-lg bg-cyan-600/10 text-cyan-400">
              <Globe className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Bandwidth Card */}
        <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-5 md:p-6 shadow-xl relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Bandwidth Usage</p>
              <h3 className="text-2xl md:text-3xl font-extrabold text-white mt-2">
                12.4 <span className="text-base font-medium text-slate-400">GB</span>
                <span className="text-xs font-normal text-slate-500 ml-1.5">of {bandwidthLimit} GB</span>
              </h3>
            </div>
            <div className="p-2 rounded-lg bg-emerald-600/10 text-emerald-400">
              <Shield className="h-5 w-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Projects list */}
      <div className="space-y-4">
        {/* Search bar */}
        <div className="relative max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4.5 w-4.5 text-slate-500" />
          </div>
          <input
            type="text"
            placeholder="Search projects..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-10 pr-4 py-2.5 bg-slate-900/50 border border-slate-850 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-all text-sm"
          />
        </div>

        {filteredProjects.length === 0 ? (
          <div className="border border-dashed border-slate-800/80 rounded-2xl py-16 text-center max-w-xl mx-auto">
            <Layers className="h-10 w-10 text-slate-600 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-white mb-2">No projects found</h3>
            <p className="text-sm text-slate-500 mb-6">
              {searchQuery ? 'Try adjusting your search query.' : 'Get started by creating your first deployment.'}
            </p>
            {!searchQuery && (
              <Link
                href="/dashboard/new"
                className="inline-flex items-center py-2 px-4 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-sm font-semibold shadow-md shadow-violet-500/10 transition-all cursor-pointer"
              >
                <Plus className="h-4 w-4 mr-2" /> Connect Repo
              </Link>
            )}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {filteredProjects.map((project) => {
              const latestDeployment = project.deployments?.[0];
              const status = latestDeployment?.status || 'QUEUED';

              let statusBadge = (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-800 text-slate-400 border border-slate-700">
                  Queued
                </span>
              );
              if (status === 'BUILDING') {
                statusBadge = (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse">
                    Building
                  </span>
                );
              } else if (status === 'READY') {
                statusBadge = (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    Ready
                  </span>
                );
              } else if (status === 'FAILED') {
                statusBadge = (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/20">
                    Failed
                  </span>
                );
              }

              return (
                <div
                  key={project.id}
                  className="bg-slate-900/30 border border-slate-900 hover:border-slate-800 rounded-2xl p-6 transition-all hover:shadow-2xl hover:shadow-violet-500/[0.02] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start gap-4 mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-white tracking-tight hover:text-violet-400 transition-colors">
                          <Link href={`/dashboard/project/${project.id}`}>{project.name}</Link>
                        </h3>
                        <div className="flex items-center text-xs text-slate-500 mt-1 font-mono">
                          <GitBranch className="h-3 w-3 mr-1" />
                          <span>{project.repoName}</span>
                        </div>
                      </div>
                      {statusBadge}
                    </div>

                    <div className="flex items-center space-x-2.5 mt-4">
                      <span className="px-2 py-0.5 rounded bg-slate-950 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                        {project.framework}
                      </span>
                      {project.liveUrl && status === 'READY' && (
                        <a
                          href={`http://${project.liveUrl}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-slate-400 hover:text-white transition-colors flex items-center"
                        >
                          {project.liveUrl} <ExternalLink className="h-3 w-3 ml-1" />
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="border-t border-slate-850/50 pt-4 mt-6 flex justify-between items-center text-xs text-slate-500">
                    <span>
                      Deployed {new Date(latestDeployment?.createdAt || project.createdAt).toLocaleDateString()}
                    </span>
                    <Link
                      href={`/dashboard/project/${project.id}`}
                      className="text-violet-400 font-semibold hover:text-violet-300 transition-colors flex items-center"
                    >
                      Manage <ArrowUpRight className="h-3.5 w-3.5 ml-0.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
