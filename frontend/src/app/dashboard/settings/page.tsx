'use client';

import * as React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2, Save, ShieldCheck } from 'lucide-react';
import { apiRequest, ApiError, setCsrfToken } from '@/lib/apiClient';
import { useToast } from '@/components/feedback/ToastProvider';
import { useDashboardLang } from '@/features/dashboard/DashboardLangContext';
import { LoadingState, ErrorState } from '@/components/feedback/States';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import type { AppSettings, LanguageMode } from '@/types';

export default function SettingsPage() {
  const toast = useToast();
  const qc = useQueryClient();
  const { isBn, t } = useDashboardLang();

  const { data: settings, isLoading, error, refetch } = useQuery({
    queryKey: ['settings'],
    queryFn: () => apiRequest<AppSettings>('/settings'),
  });

  const [studioName, setStudioName] = React.useState('');
  const [ownerDisplayName, setOwnerDisplayName] = React.useState('');
  const [contactEmail, setContactEmail] = React.useState('');
  const [defaultLanguage, setDefaultLanguage] = React.useState<LanguageMode>('bilingual');
  const [defaultMusicVolume, setDefaultMusicVolume] = React.useState(0.65);
  const [seoDefaultDescription, setSeoDefaultDescription] = React.useState('');
  const [rsvpNotificationsEnabled, setRsvpNotificationsEnabled] = React.useState(true);

  const [currentPassword, setCurrentPassword] = React.useState('');
  const [newPassword, setNewPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');

  React.useEffect(() => {
    if (settings) {
      setStudioName(settings.studioName);
      setOwnerDisplayName(settings.ownerDisplayName);
      setContactEmail(settings.contactEmail || '');
      setDefaultLanguage(settings.defaultLanguage);
      setDefaultMusicVolume(settings.defaultMusicVolume);
      setSeoDefaultDescription(settings.seoDefaultDescription);
      setRsvpNotificationsEnabled(settings.rsvpNotificationsEnabled);
    }
  }, [settings]);

  const saveSettings = useMutation({
    mutationFn: () =>
      apiRequest<AppSettings>('/settings', {
        method: 'PATCH',
        body: {
          studioName,
          ownerDisplayName,
          contactEmail,
          defaultLanguage,
          defaultMusicVolume,
          seoDefaultDescription,
          rsvpNotificationsEnabled,
        },
      }),
    onSuccess: (updated) => {
      qc.setQueryData(['settings'], updated);
      toast.success('Settings saved', 'Studio preferences have been updated.');
    },
    onError: (err) => {
      toast.error('Save failed', err instanceof ApiError ? err.message : 'Could not save settings.');
    },
  });

  const updatePassword = useMutation({
    mutationFn: () =>
      apiRequest<{ csrfToken: string }>('/auth/change-password', {
        method: 'POST',
        body: { currentPassword, newPassword },
      }),
    onSuccess: (res) => {
      setCsrfToken(res.csrfToken);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Password updated', 'All previous sessions were revoked securely.');
    },
    onError: (err) => {
      toast.error(
        'Password update failed',
        err instanceof ApiError ? err.message : 'Please check your current password.'
      );
    },
  });

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 10) {
      toast.error('Password too short', 'Use at least 10 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match', 'Confirm your new password carefully.');
      return;
    }
    updatePassword.mutate();
  };

  if (isLoading) return <LoadingState label={t('সেটিংস লোড হচ্ছে...', 'Loading studio settings...')} />;
  if (error) {
    return (
      <ErrorState
        message={error instanceof ApiError ? error.message : t('সেটিংস লোড করা যায়নি।', 'Failed to load settings.')}
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <p className={`text-gold-deep mb-1 ${isBn ? 'font-bn text-xs font-semibold' : 'text-xs uppercase tracking-[0.2em]'}`}>
          {t('পছন্দসমূহ', 'Preferences')}
        </p>
        <h1 className={`${isBn ? 'font-bn-serif text-3xl sm:text-4xl font-bold' : 'font-display text-4xl font-medium'} text-charcoal`}>
          {t('স্টুডিও সেটিংস', 'Studio Settings')}
        </h1>
        <p className={`text-sm text-stone-muted mt-1 ${isBn ? 'font-bn' : ''}`}>
          {t(
            'নতুন নিমন্ত্রণপত্রের ডিফল্ট সেটিংস ও আপনার অ্যাকাউন্টের পাসওয়ার্ড পরিবর্তন করুন।',
            'Configure defaults for new invitations and manage your security credentials.'
          )}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className={isBn ? 'font-bn-serif' : ''}>{t('স্টুডিও প্রোফাইল ও ডিফল্ট', 'Studio Profile & Defaults')}</CardTitle>
          <CardDescription className={isBn ? 'font-bn' : ''}>{t('নতুন ড্রাফট তৈরির সময় এই তথ্যগুলো ব্যবহৃত হবে।', 'Applied when creating fresh invitation drafts.')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="studioName">Studio Name</Label>
              <Input
                id="studioName"
                value={studioName}
                onChange={(e) => setStudioName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ownerDisplayName">Owner Display Name</Label>
              <Input
                id="ownerDisplayName"
                value={ownerDisplayName}
                onChange={(e) => setOwnerDisplayName(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="contactEmail">Default Contact Email</Label>
              <Input
                id="contactEmail"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="defaultLanguage">Default Language Mode</Label>
              <select
                id="defaultLanguage"
                value={defaultLanguage}
                onChange={(e) => setDefaultLanguage(e.target.value as LanguageMode)}
                className="flex h-11 w-full rounded-xl border border-sand-dark bg-cream px-4 text-sm text-charcoal focus-visible:outline-none focus-visible:border-gold"
              >
                <option value="bilingual">Bilingual (Bengali + English)</option>
                <option value="bn">Bengali Only (বাংলা)</option>
                <option value="en">English Only</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <Label>Default Music Volume</Label>
              <span className="text-xs text-stone-muted">{Math.round(defaultMusicVolume * 100)}%</span>
            </div>
            <Slider
              value={[defaultMusicVolume]}
              min={0}
              max={1}
              step={0.05}
              onValueChange={([v]) => setDefaultMusicVolume(v ?? 0.65)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="seoDesc">Default SEO &amp; Share Description</Label>
            <Textarea
              id="seoDesc"
              value={seoDefaultDescription}
              onChange={(e) => setSeoDefaultDescription(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-between rounded-xl border border-sand bg-beige/40 p-4">
            <div>
              <p className="text-sm font-medium text-charcoal">RSVP Notification Preference</p>
              <p className="text-xs text-stone-muted">Highlight new guest responses on the dashboard.</p>
            </div>
            <Switch
              checked={rsvpNotificationsEnabled}
              onCheckedChange={setRsvpNotificationsEnabled}
            />
          </div>

          <Button
            variant="gold"
            className={isBn ? 'font-bn' : ''}
            onClick={() => saveSettings.mutate()}
            disabled={saveSettings.isPending}
          >
            {saveSettings.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {t('সেটিংস সংরক্ষণ করুন', 'Save Preferences')}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className={`flex items-center gap-2 ${isBn ? 'font-bn-serif' : ''}`}>
            <ShieldCheck className="h-5 w-5 text-gold-deep" />
            {t('পাসওয়ার্ড পরিবর্তন', 'Change Owner Password')}
          </CardTitle>
          <CardDescription className={isBn ? 'font-bn' : ''}>
            {t(
              'পাসওয়ার্ড আপডেট করলে অন্য সব সেশন স্বয়ংক্রিয়ভাবে বন্ধ হয়ে যাবে।',
              'Updating your password immediately revokes all other active sessions.'
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="currentPassword" className={isBn ? 'font-bn' : ''}>{t('বর্তমান পাসওয়ার্ড', 'Current Password')}</Label>
              <Input
                id="currentPassword"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="newPassword" className={isBn ? 'font-bn' : ''}>{t('নতুন পাসওয়ার্ড (ন্যূনতম ১০ অক্ষর)', 'New Password (min 10 chars)')}</Label>
                <Input
                  id="newPassword"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className={isBn ? 'font-bn' : ''}>{t('নতুন পাসওয়ার্ড নিশ্চিত করুন', 'Confirm New Password')}</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>
            <Button type="submit" variant="primary" className={isBn ? 'font-bn' : ''} disabled={updatePassword.isPending}>
              {updatePassword.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {t('পাসওয়ার্ড আপডেট করুন', 'Update Password')}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
