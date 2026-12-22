import { WorkspaceScaffold } from '@/components/system/WorkspaceScaffold';

export default function AdminConsolePage() {
  return (
    <WorkspaceScaffold
      phase={12}
      title="Platform console — super admin only."
      description="The role guard confirms this account holds the super_admin role, which no one can self-assign at sign-up. The full platform console is delivered in Phase 12."
      upcoming={[
        'Totals for registered and active cafes, customers and orders',
        'Platform revenue and subscription management',
        'Cafe and user administration',
        'Cross-platform analytics and health',
      ]}
    />
  );
}
