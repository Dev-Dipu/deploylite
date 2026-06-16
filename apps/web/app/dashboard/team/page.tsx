'use client';

import React, { useState } from 'react';
import { useUser } from '../../../context/UserContext';
import { Users, UserPlus, Shield, Loader2, Check } from 'lucide-react';

export default function TeamPage() {
  const { user } = useUser();
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('DEVELOPER');
  const [inviting, setInviting] = useState(false);

  // Mock list of team members for MVP demo
  const [members, setMembers] = useState([
    { id: 1, name: 'Alice (Owner)', email: 'alice@deploylite.app', role: 'OWNER' },
    { id: 2, name: 'Bob Smith', email: 'bob@example.com', role: 'DEVELOPER' },
    { id: 3, name: 'Charlie Dave', email: 'charlie@example.com', role: 'VIEWER' },
  ]);

  const activeTeam = user?.memberships?.[0]?.team;

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setInviting(true);

    setTimeout(() => {
      const newMember = {
        id: Date.now(),
        name: inviteEmail.split('@')[0],
        email: inviteEmail.trim(),
        role: inviteRole,
      };
      setMembers([...members, newMember]);
      setInviteEmail('');
      setInviteRole('DEVELOPER');
      setInviting(false);
      alert(`Invitation sent to ${newMember.email} as ${newMember.role}!`);
    }, 1200);
  };

  const handleRemoveMember = (id: number) => {
    if (!confirm('Are you sure you want to remove this member?')) return;
    setMembers(members.filter((m) => m.id !== id));
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Team Settings</h1>
        <p className="text-slate-400 text-sm mt-1">Manage team members, roles, and developer collaboration settings.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Members List Panel */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-900/30 border border-slate-900 rounded-2xl overflow-hidden shadow-xl">
            <div className="p-6 border-b border-slate-900 flex justify-between items-center">
              <h3 className="font-bold text-white text-sm">Active Members</h3>
              <span className="text-[10px] font-bold text-slate-500 uppercase font-mono">
                {members.length} member{members.length > 1 ? 's' : ''}
              </span>
            </div>

            <div className="divide-y divide-slate-900/60">
              {members.map((m) => (
                <div key={m.id} className="p-5 flex items-center justify-between gap-4">
                  <div className="flex items-center space-x-3.5 overflow-hidden">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-violet-650/20 to-indigo-650/20 border border-violet-500/10 text-violet-400 flex items-center justify-center shrink-0">
                      <span className="font-bold text-sm uppercase">
                        {m.name.charAt(0)}
                      </span>
                    </div>
                    <div className="overflow-hidden">
                      <p className="text-sm font-bold text-white truncate">{m.name}</p>
                      <p className="text-xs text-slate-500 truncate">{m.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4 shrink-0">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold ${
                      m.role === 'OWNER'
                        ? 'bg-violet-500/10 text-violet-400 border border-violet-500/20'
                        : m.role === 'DEVELOPER'
                        ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                        : 'bg-slate-800 text-slate-400 border border-slate-700'
                    }`}>
                      {m.role}
                    </span>
                    {m.role !== 'OWNER' && (
                      <button
                        onClick={() => handleRemoveMember(m.id)}
                        className="text-xs text-slate-500 hover:text-red-400 font-semibold transition-colors cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Invite Member Form Panel */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 space-y-5 shadow-xl">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-violet-600/10 text-violet-450 rounded-lg">
                <UserPlus className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-white text-sm">Invite Developer</h3>
            </div>

            <hr className="border-slate-850/60" />

            <form onSubmit={handleInvite} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-405 uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="developer@email.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  required
                  className="block w-full px-3.5 py-2.5 bg-slate-950/60 border border-slate-850 rounded-xl text-white placeholder-slate-650 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-all text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-405 uppercase tracking-wider mb-1.5">
                  Collaboration Role
                </label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="block w-full px-3.5 py-2.5 bg-slate-950/60 border border-slate-850 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-all text-xs cursor-pointer appearance-none"
                >
                  <option value="DEVELOPER">Developer (Deploy projects)</option>
                  <option value="VIEWER">Viewer (Read only)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={inviting || !inviteEmail}
                className="w-full inline-flex justify-center items-center py-2.5 px-4 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-violet-500/10 transition-all disabled:opacity-50 cursor-pointer h-10"
              >
                {inviting ? (
                  <Loader2 className="animate-spin h-4 w-4" />
                ) : (
                  <>
                    Send Invite <Check className="h-3.5 w-3.5 ml-1.5" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
