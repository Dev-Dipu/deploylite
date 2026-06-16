'use client';

import React from 'react';
import Link from 'next/link';
import { useUser } from '../context/UserContext';
import { Terminal, Zap, Shield, Server, ArrowRight, Check, Sparkles } from 'lucide-react';

export default function LandingPage() {
  const { user } = useUser();

  const features = [
    {
      icon: <Zap className="h-6 w-6 text-violet-400" />,
      title: 'Deploy in Under 2 Minutes',
      description: 'Connect your GitHub repo, select your project, and deploy. No complex DevOps configurations required.',
    },
    {
      icon: <Shield className="h-6 w-6 text-indigo-400" />,
      title: 'Automatic SSL Certs',
      description: 'We generate and renew free SSL certificates automatically using Let\'s Encrypt for all your custom domains.',
    },
    {
      icon: <Server className="h-6 w-6 text-cyan-400" />,
      title: 'Auto Redeploy on Git Push',
      description: 'Every git push triggers a webhook that automatically builds and deploys your updated code instantly.',
    },
  ];

  const pricingPlans = [
    {
      name: 'Starter',
      price: '$20',
      description: 'Perfect for freelancers and indie hackers starting out.',
      features: [
        '5 projects',
        '1 team member',
        'Auto SSL certificates',
        'GitHub deployments',
        'Custom domains',
        '100 GB bandwidth',
      ],
      cta: 'Start with Starter',
      popular: false,
    },
    {
      name: 'Agency',
      price: '$49',
      description: 'Ideal for small agency work and team projects.',
      features: [
        '25 projects',
        '5 team members',
        'Priority builds',
        'Team collaboration',
        'Auto SSL certificates',
        'GitHub deployments',
        'Custom domains',
        '500 GB bandwidth',
      ],
      cta: 'Start with Agency',
      popular: true,
    },
    {
      name: 'Pro',
      price: '$99',
      description: 'For growing businesses requiring ultimate capacity.',
      features: [
        'Unlimited projects',
        'Unlimited domains',
        'Advanced analytics',
        'Unlimited team members',
        'Dedicated container priority',
        '1 TB bandwidth',
      ],
      cta: 'Start with Pro',
      popular: false,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-[-200px] left-[-200px] w-[600px] h-[600px] rounded-full bg-violet-600/10 blur-[150px] pointer-events-none" />
      <div className="absolute top-[40%] right-[-100px] w-[500px] h-[500px] rounded-full bg-indigo-600/10 blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-150px] left-[10%] w-[600px] h-[600px] rounded-full bg-cyan-600/5 blur-[150px] pointer-events-none" />

      {/* Header */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
              <span className="text-white font-extrabold text-lg">D</span>
            </div>
            <span className="text-white font-bold text-xl tracking-tight">Deploy<span className="text-violet-500">Lite</span></span>
          </div>

          <nav className="hidden md:flex space-x-8 text-sm text-slate-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#workflow" className="hover:text-white transition-colors">How It Works</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
          </nav>

          <div className="flex items-center space-x-4">
            {user ? (
              <Link
                href="/dashboard"
                className="text-sm font-semibold py-2 px-4 rounded-lg bg-violet-600 hover:bg-violet-500 text-white transition-all shadow-md shadow-violet-500/10"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link href="/login" className="text-sm font-semibold text-slate-300 hover:text-white transition-colors">
                  Login
                </Link>
                <Link
                  href="/register"
                  className="text-sm font-semibold py-2 px-4 rounded-lg bg-violet-600 hover:bg-violet-500 text-white transition-all shadow-md shadow-violet-500/10"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-24 md:pt-32 md:pb-36 max-w-7xl mx-auto px-6 text-center z-10">
        <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-semibold mb-6 animate-pulse">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Supercharge your hosting setup</span>
        </div>
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-none">
          Deploy applications <br />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-indigo-400 to-cyan-400">
            in under 2 minutes
          </span>
        </h1>
        <p className="mt-6 text-lg md:text-xl text-slate-400 max-w-2xl mx-auto">
          The Vercel-like deployment platform for freelancers, agencies, and indie hackers. Simple flat monthly fee. No complex DevOps configurations.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href={user ? '/dashboard' : '/register'}
            className="w-full sm:w-auto inline-flex justify-center items-center py-3.5 px-6 rounded-xl font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 transition-all shadow-lg shadow-violet-500/20 cursor-pointer text-base"
          >
            Deploy Your First Project <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
          <a
            href="#pricing"
            className="w-full sm:w-auto inline-flex justify-center items-center py-3.5 px-6 rounded-xl font-semibold bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer text-base"
          >
            View Pricing
          </a>
        </div>

        {/* Console Box Mock */}
        <div className="mt-16 border border-slate-800/80 bg-slate-900/40 backdrop-blur-xl rounded-2xl p-6 text-left max-w-3xl mx-auto shadow-2xl relative overflow-hidden">
          <div className="flex items-center space-x-1.5 border-b border-slate-800/80 pb-4 mb-4">
            <div className="w-3 h-3 rounded-full bg-red-500/80" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
            <div className="w-3 h-3 rounded-full bg-green-500/80" />
            <span className="text-slate-500 font-mono text-xs ml-4">deploylite.log</span>
          </div>
          <div className="font-mono text-sm space-y-2 text-slate-300">
            <p className="text-slate-500">// Deploying your Next.js application...</p>
            <p><span className="text-violet-500">➜</span> <span className="text-slate-400">Cloning repository:</span> github.com/user/my-next-app <span className="text-emerald-500">✔</span></p>
            <p><span className="text-violet-500">➜</span> <span className="text-slate-400">Installing packages (npm install):</span> <span className="text-emerald-500">✔</span></p>
            <p><span className="text-violet-500">➜</span> <span className="text-slate-400">Building application (next build):</span> <span className="text-emerald-500">✔</span></p>
            <p><span className="text-violet-500">➜</span> <span className="text-slate-400">Starting container:</span> <span className="text-emerald-500">✔</span></p>
            <p className="pt-2 text-emerald-400 font-semibold">🎉 Deployment successful! App live at: <a href="#" className="underline text-indigo-400">my-next-app.deploylite.app</a></p>
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section id="workflow" className="py-24 border-t border-slate-900/60 max-w-7xl mx-auto px-6 z-10 relative">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-extrabold text-white">How It Works</h2>
          <p className="mt-4 text-slate-400 text-lg">No DevOps experience needed. Build and run containers in seconds.</p>
        </div>

        <div className="grid md:grid-cols-5 items-center gap-6 max-w-5xl mx-auto">
          <div className="bg-slate-900/40 border border-slate-800/60 p-6 rounded-2xl text-center">
            <div className="w-12 h-12 rounded-xl bg-violet-600/20 text-violet-400 flex items-center justify-center mx-auto mb-4 font-bold text-lg">1</div>
            <h3 className="font-bold text-white mb-2">Sign Up</h3>
            <p className="text-xs text-slate-400">Create an account in 15 seconds.</p>
          </div>

          <div className="hidden md:flex justify-center text-slate-700">
            <ArrowRight className="h-6 w-6" />
          </div>

          <div className="bg-slate-900/40 border border-slate-800/60 p-6 rounded-2xl text-center">
            <div className="w-12 h-12 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center mx-auto mb-4 font-bold text-lg">2</div>
            <h3 className="font-bold text-white mb-2">Link GitHub</h3>
            <p className="text-xs text-slate-400">Secure integration in one click.</p>
          </div>

          <div className="hidden md:flex justify-center text-slate-700">
            <ArrowRight className="h-6 w-6" />
          </div>

          <div className="bg-slate-900/40 border border-slate-800/60 p-6 rounded-2xl text-center">
            <div className="w-12 h-12 rounded-xl bg-cyan-600/20 text-cyan-400 flex items-center justify-center mx-auto mb-4 font-bold text-lg">3</div>
            <h3 className="font-bold text-white mb-2">Deploy App</h3>
            <p className="text-xs text-slate-400">App is live with SSL automatically.</p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 border-t border-slate-900/60 max-w-7xl mx-auto px-6 z-10 relative">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-extrabold text-white">Focus on Your Code, Not the Server</h2>
          <p className="mt-4 text-slate-400 text-lg">Everything you need to host modern projects without the complexity of cloud providers.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((item, idx) => (
            <div key={idx} className="bg-slate-900/30 border border-slate-800/80 rounded-2xl p-8 hover:border-slate-700/80 transition-colors">
              <div className="mb-4">{item.icon}</div>
              <h3 className="text-xl font-bold text-white mb-3">{item.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 border-t border-slate-900/60 max-w-7xl mx-auto px-6 z-10 relative">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-extrabold text-white">Simple, Flat Monthly Fee</h2>
          <p className="mt-4 text-slate-400 text-lg">No surprise bills. Unlimited deployment pipelines. Choose a plan that fits you.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {pricingPlans.map((plan, index) => (
            <div
              key={index}
              className={`bg-slate-900/40 border rounded-2xl p-8 flex flex-col justify-between relative ${
                plan.popular
                  ? 'border-violet-500/80 shadow-2xl shadow-violet-500/5 ring-1 ring-violet-500/50'
                  : 'border-slate-850'
              }`}
            >
              {plan.popular && (
                <span className="absolute top-4 right-4 bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                  Most Popular
                </span>
              )}
              <div>
                <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                <p className="text-slate-400 text-sm mb-6">{plan.description}</p>
                <div className="flex items-baseline mb-6">
                  <span className="text-5xl font-extrabold text-white">{plan.price}</span>
                  <span className="text-slate-500 text-sm ml-2">/month</span>
                </div>

                <hr className="border-slate-800/80 mb-6" />

                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center space-x-3 text-sm text-slate-300">
                      <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href={user ? '/dashboard' : '/register'}
                className={`w-full py-3 rounded-xl text-center text-sm font-semibold transition-all cursor-pointer ${
                  plan.popular
                    ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-500 hover:to-indigo-500 shadow-lg shadow-violet-500/20'
                    : 'bg-slate-950 text-slate-350 hover:bg-slate-800 border border-slate-800 hover:text-white'
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-12 bg-slate-950">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center">
              <span className="text-white font-extrabold text-sm">D</span>
            </div>
            <span className="text-white font-bold text-lg">Deploy<span className="text-violet-500">Lite</span></span>
          </div>
          <p className="text-xs text-slate-500">© 2026 DeployLite Inc. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
