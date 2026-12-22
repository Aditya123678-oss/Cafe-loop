import { WorkspaceScaffold } from '@/components/system/WorkspaceScaffold';

export default function OnboardingPage() {
  return (
    <WorkspaceScaffold
      phase={3}
      title="Let’s set up your cafe."
      description="Your account is ready, but it isn’t linked to a cafe workspace yet. In Phase 3 this becomes a guided setup that creates your cafe, picks your menu URL and applies your first theme."
      upcoming={[
        'Cafe profile: name, slug, contact details and opening hours',
        'A private tenant created atomically for the owner account',
        'Starter subscription with trial period',
        'Default loyalty settings and your choice of theme',
      ]}
    />
  );
}
