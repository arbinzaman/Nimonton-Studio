'use client';

import * as React from 'react';
import { MessageCircle, CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/feedback/ToastProvider';
import { apiRequest, ApiError } from '@/lib/apiClient';
import {
  CARD_PRICE_BDT,
  WHATSAPP_DISPLAY,
  buildPaymentWhatsAppUrl,
} from '@/lib/whatsapp';

export function WhatsAppPaymentModal({
  open,
  onOpenChange,
  invitationId,
  invitationTitle,
  slug,
  userEmail,
  currentPaymentStatus,
  onSubmitted,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invitationId: string;
  invitationTitle: string;
  slug: string;
  userEmail?: string;
  currentPaymentStatus?: 'unpaid' | 'pending_verification' | 'paid';
  onSubmitted?: () => void;
}) {
  const toast = useToast();
  const [trxId, setTrxId] = React.useState('');
  const [senderPhone, setSenderPhone] = React.useState('');
  const [busy, setBusy] = React.useState(false);

  const waUrl = buildPaymentWhatsAppUrl({
    invitationTitle,
    invitationId,
    slug,
    userEmail,
    paymentRef: trxId.trim() || undefined,
  });

  const handleSubmitRef = async (e: React.FormEvent) => {
    e.preventDefault();
    if (trxId.trim().length < 2) {
      toast.error('Enter TrxID / Reference', 'Provide your bKash/Nagad/WhatsApp reference.');
      return;
    }
    setBusy(true);
    try {
      await apiRequest(`/invitations/${invitationId}/payment-request`, {
        method: 'POST',
        body: {
          paymentRef: trxId.trim(),
          senderPhone: senderPhone.trim() || undefined,
        },
      });
      toast.success(
        'পেমেন্ট রিকোয়েস্ট জমা হয়েছে!',
        `আমরা WhatsApp (${WHATSAPP_DISPLAY})-এ যাচাই করে শীঘ্রই আনলক করে দেবো।`
      );
      onSubmitted?.();
      onOpenChange(false);
    } catch (err) {
      toast.error('Failed to submit', err instanceof ApiError ? err.message : 'Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-[#FAF5E9] border-[#DFCCA8]">
        <DialogHeader>
          <DialogTitle className="font-bn-serif text-2xl text-[#4E1B16]">
            পাবলিশ করুন · ৳{CARD_PRICE_BDT} টাকা
          </DialogTitle>
          <DialogDescription className="font-bn text-xs text-[#6B503E]">
            সকল পেমেন্ট WhatsApp ({WHATSAPP_DISPLAY})-এর মাধ্যমে গ্রহণ ও যাচাই করা হয়।
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-xl border border-[#DFCCA8] bg-[#FFFDF8] p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bn text-xs text-[#6B503E]">নিমন্ত্রণপত্র:</span>
              <span className="font-medium text-xs text-[#2F1E14] truncate max-w-[200px]">{invitationTitle}</span>
            </div>
            <div className="flex items-center justify-between border-t border-[#EFE3CC] pt-2">
              <span className="font-bn text-sm font-semibold text-[#4E1B16]">মোট ফি (এককালীন):</span>
              <span className="font-display text-2xl font-bold text-[#7E292E]">৳{CARD_PRICE_BDT} BDT</span>
            </div>
            <p className="font-bn text-[11px] text-[#6E5641]">
              • bKash / Nagad / Rocket / Bank — সব পেমেন্ট মাধ্যম WhatsApp-এ জানানো হবে।
            </p>
          </div>

          {/* Primary WhatsApp CTA */}
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] text-white font-bn text-sm font-bold shadow-md hover:brightness-95 transition-all"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp-এ পেমেন্ট করুন ({WHATSAPP_DISPLAY})
          </a>

          {currentPaymentStatus === 'pending_verification' ? (
            <div className="rounded-xl border border-[#C5D6BE] bg-[#F3F8F1] p-3.5 text-center space-y-1">
              <CheckCircle2 className="mx-auto h-5 w-5 text-[#4A7853]" />
              <p className="font-bn text-xs font-semibold text-[#2F4E35]">
                আপনার পেমেন্ট যাচাইয়ের অপেক্ষায় আছে
              </p>
              <p className="font-bn text-[11px] text-[#4C6450]">
                যাচাই সম্পন্ন হলেই আপনি এক ক্লিকে পাবলিশ করতে পারবেন।
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmitRef} className="space-y-3 border-t border-[#E5D6BC] pt-3">
              <p className="font-bn text-xs font-semibold text-[#4E1B16]">
                পেমেন্ট সম্পন্ন হলে TrxID / রেফারেন্স দিন:
              </p>
              <div className="space-y-1.5">
                <Label htmlFor="trx-id" className="text-xs">Transaction ID / WhatsApp Ref *</Label>
                <Input
                  id="trx-id"
                  placeholder="e.g. BKS84932XYZ বা WhatsApp এ পাঠানো হয়েছে"
                  value={trxId}
                  onChange={(e) => setTrxId(e.target.value)}
                  className="bg-[#FFFDF8]"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sender-phone" className="text-xs">Sender Number (ঐচ্ছিক)</Label>
                <Input
                  id="sender-phone"
                  type="tel"
                  placeholder="017XXXXXXXX"
                  value={senderPhone}
                  onChange={(e) => setSenderPhone(e.target.value)}
                  className="bg-[#FFFDF8]"
                />
              </div>
              <Button type="submit" variant="gold" className="w-full" disabled={busy}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
                <span className="font-bn">ভেরিফিকেশনের জন্য পাঠান</span>
              </Button>
            </form>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
