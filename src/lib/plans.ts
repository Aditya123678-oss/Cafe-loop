import type { SubscriptionPlan } from '@/types';

export interface PlanDefinition {
  id: SubscriptionPlan;
  name: string;
  price: number;
  cadence: string;
  tagline: string;
  features: string[];
  highlight?: boolean;
}

/**
 * Platform subscription plans. Used on the marketing site, when creating a
 * cafe's trial subscription, and in the Super Admin subscription manager.
 */
export const PLANS: PlanDefinition[] = [
  {
    id: 'starter',
    name: 'Starter',
    price: 0,
    cadence: 'forever',
    tagline: 'For a single counter finding its digital feet.',
    features: [
      '1 cafe workspace',
      'QR digital menu & table ordering',
      'Up to 5 team seats',
      'Basic loyalty programme',
      '30-day order history',
      'All 20 menu themes',
    ],
  },
  {
    id: 'growth',
    name: 'Growth',
    price: 29,
    cadence: 'per month',
    tagline: 'For busy cafes that live on repeat guests.',
    features: [
      'Everything in Starter',
      'Unlimited team seats',
      'Advanced loyalty rewards',
      'Full analytics & retention reports',
      'Customer CRM with search',
      'Priority email support',
    ],
    highlight: true,
  },
  {
    id: 'scale',
    name: 'Scale',
    price: 79,
    cadence: 'per month',
    tagline: 'For multi-outlet groups and franchises.',
    features: [
      'Everything in Growth',
      'Up to 10 cafe workspaces',
      'Role-based staff permissions',
      'Branded menu themes & overrides',
      'AI insights add-on ready',
      'Dedicated onboarding',
    ],
  },
];

export function getPlan(id: SubscriptionPlan): PlanDefinition {
  return PLANS.find((plan) => plan.id === id) ?? PLANS[0]!;
}
