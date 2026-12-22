import { WorkspaceScaffold } from '@/components/system/WorkspaceScaffold';

export default function OwnerWorkspacePage() {
  return (
    <WorkspaceScaffold
      phase={4}
      title="Your cafe workspace is on its way."
      description="You're authenticated with a cafe owner role and the route guard let you in. The real dashboard — sidebar, live orders, menu tools and analytics — replaces this scaffold in Phase 4."
      upcoming={[
        'Overview with today’s sales, orders, AOV and returning guests',
        'Orders board with real-time status updates',
        'Menu, categories, customers and loyalty management',
        'Analytics, theme customisation, QR download and cafe settings',
      ]}
    />
  );
}
