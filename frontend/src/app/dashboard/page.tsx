import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-4xl font-medium text-charcoal">Studio Overview</h1>
        <p className="text-sm text-stone-muted mt-1">
          Welcome to Nimonton Studio. Full analytics and invitation management arrive in Phases 03–07.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Private Atelier Ready</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-stone-muted">
            Your separate Next.js frontend and Express.js backend are initialized.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
