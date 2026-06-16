'use client';

import React, { useState } from 'react';
import { useUser } from '../../../context/UserContext';
import { fetchApi } from '../../../lib/api';
import { Check, CreditCard, Shield, ExternalLink, Loader2, Sparkles } from 'lucide-react';

export default function BillingPage() {
  const { user, refreshUser } = useUser();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  const activeTeam = user?.memberships?.[0]?.team;
  const currentPlan = activeTeam?.billing?.plan || 'STARTER';
  const billingStatus = activeTeam?.billing?.status || 'active';

  const handleUpgrade = async (planName: string) => {
    if (planName === currentPlan) return;
    setLoadingPlan(planName);

    // Mock API call to change billing status/plan in db for MVP
    setTimeout(async () => {
      try {
        // We'll update billing record in backend or mock locally. Let's assume we can trigger a mock endpoint later,
        // but for now, we'll let the user know they upgraded and mock the success.
        alert(`Successfully upgraded to the ${planName} plan! (Stripe Checkout Mock)`);
        await refreshUser();
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingPlan(null);
      }
    }, 1500);
  };

  const plans = [
    {
      name: 'STARTER',
      label: 'Starter',
      price: '$20',
      description: 'Ideal for freelance developers and hobbyists.',
      features: [
        '5 active projects',
        '1 team member limit',
        'Auto Let\'s Encrypt SSL',
        'GitHub deployment triggers',
        'Custom domain support',
        '100 GB bandwidth quota',
      ],
    },
    {
      name: 'AGENCY',
      label: 'Agency',
      price: '$49',
      description: 'Perfect for small dev studios and collaborative projects.',
      features: [
        '25 active projects',
        '5 team member limit',
        'Priority container builds',
        'Team collaboration roles',
        'Auto Let\'s Encrypt SSL',
        'GitHub deployment triggers',
        'Custom domain support',
        '500 GB bandwidth quota',
      ],
    },
    {
      name: 'PRO',
      label: 'Pro',
      price: '$99',
      description: 'For corporate scale and advanced hosting needs.',
      features: [
        'Unlimited active projects',
        'Unlimited custom domains',
        'Advanced visual analytics',
        'Unlimited team members',
        'Dedicated build queue priority',
        '1 TB bandwidth quota',
      ],
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Billing & Plans</h1>
        <p className="text-slate-400 text-sm mt-1">Manage subscriptions, project limits, and Stripe invoices.</p>
      </div>

      {/* Subscription Status Card */}
      <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-violet-600/10 text-violet-450 rounded-xl shrink-0">
            <CreditCard className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-extrabold text-white text-lg">
                {currentPlan.charAt(0) + currentPlan.slice(1).toLowerCase()} Plan
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                {billingStatus.toUpperCase()}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1 font-semibold">
              Next invoice scheduled for {new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}
            </p>
          </div>
        </div>

        <button
          onClick={() => alert('Stripe Billing Portal: Mocked integration')}
          className="w-full sm:w-auto inline-flex justify-center items-center py-2 px-4 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
        >
          Manage Billing Details <ExternalLink className="h-3.5 w-3.5 ml-2" />
        </button>
      </div>

      {/* Plans List Grid */}
      <div className="grid md:grid-cols-3 gap-6">
        {plans.map((p) => {
          const isActive = p.name === currentPlan;
          return (
            <div
              key={p.name}
              className={`bg-slate-900/20 border rounded-2xl p-6 flex flex-col justify-between relative ${
                isActive
                  ? 'border-violet-500/70 shadow-2xl ring-1 ring-violet-500/30'
                  : 'border-slate-900'
              }`}
            >
              {isActive && (
                <span className="absolute top-4 right-4 bg-violet-600/10 border border-violet-500/20 text-violet-400 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center">
                  <Sparkles className="h-3 w-3 mr-1" /> Active Plan
                </span>
              )}
              <div>
                <h3 className="text-xl font-bold text-white mb-1">{p.label}</h3>
                <p className="text-slate-450 text-xs mb-4">{p.description}</p>
                <div className="flex items-baseline mb-6">
                  <span className="text-4xl font-extrabold text-white">{p.price}</span>
                  <span className="text-slate-500 text-xs ml-1.5">/month</span>
                </div>

                <hr className="border-slate-850/60 mb-5" />

                <ul className="space-y-3.5 mb-6 text-xs text-slate-300">
                  {p.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center space-x-2.5">
                      <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => handleUpgrade(p.name)}
                disabled={isActive || loadingPlan !== null}
                className={`w-full py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-slate-950 text-slate-500 border border-slate-900 cursor-not-allowed'
                    : 'bg-violet-600 hover:bg-violet-500 text-white shadow-md shadow-violet-500/10 hover:shadow-violet-500/20'
                }`}
              >
                {loadingPlan === p.name ? (
                  <Loader2 className="animate-spin h-4 w-4 mx-auto" />
                ) : isActive ? (
                  'Current Subscription'
                ) : (
                  'Change Plan'
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Mock Invoices Table */}
      <div className="bg-slate-900/30 border border-slate-900 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-6 border-b border-slate-900">
          <h4 className="font-bold text-white text-sm">Invoice History</h4>
        </div>
        <div className="divide-y divide-slate-900/50 text-xs font-mono text-slate-350">
          <div className="p-4 flex items-center justify-between hover:bg-slate-900/10 transition-colors">
            <div className="flex items-center space-x-6">
              <span className="text-slate-550">#INV-9210-482</span>
              <span>June 1, 2026</span>
            </div>
            <div className="flex items-center space-x-6">
              <span className="font-bold text-white">$20.00</span>
              <span className="text-emerald-400 font-semibold bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10 uppercase tracking-wider">
                Paid
              </span>
            </div>
          </div>
          <div className="p-4 flex items-center justify-between hover:bg-slate-900/10 transition-colors">
            <div className="flex items-center space-x-6">
              <span className="text-slate-550">#INV-9210-481</span>
              <span>May 1, 2026</span>
            </div>
            <div className="flex items-center space-x-6">
              <span className="font-bold text-white">$20.00</span>
              <span className="text-emerald-400 font-semibold bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10 uppercase tracking-wider">
                Paid
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
