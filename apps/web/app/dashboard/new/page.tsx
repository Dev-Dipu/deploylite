'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '../../../context/UserContext';
import { fetchApi } from '../../../lib/api';
import {
  Search,
  ArrowRight,
  Settings,
  Terminal,
  Loader2,
  CheckCircle,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

const MOCK_REPOS = [
  { id: 101, name: 'saas-dashboard', repoName: 'saas-dashboard', framework: 'Next.js' },
  { id: 102, name: 'my-next-app', repoName: 'my-next-app', framework: 'Next.js' },
  { id: 103, name: 'portfolio-site', repoName: 'portfolio-site', framework: 'Vite' },
  { id: 104, name: 'blog-nuxt', repoName: 'blog-nuxt', framework: 'Nuxt' },
  { id: 105, name: 'astro-landing', repoName: 'astro-landing', framework: 'Astro' },
  { id: 106, name: 'express-api', repoName: 'express-api', framework: 'Express' },
];

export default function NewProject() {
  const { user } = useUser();
  const router = useRouter();
  const [step, setStep] = useState(1); // 1: Connect, 2: Select Repo, 3: Configure
  const [githubConnected, setGithubConnected] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRepo, setSelectedRepo] = useState<any | null>(null);
  const [projectName, setProjectName] = useState('');
  const [detectedFramework, setDetectedFramework] = useState('');
  const [envVars, setEnvVars] = useState<{ key: string; value: string }[]>([{ key: '', value: '' }]);
  const [deploying, setDeploying] = useState(false);
  const [error, setError] = useState('');

  const activeTeam = user?.memberships?.[0]?.team;

  const handleConnectGithub = () => {
    setGithubConnected(true);
    setStep(2);
  };

  const handleSelectRepo = (repo: any) => {
    setSelectedRepo(repo);
    setProjectName(repo.name);
    setDetectedFramework(repo.framework);
    setStep(3);
  };

  const handleAddEnvVar = () => {
    setEnvVars([...envVars, { key: '', value: '' }]);
  };

  const handleRemoveEnvVar = (idx: number) => {
    setEnvVars(envVars.filter((_, i) => i !== idx));
  };

  const handleEnvVarChange = (idx: number, field: 'key' | 'value', val: string) => {
    const updated = [...envVars];
    updated[idx][field] = val;
    setEnvVars(updated);
  };

  const handleDeploy = async () => {
    if (!projectName || !selectedRepo || !activeTeam) return;
    setDeploying(true);
    setError('');

    try {
      // Create project in database
      const project = await fetchApi('/projects', {
        method: 'POST',
        body: JSON.stringify({
          name: projectName,
          repoName: `github.com/${user?.name || 'user'}/${selectedRepo.repoName}`,
          repoId: selectedRepo.id,
          framework: detectedFramework,
          teamId: activeTeam.id,
        }),
      });

      // Save valid env vars
      for (const env of envVars) {
        if (env.key.trim() && env.value.trim()) {
          await fetchApi(`/projects/${project.id}/variables`, {
            method: 'POST',
            body: JSON.stringify({
              key: env.key.trim(),
              value: env.value.trim(),
            }),
          });
        }
      }

      // Redirect to the project build details
      router.push(`/dashboard/project/${project.id}`);
    } catch (err: any) {
      setError(err.message || 'Failed to trigger build');
      setDeploying(false);
    }
  };

  const filteredRepos = MOCK_REPOS.filter((repo) =>
    repo.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-3xl mx-auto space-y-8 py-4">
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">New Project</h1>
        <p className="text-slate-400 text-sm mt-1">Deploy a new application in under 2 minutes.</p>
      </div>

      {/* Steps Indicator */}
      <div className="flex items-center justify-between border border-slate-900 bg-slate-900/10 p-4 rounded-xl">
        <div className="flex items-center space-x-2.5">
          <div
            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
              step >= 1 ? 'bg-violet-600 text-white' : 'bg-slate-800 text-slate-500'
            }`}
          >
            1
          </div>
          <span className={`text-sm font-semibold ${step >= 1 ? 'text-white' : 'text-slate-500'}`}>Connect</span>
        </div>
        <div className="h-px bg-slate-900 flex-1 mx-4" />
        <div className="flex items-center space-x-2.5">
          <div
            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
              step >= 2 ? 'bg-violet-600 text-white' : 'bg-slate-800 text-slate-500'
            }`}
          >
            2
          </div>
          <span className={`text-sm font-semibold ${step >= 2 ? 'text-white' : 'text-slate-500'}`}>Select Repo</span>
        </div>
        <div className="h-px bg-slate-900 flex-1 mx-4" />
        <div className="flex items-center space-x-2.5">
          <div
            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
              step >= 3 ? 'bg-violet-600 text-white' : 'bg-slate-800 text-slate-500'
            }`}
          >
            3
          </div>
          <span className={`text-sm font-semibold ${step >= 3 ? 'text-white' : 'text-slate-500'}`}>Configure</span>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 text-sm flex items-center">
          <AlertCircle className="h-5 w-5 mr-3 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Step 1: Connect GitHub */}
      {step === 1 && (
        <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-8 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-slate-950 flex items-center justify-center mx-auto border border-slate-850 shadow-xl">
            <svg className="h-8 w-8 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
            </svg>
          </div>
          <div className="max-w-md mx-auto space-y-2">
            <h3 className="text-xl font-bold text-white">Import Git Repository</h3>
            <p className="text-slate-400 text-sm">
              Link your GitHub account to access your repositories. DeployLite will monitor pushes and redeploy.
            </p>
          </div>
          <button
            onClick={handleConnectGithub}
            className="inline-flex justify-center items-center py-3 px-6 bg-white hover:bg-slate-200 text-slate-950 rounded-xl text-sm font-bold shadow-lg shadow-white/5 transition-all cursor-pointer"
          >
            <svg className="h-5 w-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
            </svg> Connect GitHub Account
          </button>
        </div>
      )}

      {/* Step 2: Select Repository */}
      {step === 2 && (
        <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 space-y-4">
          <div className="flex justify-between items-center pb-4 border-b border-slate-850">
            <h3 className="text-lg font-bold text-white">Select a Repository</h3>
            <span className="text-xs text-slate-500 font-mono">github.com/{user?.name || 'user'}</span>
          </div>

          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Search className="h-4.5 w-4.5 text-slate-500" />
            </div>
            <input
              type="text"
              placeholder="Search repositories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-10 pr-4 py-2.5 bg-slate-950/60 border border-slate-850 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-all text-sm"
            />
          </div>

          <div className="divide-y divide-slate-850/60 max-h-[300px] overflow-y-auto pr-2">
            {filteredRepos.length === 0 ? (
              <p className="text-center py-8 text-sm text-slate-500">No repositories found.</p>
            ) : (
              filteredRepos.map((repo) => (
                <div
                  key={repo.id}
                  onClick={() => handleSelectRepo(repo)}
                  className="flex items-center justify-between py-3.5 px-3 hover:bg-slate-900/40 rounded-xl cursor-pointer transition-colors group"
                >
                  <div className="flex items-center space-x-3">
                    <svg className="h-5 w-5 text-slate-400 group-hover:text-white transition-colors" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
                    </svg>
                    <div>
                      <span className="text-sm font-bold text-white hover:text-violet-400 transition-colors">
                        {repo.name}
                      </span>
                      <span className="ml-2.5 px-2 py-0.5 rounded bg-slate-950 text-[9px] uppercase font-bold text-slate-400 tracking-wider">
                        {repo.framework}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-slate-500 group-hover:text-violet-400 transition-colors flex items-center">
                    Import <ArrowRight className="h-3 w-3 ml-1" />
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Step 3: Configure Project */}
      {step === 3 && selectedRepo && (
        <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 space-y-6">
          <div className="flex justify-between items-center pb-4 border-b border-slate-850">
            <div>
              <h3 className="text-lg font-bold text-white">Configure Application</h3>
              <p className="text-xs text-slate-500 mt-1">Repository: {selectedRepo.repoName}</p>
            </div>
            <button
              onClick={() => setStep(2)}
              className="text-xs text-slate-400 hover:text-white transition-colors font-semibold"
            >
              Change Repo
            </button>
          </div>

          {/* Form Settings */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-350">Project Name</label>
              <input
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                className="mt-1.5 block w-full px-4 py-2.5 bg-slate-950/60 border border-slate-850 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-all text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-350">Framework Preset</label>
              <div className="mt-1.5 relative">
                <select
                  value={detectedFramework}
                  onChange={(e) => setDetectedFramework(e.target.value)}
                  className="block w-full px-4 py-2.5 bg-slate-950/60 border border-slate-850 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-all text-sm appearance-none cursor-pointer"
                >
                  <option value="Next.js">Next.js</option>
                  <option value="React">React</option>
                  <option value="Vite">Vite</option>
                  <option value="Node.js">Node.js</option>
                  <option value="Express">Express</option>
                  <option value="Astro">Astro</option>
                  <option value="Nuxt">Nuxt</option>
                </select>
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-slate-500">
                  <Settings className="h-4.5 w-4.5 animate-spin-slow" />
                </div>
              </div>
              <p className="text-xs text-violet-400 mt-1 flex items-center font-medium">
                <Sparkles className="h-3 w-3 mr-1" /> Auto-detected framework
              </p>
            </div>
          </div>

          {/* Environment Variables */}
          <div className="space-y-4 pt-4 border-t border-slate-850">
            <div>
              <h4 className="text-sm font-bold text-white">Environment Variables</h4>
              <p className="text-xs text-slate-500 mt-0.5">Define keys and values for your build environment.</p>
            </div>

            <div className="space-y-3">
              {envVars.map((env, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <input
                    type="text"
                    placeholder="DATABASE_URL"
                    value={env.key}
                    onChange={(e) => handleEnvVarChange(idx, 'key', e.target.value)}
                    className="flex-1 px-3.5 py-2 bg-slate-950/60 border border-slate-850 rounded-xl text-white placeholder-slate-650 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-all text-xs font-mono"
                  />
                  <input
                    type="text"
                    placeholder="postgresql://..."
                    value={env.value}
                    onChange={(e) => handleEnvVarChange(idx, 'value', e.target.value)}
                    className="flex-1 px-3.5 py-2 bg-slate-950/60 border border-slate-850 rounded-xl text-white placeholder-slate-650 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-all text-xs font-mono"
                  />
                  <button
                    onClick={() => handleRemoveEnvVar(idx)}
                    className="text-xs text-red-400 hover:text-red-300 font-semibold px-2 cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              ))}

              <button
                type="button"
                onClick={handleAddEnvVar}
                className="text-xs font-semibold text-violet-400 hover:text-violet-300 transition-colors flex items-center"
              >
                + Add environment variable
              </button>
            </div>
          </div>

          {/* Action button */}
          <div className="pt-4 border-t border-slate-850 flex justify-end">
            <button
              onClick={handleDeploy}
              disabled={deploying}
              className="inline-flex justify-center items-center py-2.5 px-6 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-xl text-sm font-semibold shadow-md shadow-violet-500/10 transition-all disabled:opacity-50 cursor-pointer"
            >
              {deploying ? (
                <>
                  <Loader2 className="animate-spin h-4 w-4 mr-2" /> Deploying...
                </>
              ) : (
                <>
                  <Terminal className="h-4.5 w-4.5 mr-2" /> Deploy Application
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
