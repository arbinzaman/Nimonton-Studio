'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Sparkles, Lock, UserPlus, Loader2, ArrowLeft } from 'lucide-react';
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon';
import { useAuth } from '@/features/auth/AuthContext';
import { IS_DEMO_MODE } from '@/lib/demoSeed';
import { apiRequest, ApiError } from '@/lib/apiClient';
import { useToast } from '@/components/feedback/ToastProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { CARD_PRICE_BDT, buildCustomBuildWhatsAppUrl } from '@/lib/whatsapp';
import type { Invitation } from '@/types';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
});

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name'),
  email: z.string().trim().email('Enter a valid email address'),
  phone: z.string().trim().max(30).optional(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type LoginValues = z.infer<typeof loginSchema>;
type RegisterValues = z.infer<typeof registerSchema>;

function LoginInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, register, isAuthenticated, loading } = useAuth();
  const toast = useToast();

  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const [mode, setMode] = React.useState<'login' | 'register'>(initialMode);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const nextUrl = searchParams.get('next') || '/dashboard';
  const pendingTemplateId = searchParams.get('template');

  const loginForm = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const registerForm = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', phone: '', password: '' },
  });

  const redirectAfterAuth = React.useCallback(async () => {
    if (pendingTemplateId && !pendingTemplateId.startsWith('fallback-')) {
      try {
        const draft = await apiRequest<Invitation>('/invitations', {
          method: 'POST',
          body: { templateId: pendingTemplateId },
        });
        router.replace(`/dashboard/invitations/${draft.id}/edit`);
        return;
      } catch {
        // fall through to dashboard
      }
    }
    router.replace(nextUrl.startsWith('/') ? nextUrl : '/dashboard');
  }, [pendingTemplateId, nextUrl, router]);

  React.useEffect(() => {
    if (!loading && isAuthenticated) {
      void redirectAfterAuth();
    }
  }, [loading, isAuthenticated, redirectAfterAuth]);

  const onLogin = async (values: LoginValues) => {
    setServerError(null);
    try {
      await login(values.email, values.password);
      toast.success('Welcome back!', 'Opening your Nimonton Studio dashboard.');
      await redirectAfterAuth();
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : 'Could not sign in right now.');
    }
  };

  const onRegister = async (values: RegisterValues) => {
    setServerError(null);
    try {
      await register({
        name: values.name,
        email: values.email,
        phone: values.phone || undefined,
        password: values.password,
      });
      toast.success('Account created!', 'Design freely — pay ৳600 on WhatsApp only when publishing.');
      await redirectAfterAuth();
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : 'Could not create account right now.');
    }
  };

  return (
    <div className="min-h-screen bg-ivory-paper flex flex-col justify-center items-center px-5 py-12">
      <Link
        href="/"
        className="mb-7 inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-stone-muted hover:text-gold-deep transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Nimonton Studio
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="w-full max-w-md"
      >
        <Card className="p-7 sm:p-9 shadow-editorial border-sand">
          <div className="text-center mb-6">
            <div className="mx-auto mb-3.5 flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 bg-gold-soft text-gold-deep">
              <Sparkles className="h-5 w-5" />
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-medium text-charcoal">
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </h1>
            <p className="font-bn text-xs text-gold-deep mt-1">
              {mode === 'login'
                ? 'নিমন্ত্রণ স্টুডিও · লগইন করুন'
                : 'ফ্রি অ্যাকাউন্ট খুলুন ও নিমন্ত্রণপত্র তৈরি করুন'}
            </p>
          </div>

          {/* Instant Portfolio Demo Access Banner */}
          {IS_DEMO_MODE && (
            <div className="mb-5 rounded-2xl border border-[#DFBA73] bg-gradient-to-br from-[#FFF8EA] to-[#F4E3BC] p-4 text-center space-y-2.5 shadow-sm">
              <p className="font-bn text-xs font-bold text-[#5A2D14]">
                ✨ পোর্টফোলিও ডেমো মোড চালু আছে — পাসওয়ার্ড লাগবে না!
              </p>
              <Button
                type="button"
                variant="gold"
                className="w-full"
                onClick={async () => {
                  await login('demo@nimonton.studio', 'demo');
                  toast.success('Welcome to Portfolio Demo!', 'Explore the full studio freely.');
                  router.replace('/dashboard');
                }}
              >
                <Sparkles className="h-4 w-4" />
                Enter Demo Studio (1-Click)
              </Button>
            </div>
          )}

          {/* Tabs */}
          <div className="grid grid-cols-2 rounded-full bg-beige p-1 mb-6 border border-sand">
            <button
              type="button"
              onClick={() => { setMode('login'); setServerError(null); }}
              className={`rounded-full py-2 font-bn text-xs font-semibold transition-all ${
                mode === 'login' ? 'bg-charcoal text-cream shadow-sm' : 'text-stone-muted hover:text-charcoal'
              }`}
            >
              লগইন (Sign In)
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); setServerError(null); }}
              className={`rounded-full py-2 font-bn text-xs font-semibold transition-all ${
                mode === 'register' ? 'bg-charcoal text-cream shadow-sm' : 'text-stone-muted hover:text-charcoal'
              }`}
            >
              নতুন অ্যাকাউন্ট
            </button>
          </div>

          {serverError && (
            <div className="mb-5 rounded-xl border border-crimson/25 bg-crimson-soft px-4 py-3 text-xs text-crimson">
              {serverError}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="login-email">Email Address</Label>
                <Input id="login-email" type="email" autoComplete="email" placeholder="you@example.com" {...loginForm.register('email')} />
                {loginForm.formState.errors.email && (
                  <p className="text-xs text-crimson">{loginForm.formState.errors.email.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="login-password">Password</Label>
                <Input id="login-password" type="password" autoComplete="current-password" placeholder="••••••••" {...loginForm.register('password')} />
                {loginForm.formState.errors.password && (
                  <p className="text-xs text-crimson">{loginForm.formState.errors.password.message}</p>
                )}
              </div>

              <Button type="submit" variant="gold" size="lg" className="w-full" disabled={loginForm.formState.isSubmitting}>
                {loginForm.formState.isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
                Sign In to Studio
              </Button>
            </form>
          ) : (
            <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-3.5">
              <div className="space-y-1.5">
                <Label htmlFor="reg-name">Full Name (আপনার নাম)</Label>
                <Input id="reg-name" placeholder="e.g. Arbin Zaman" {...registerForm.register('name')} />
                {registerForm.formState.errors.name && (
                  <p className="text-xs text-crimson">{registerForm.formState.errors.name.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="reg-email">Email Address</Label>
                <Input id="reg-email" type="email" autoComplete="email" placeholder="you@example.com" {...registerForm.register('email')} />
                {registerForm.formState.errors.email && (
                  <p className="text-xs text-crimson">{registerForm.formState.errors.email.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="reg-phone">WhatsApp / Phone (ঐচ্ছিক)</Label>
                <Input id="reg-phone" type="tel" placeholder="017XXXXXXXX" {...registerForm.register('phone')} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="reg-password">Password (কমপক্ষে ৮ অক্ষর)</Label>
                <Input id="reg-password" type="password" autoComplete="new-password" placeholder="••••••••" {...registerForm.register('password')} />
                {registerForm.formState.errors.password && (
                  <p className="text-xs text-crimson">{registerForm.formState.errors.password.message}</p>
                )}
              </div>

              <Button type="submit" variant="gold" size="lg" className="w-full" disabled={registerForm.formState.isSubmitting}>
                {registerForm.formState.isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
                Create Free Account
              </Button>
            </form>
          )}

          {/* Pricing & WhatsApp Payment Info */}
          <div className="mt-6 rounded-xl border border-gold/30 bg-gold-soft/50 p-3.5 text-center space-y-1.5">
            <p className="font-bn text-xs font-semibold text-charcoal">
              প্রতি ডিজিটাল নিমন্ত্রণপত্র মাত্র <span className="text-[#7E292E]">৳{CARD_PRICE_BDT} টাকা</span>
            </p>
            <p className="font-bn text-[11px] text-stone-muted">
              ফ্রি তৈরি ও প্রিভিউ করুন — পাবলিশ করার সময় সকল পেমেন্ট WhatsApp-এ।
            </p>
            <a
              href={buildCustomBuildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp Support"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366]/15 px-3 py-1 font-bn text-[11px] font-semibold text-[#167A3E] hover:bg-[#25D366]/25 transition-colors mt-1"
            >
              <WhatsAppIcon className="h-3.5 w-3.5" /> WhatsApp সাপোর্ট
            </a>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-ivory flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-gold" />
        </div>
      }
    >
      <LoginInner />
    </React.Suspense>
  );
}
