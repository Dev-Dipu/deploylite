'use client';

import React, { useState, useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useUser } from '../../../../context/UserContext';
import { fetchApi } from '../../../../lib/api';
import {
  Terminal,
  Settings,
  Globe,
  BarChart3,
  Loader2,
  Play,
  Trash2,
  Plus,
  RefreshCw,
  GitBranch,
  ExternalLink,
  CheckCircle,
  Copy,
  AlertTriangle,
} from 'lucide-react';

export default function ProjectDetails() {
  const { user } = useUser();
  const router = useRouter();
  const pathname = usePathname();
  
  // Extract project ID from pathname (e.g. /dashboard/project/[id])
  const projectId = pathname.split('/').pop() || '';

  const [project, setProject] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'deployments' | 'env' | 'domains' | 'analytics'>('deployments');
  
  // Environment variables form state
  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');
  const [addingEnv, setAddingEnv] = useState(false);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState('');

  // Domains form state
  const [newDomain, setNewDomain] = useState('');
  const [addingDomain, setAddingDomain] = useState(false);
  const [verifyingDomainId, setVerifyingDomainId] = useState<string | null>(null);

  // Deployment action state
  const [redeploying, setRedeploying] = useState(false);
  const [deletingProject, setDeletingProject] = useState(false);

  const consoleEndRef = useRef<HTMLDivElement>(null);

  const loadProject = async () => {
    if (!projectId) return;
    try {
      const data = await fetchApi(`/projects/${projectId}`);
      setProject(data);
    } catch (err) {
      console.error('Failed to load project:', err);
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProject();
    
    // Set up polling to update logs or build status in real time
    const interval = setInterval(() => {
      loadProject();
    }, 4000);

    return () => clearInterval(interval);
  }, [projectId]);

  // Scroll to bottom of logs on update
  useEffect(() => {
    if (consoleEndRef.current) {
      consoleEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [project?.deployments?.[0]?.buildLogs]);

  const handleRedeploy = async () => {
    if (!project) return;
    setRedeploying(true);
    try {
      await fetchApi(`/projects/${project.id}/deploy`, { method: 'POST' });
      setActiveTab('deployments');
      loadProject();
    } catch (err) {
      console.error('Redeploy failed:', err);
      alert('Redeploy failed');
    } finally {
      setRedeploying(false);
    }
  };

  const handleDeleteProject = async () => {
    if (!project || !confirm('Are you sure you want to delete this project? All containers, logs, and variables will be destroyed.')) return;
    setDeletingProject(true);
    try {
      await fetchApi(`/projects/${project.id}`, { method: 'DELETE' });
      router.push('/dashboard');
    } catch (err) {
      console.error('Delete failed:', err);
      alert('Delete failed');
      setDeletingProject(false);
    }
  };

  // Env Vars Handlers
  const handleAddEnv = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKey.trim() || !newValue.trim()) return;
    setAddingEnv(true);
    try {
      await fetchApi(`/projects/${project.id}/variables`, {
        method: 'POST',
        body: JSON.stringify({ key: newKey.trim(), value: newValue.trim() }),
      });
      setNewKey('');
      setNewValue('');
      loadProject();
    } catch (err) {
      console.error(err);
    } finally {
      setAddingEnv(false);
    }
  };

  const handleDeleteEnv = async (key: string) => {
    try {
      await fetchApi(`/projects/${project.id}/variables/${key}`, { method: 'DELETE' });
      loadProject();
    } catch (err) {
      console.error(err);
    }
  };

  const handleStartEditEnv = (key: string, val: string) => {
    setEditingKey(key);
    setEditingValue(val);
  };

  const handleSaveEditEnv = async () => {
    if (!editingKey) return;
    try {
      await fetchApi(`/projects/${project.id}/variables`, {
        method: 'POST',
        body: JSON.stringify({ key: editingKey, value: editingValue }),
      });
      setEditingKey(null);
      setEditingValue('');
      loadProject();
    } catch (err) {
      console.error(err);
    }
  };

  // Domains Handlers
  const handleAddDomain = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDomain.trim()) return;
    setAddingDomain(true);
    try {
      await fetchApi(`/projects/${project.id}/domains`, {
        method: 'POST',
        body: JSON.stringify({ name: newDomain.trim() }),
      });
      setNewDomain('');
      loadProject();
    } catch (err) {
      console.error(err);
    } finally {
      setAddingDomain(false);
    }
  };

  const handleVerifyDomain = async (domainId: string) => {
    setVerifyingDomainId(domainId);
    try {
      await fetchApi(`/projects/${project.id}/domains/${domainId}/verify`, { method: 'POST' });
      loadProject();
    } catch (err) {
      console.error(err);
    } finally {
      setVerifyingDomainId(null);
    }
  };

  const handleDeleteDomain = async (domainId: string) => {
    try {
      await fetchApi(`/projects/${project.id}/domains/${domainId}`, { method: 'DELETE' });
      loadProject();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400">
        <Loader2 className="animate-spin h-8 w-8 text-violet-500 mb-4" />
        <p className="text-sm font-medium">Loading project settings...</p>
      </div>
    );
  }

  if (!project) return null;

  const latestDeployment = project.deployments?.[0];
  const status = latestDeployment?.status || 'QUEUED';

  return (
    <div className="space-y-8">
      {/* Project Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-6 border-b border-slate-900">
        <div>
          <div className="flex items-center space-x-3">
            <h1 className="text-3xl font-extrabold text-white tracking-tight">{project.name}</h1>
            <span className="px-2.5 py-0.5 rounded bg-slate-900 text-xs font-bold text-slate-400 tracking-wider">
              {project.framework}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-2 font-mono">
            <div className="flex items-center">
              <GitBranch className="h-3.5 w-3.5 mr-1" />
              <span>{project.repoName}</span>
            </div>
            {project.liveUrl && status === 'READY' && (
              <a
                href={`http://${project.liveUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-violet-400 hover:text-violet-300 transition-colors flex items-center font-semibold"
              >
                {project.liveUrl} <ExternalLink className="h-3 w-3 ml-1" />
              </a>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-3 w-full md:w-auto">
          <button
            onClick={handleRedeploy}
            disabled={redeploying || status === 'BUILDING'}
            className="flex-1 md:flex-initial inline-flex justify-center items-center py-2.5 px-4 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 rounded-xl text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
          >
            {redeploying ? (
              <Loader2 className="animate-spin h-4 w-4 mr-2" />
            ) : (
              <RefreshCw className="h-4 w-4 mr-2" />
            )}
            Redeploy
          </button>

          <button
            onClick={handleDeleteProject}
            disabled={deletingProject}
            className="flex-1 md:flex-initial inline-flex justify-center items-center py-2.5 px-4 bg-red-650/10 hover:bg-red-650/20 border border-red-500/20 text-red-400 rounded-xl text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
          >
            {deletingProject ? (
              <Loader2 className="animate-spin h-4 w-4 mr-2" />
            ) : (
              <Trash2 className="h-4 w-4 mr-2" />
            )}
            Delete
          </button>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-slate-900 text-sm">
        <button
          onClick={() => setActiveTab('deployments')}
          className={`flex items-center space-x-2 py-3 px-4 border-b-2 font-semibold transition-colors cursor-pointer ${
            activeTab === 'deployments'
              ? 'border-violet-500 text-violet-400'
              : 'border-transparent text-slate-455 hover:text-white'
          }`}
        >
          <Terminal className="h-4 w-4" />
          <span>Deployments & Logs</span>
        </button>

        <button
          onClick={() => setActiveTab('env')}
          className={`flex items-center space-x-2 py-3 px-4 border-b-2 font-semibold transition-colors cursor-pointer ${
            activeTab === 'env'
              ? 'border-violet-500 text-violet-400'
              : 'border-transparent text-slate-455 hover:text-white'
          }`}
        >
          <Settings className="h-4 w-4" />
          <span>Environment Variables</span>
        </button>

        <button
          onClick={() => setActiveTab('domains')}
          className={`flex items-center space-x-2 py-3 px-4 border-b-2 font-semibold transition-colors cursor-pointer ${
            activeTab === 'domains'
              ? 'border-violet-500 text-violet-400'
              : 'border-transparent text-slate-455 hover:text-white'
          }`}
        >
          <Globe className="h-4 w-4" />
          <span>Domains</span>
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`flex items-center space-x-2 py-3 px-4 border-b-2 font-semibold transition-colors cursor-pointer ${
            activeTab === 'analytics'
              ? 'border-violet-500 text-violet-400'
              : 'border-transparent text-slate-455 hover:text-white'
          }`}
        >
          <BarChart3 className="h-4 w-4" />
          <span>Analytics</span>
        </button>
      </div>

      {/* Tab Contents */}
      <div className="space-y-6">
        {/* TAB 1: Deployments & Logs */}
        {activeTab === 'deployments' && (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Deployments List Panel */}
            <div className="lg:col-span-1 space-y-4">
              <h3 className="text-lg font-bold text-white">Deployments</h3>
              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                {project.deployments?.map((dep: any, idx: number) => (
                  <div
                    key={dep.id}
                    className={`p-4 rounded-xl border transition-all ${
                      idx === 0
                        ? 'bg-slate-900/40 border-violet-500/20'
                        : 'bg-slate-900/10 border-slate-900'
                    }`}
                  >
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-mono text-slate-500">
                        {dep.id.substring(0, 8)}...
                      </span>
                      {dep.status === 'READY' && (
                        <span className="text-[10px] font-bold bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20">
                          Ready
                        </span>
                      )}
                      {dep.status === 'BUILDING' && (
                        <span className="text-[10px] font-bold bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded border border-amber-500/20 animate-pulse">
                          Building
                        </span>
                      )}
                      {dep.status === 'QUEUED' && (
                        <span className="text-[10px] font-bold bg-slate-800 text-slate-400 px-2 py-0.5 rounded border border-slate-700">
                          Queued
                        </span>
                      )}
                      {dep.status === 'FAILED' && (
                        <span className="text-[10px] font-bold bg-red-500/10 text-red-400 px-2 py-0.5 rounded border border-red-500/20">
                          Failed
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-white truncate">{dep.commitMsg || 'Deployment'}</p>
                    <p className="text-[10px] text-slate-550 mt-1">
                      {new Date(dep.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Build Logs Terminal */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold text-white">Console Logs</h3>
                {status === 'BUILDING' && (
                  <span className="text-xs text-amber-400 flex items-center">
                    <Loader2 className="animate-spin h-3.5 w-3.5 mr-1.5" /> Streaming live build logs
                  </span>
                )}
              </div>

              <div className="border border-slate-900 bg-slate-950 rounded-2xl p-5 shadow-2xl relative">
                <div className="flex items-center space-x-1.5 border-b border-slate-900 pb-3 mb-4">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/70" />
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500/70" />
                  <span className="text-slate-500 font-mono text-[11px] ml-4">build-console.sh</span>
                </div>

                <div className="font-mono text-xs text-slate-300 leading-relaxed overflow-y-auto max-h-[400px] whitespace-pre-wrap pr-2">
                  {latestDeployment?.buildLogs || 'Waiting for log stream initialization...'}
                  <div ref={consoleEndRef} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Environment Variables */}
        {activeTab === 'env' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold text-white">Environment Variables</h3>
                <p className="text-slate-450 text-sm mt-0.5">
                  Configure variables that will be injected into your application containers during build runtime.
                </p>
              </div>
            </div>

            {/* Warning Alert */}
            <div className="p-4 bg-amber-500/5 border border-amber-500/10 text-amber-450 rounded-xl text-xs flex items-start">
              <AlertTriangle className="h-4.5 w-4.5 mr-3 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Redeploy required:</span> Changing environment variables requires triggering a manual redeploy for the new values to take effect in your live container instance.
              </div>
            </div>

            {/* Env List */}
            <div className="bg-slate-900/20 border border-slate-900 rounded-2xl overflow-hidden shadow-xl">
              <div className="p-6 border-b border-slate-900">
                <h4 className="font-bold text-white text-sm">Active Variables</h4>
              </div>

              {project.variables?.length === 0 ? (
                <p className="text-slate-500 text-center py-10 text-sm">No environment variables defined yet.</p>
              ) : (
                <div className="divide-y divide-slate-900/60">
                  {project.variables?.map((v: any) => (
                    <div key={v.id} className="p-4 flex items-center justify-between gap-4">
                      {editingKey === v.key ? (
                        <div className="flex-1 flex items-center gap-3">
                          <span className="font-mono text-xs font-bold text-slate-400 w-32 truncate">{v.key}</span>
                          <input
                            type="text"
                            value={editingValue}
                            onChange={(e) => setEditingValue(e.target.value)}
                            className="flex-1 px-3 py-1.5 bg-slate-950/60 border border-slate-850 rounded-lg text-white text-xs font-mono"
                          />
                          <button
                            onClick={handleSaveEditEnv}
                            className="text-xs font-semibold text-violet-400 hover:text-violet-300 transition-colors"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingKey(null)}
                            className="text-xs font-semibold text-slate-500 hover:text-slate-350 transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center space-x-6 overflow-hidden">
                            <span className="font-mono text-xs font-bold text-white w-32 truncate">{v.key}</span>
                            <span className="font-mono text-xs text-slate-500 truncate max-w-xs md:max-w-md">
                              ••••••••••••••••
                            </span>
                          </div>
                          <div className="flex items-center space-x-3 shrink-0">
                            <button
                              onClick={() => handleStartEditEnv(v.key, v.value)}
                              className="text-xs font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteEnv(v.key)}
                              className="p-1 text-slate-500 hover:text-red-400 transition-colors cursor-pointer"
                              title="Delete variable"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Add Env Form */}
            <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6">
              <h4 className="font-bold text-white text-sm mb-4">Add Variable</h4>
              <form onSubmit={handleAddEnv} className="grid sm:grid-cols-3 gap-4 items-end">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    Key
                  </label>
                  <input
                    type="text"
                    placeholder="API_SECRET_KEY"
                    value={newKey}
                    onChange={(e) => setNewKey(e.target.value)}
                    required
                    className="block w-full px-3.5 py-2.5 bg-slate-950/60 border border-slate-850 rounded-xl text-white placeholder-slate-650 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-all text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    Value
                  </label>
                  <input
                    type="text"
                    placeholder="super-secret-value-token"
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                    required
                    className="block w-full px-3.5 py-2.5 bg-slate-950/60 border border-slate-850 rounded-xl text-white placeholder-slate-650 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-all text-xs font-mono"
                  />
                </div>
                <button
                  type="submit"
                  disabled={addingEnv}
                  className="inline-flex justify-center items-center py-2.5 px-4 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-violet-500/10 transition-all disabled:opacity-50 cursor-pointer"
                >
                  {addingEnv ? <Loader2 className="animate-spin h-4 w-4" /> : <Plus className="h-4 w-4 mr-1.5" />}
                  Add Key-Value
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 3: Domains */}
        {activeTab === 'domains' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-white">Custom Domains</h3>
              <p className="text-slate-455 text-sm mt-0.5">
                Route traffic from your own branding domain name directly to this application.
              </p>
            </div>

            {/* Domains List */}
            <div className="space-y-4">
              {project.domains?.map((d: any) => (
                <div
                  key={d.id}
                  className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl"
                >
                  <div className="space-y-2">
                    <div className="flex items-center space-x-3">
                      <span className="font-bold text-white text-base">{d.name}</span>
                      {d.verified ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          Active & SSL Secured
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          Pending Configuration
                        </span>
                      )}
                    </div>
                    {d.verified && (
                      <p className="text-xs text-slate-500 flex items-center">
                        SSL Issued via Let's Encrypt. Auto-renewing active.
                      </p>
                    )}
                  </div>

                  <div className="flex items-center space-x-3 shrink-0">
                    {!d.verified && (
                      <button
                        onClick={() => handleVerifyDomain(d.id)}
                        disabled={verifyingDomainId === d.id}
                        className="inline-flex items-center py-2 px-4 bg-violet-655/10 hover:bg-violet-655/20 border border-violet-500/20 text-violet-400 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                      >
                        {verifyingDomainId === d.id ? (
                          <Loader2 className="animate-spin h-3.5 w-3.5 mr-2" />
                        ) : (
                          <CheckCircle className="h-3.5 w-3.5 mr-2" />
                        )}
                        Verify DNS Records
                      </button>
                    )}
                    {d.name.includes('.deploylite.app') ? (
                      <span className="text-xs text-slate-500 font-semibold px-2">System default</span>
                    ) : (
                      <button
                        onClick={() => handleDeleteDomain(d.id)}
                        className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/5 rounded-lg transition-colors cursor-pointer"
                        title="Delete custom domain"
                      >
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Domain DNS Guide Card */}
            {project.domains?.some((d: any) => !d.verified) && (
              <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 space-y-4">
                <div>
                  <h4 className="font-bold text-white text-sm">DNS Configuration</h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    To point your domain name here, update your DNS registry settings with the following values:
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  {/* CNAME card */}
                  <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl space-y-3 font-mono text-xs text-slate-350">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">CNAME Record</p>
                    <div className="flex justify-between items-center py-1.5 border-b border-slate-900">
                      <span>Host:</span>
                      <span className="text-white select-all">app</span>
                    </div>
                    <div className="flex justify-between items-center py-1.5">
                      <span>Target:</span>
                      <span className="text-white select-all">cname.deploylite.app</span>
                    </div>
                  </div>

                  {/* A record card */}
                  <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl space-y-3 font-mono text-xs text-slate-350">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">A Record</p>
                    <div className="flex justify-between items-center py-1.5 border-b border-slate-900">
                      <span>Host:</span>
                      <span className="text-white select-all">@</span>
                    </div>
                    <div className="flex justify-between items-center py-1.5">
                      <span>Value (IP):</span>
                      <span className="text-white select-all">138.197.228.12</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Add Domain Form */}
            <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6">
              <h4 className="font-bold text-white text-sm mb-4">Add Custom Domain</h4>
              <form onSubmit={handleAddDomain} className="flex flex-col sm:flex-row gap-4 items-end">
                <div className="flex-1">
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    Domain Name
                  </label>
                  <input
                    type="text"
                    placeholder="app.mydomain.com"
                    value={newDomain}
                    onChange={(e) => setNewDomain(e.target.value)}
                    required
                    className="block w-full px-4 py-2.5 bg-slate-950/60 border border-slate-850 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-all text-xs font-mono"
                  />
                </div>
                <button
                  type="submit"
                  disabled={addingDomain}
                  className="w-full sm:w-auto inline-flex justify-center items-center py-2.5 px-5 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-violet-500/10 transition-all disabled:opacity-50 cursor-pointer h-10"
                >
                  {addingDomain ? <Loader2 className="animate-spin h-4 w-4" /> : <Plus className="h-4 w-4 mr-1.5" />}
                  Add Domain
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 4: Analytics */}
        {activeTab === 'analytics' && (
          <div className="space-y-8">
            <div>
              <h3 className="text-lg font-bold text-white">Application Analytics</h3>
              <p className="text-slate-455 text-sm mt-0.5">
                Real-time tracking of requests and server resources over the last 30 days.
              </p>
            </div>

            {/* Sleek Mock Charts Grid */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Requests Chart */}
              <div className="bg-slate-900/30 border border-slate-900 rounded-2xl p-6 shadow-xl">
                <h4 className="font-bold text-white text-sm mb-4">Total Requests</h4>
                <div className="flex items-baseline mb-6">
                  <span className="text-3xl font-extrabold text-white">41.8k</span>
                  <span className="text-emerald-400 text-xs font-semibold ml-2">+12.4% vs last week</span>
                </div>

                {/* Grid chart bars */}
                <div className="h-32 flex items-end justify-between gap-1.5 pt-4">
                  {[20, 35, 45, 30, 25, 40, 55, 65, 75, 50, 40, 60, 80, 95, 70].map((h, i) => (
                    <div
                      key={i}
                      className="bg-violet-500/20 hover:bg-violet-500 transition-colors w-full rounded-t-sm"
                      style={{ height: `${h}%` }}
                      title={`Day ${i+1}: ${h*5} requests`}
                    />
                  ))}
                </div>
                <div className="flex justify-between text-[10px] text-slate-500 mt-2 font-mono uppercase tracking-wider">
                  <span>30 days ago</span>
                  <span>Today</span>
                </div>
              </div>

              {/* Bandwidth Chart */}
              <div className="bg-slate-900/30 border border-slate-900 rounded-2xl p-6 shadow-xl">
                <h4 className="font-bold text-white text-sm mb-4">Bandwidth Consumed</h4>
                <div className="flex items-baseline mb-6">
                  <span className="text-3xl font-extrabold text-white">12.4 GB</span>
                  <span className="text-emerald-400 text-xs font-semibold ml-2">+4.1% vs last week</span>
                </div>

                <div className="h-32 flex items-end justify-between gap-1.5 pt-4">
                  {[40, 45, 30, 20, 25, 35, 50, 60, 55, 65, 70, 80, 75, 85, 90].map((h, i) => (
                    <div
                      key={i}
                      className="bg-cyan-500/20 hover:bg-cyan-500 transition-colors w-full rounded-t-sm"
                      style={{ height: `${h}%` }}
                      title={`Day ${i+1}: ${(h * 0.1).toFixed(1)} GB`}
                    />
                  ))}
                </div>
                <div className="flex justify-between text-[10px] text-slate-500 mt-2 font-mono uppercase tracking-wider">
                  <span>30 days ago</span>
                  <span>Today</span>
                </div>
              </div>
            </div>

            {/* Quick Specs Cards */}
            <div className="grid sm:grid-cols-3 gap-6">
              <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-5 shadow-xl">
                <p className="text-xs font-semibold text-slate-550 uppercase tracking-wider">Build Count</p>
                <p className="text-2xl font-extrabold text-white mt-1.5">{project.deployments?.length || 1}</p>
              </div>
              <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-5 shadow-xl">
                <p className="text-xs font-semibold text-slate-550 uppercase tracking-wider">Success Rate</p>
                <p className="text-2xl font-extrabold text-emerald-400 mt-1.5">100.0%</p>
              </div>
              <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-5 shadow-xl">
                <p className="text-xs font-semibold text-slate-550 uppercase tracking-wider">Avg Build Duration</p>
                <p className="text-2xl font-extrabold text-white mt-1.5">38s</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
