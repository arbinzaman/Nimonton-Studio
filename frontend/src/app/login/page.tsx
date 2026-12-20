'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Sparkles, Lock, Loader2, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthContext';
import { apiRequest, ApiError } from '@/lib/apiClient';
import { useToast } from '@/components/feedback/ToastProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import type { Invitation } from '@/types';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

function LoginInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, isAuthenticated, loading } = useAuth();
  const toast = useToast();
  const [serverError, setServerError] = React.useState<string | null>(null);

  const nextUrl = searchParams.get('next') || '/dashboard';
  const pendingTemplateId = searchParams.get('template');

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const redirectAfterAuth = React.useCallback(async () => {
    if (pendingTemplateId) {
      try {
        const draft = await apiRequest<Invitation>('/invitations', {
          method: 'POST',
          body: { templateId: pendingTemplateId },
        });
        router.replace(`/dashboard/invitations/${draft.id}/edit`);
        return;
      } catch {
        // fallback to dashboard
      }
    }
    router.replace(nextUrl.startsWith('/') ? nextUrl : '/dashboard');
  }, [pendingTemplateId, nextUrl, router]);

  React.useEffect(() => {
    if (!loading && isAuthenticated) {
      void redirectAfterAuth();
    }
  }, [loading, isAuthenticated, redirectAfterAuth]);

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      await login(values.email, values.password);
      toast.success('Welcome back', 'Entering your private invitation studio.');
      await redirectAfterAuth();
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
      } else {
        setServerError('Could not sign in right now. Please try again.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-ivory-paper flex flex-col justify-center items-center px-5 py-12">
      <Link
        href="/"
        className="mb-8 inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-stone-muted hover:text-gold-deep transition-colors"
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
        <Card className="p-8 sm:p-10 shadow-editorial border-sand">
          <div className="text-center mb-8">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 bg-gold-soft text-gold-deep">
              <Sparkles className="h-5 w-5" />
            </div>
            <h1 className="font-display text-4xl font-medium text-charcoal">Owner Sign In</h1>
            <p className="mt-2 text-sm text-stone-muted">
              Private access for the Nimonton Studio owner.
            </p>
            <p className="font-bn text-xs text-gold-deep mt-1">নিমন্ত্রণ স্টুডিও · ব্যক্তিগত প্রবেশ</p>
          </div>

          {serverError && (
            <div className="mb-6 rounded-xl border border-crimson/25 bg-crimson-soft px-4 py-3 text-xs text-crimson">
              {serverError}
            </div>
          )}

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">Owner Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                {...form.register('email')}
              />
              {form.formState.errors.email && (
                <p className="text-xs text-crimson">{form.formState.errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••••••"
                {...form.register('password')}
              />
              {form.formState.errors.password && (
                <p className="text-xs text-crimson">{form.formState.errors.password.message}</p>
              )}
            </div>

            <Button
              type="submit"
              variant="gold"
              size="lg"
              className="w-full"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  Enter Studio
                </>
              )}
            </Button>
          </form>

          <p className="mt-6 text-center text-[11px] text-stone-light leading-relaxed">
            No public registration is enabled. Credentials are provisioned via the secure server
            setup script.
          </p>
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
