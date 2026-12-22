import { WorkspaceScaffold } from '@/components/system/WorkspaceScaffold';

export default function GuestAccountPage() {
  return (
    <WorkspaceScaffold
      phase={9}
      title="Your guest account lives here."
      description="Signed in as a guest (customer role). Soon this is where regulars check their points, redeem rewards and revisit their favourite cafes."
      upcoming={[
        'Loyalty points balance and membership details',
        'Reward catalogue with one-tap redemption',
        'Points and redemption history across cafes',
        'Order again from recent cafes',
      ]}
    />
  );
}
