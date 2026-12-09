import type { PackagePlan } from "@community-vote/shared";

/**
 * The pricing tiers. Edit names, descriptions and features here.
 *
 * Price ids are NOT here: they live in the backend env
 * (PADDLE_PRICE_PRO, PADDLE_PRICE_PRO_YEARLY, PADDLE_PRICE_BUSINESS, ...)
 * because the backend also needs them to recognise which plan a payment is for.
 * The pricing page receives them from the backend and the prices shown come
 * straight from Paddle.
 */
export interface Tier {
  /** Matches the plan id used by the backend. FREE has no price in Paddle. */
  id: PackagePlan;
  name: string;
  description: string;
  features: string[];
  highlighted?: boolean;
}

export function localizedTiers(copy: {
  freeDesc: string;
  proDesc: string;
  businessDesc: string;
  freeFeat: string[];
  proFeat: string[];
  businessFeat: string[];
}): Tier[] {
  return [
    {
      id: "FREE",
      name: "Free",
      description: copy.freeDesc,
      features: copy.freeFeat,
    },
    {
      id: "PRO",
      name: "Pro",
      description: copy.proDesc,
      features: copy.proFeat,
      highlighted: true,
    },
    {
      id: "BUSINESS",
      name: "Business",
      description: copy.businessDesc,
      features: copy.businessFeat,
    },
  ];
}

export const TIERS: Tier[] = [
  {
    id: "FREE",
    name: "Free",
    description: "For a small group getting started.",
    features: [
      "Unlimited members",
      "Votes with up to 15 voters",
      "1 active election at a time",
      "Email invites",
      "Basic results",
      "Secret ballots",
      "Election record to print or save as PDF",
    ],
  },
  {
    id: "PRO",
    name: "Pro",
    description: "For clubs and communities that vote regularly.",
    features: [
      "Everything in Free",
      "Votes with up to 50 voters",
      "Unlimited elections",
    ],
    highlighted: true,
  },
  {
    id: "BUSINESS",
    name: "Business",
    description: "For larger organisations.",
    features: [
      "Everything in Pro",
      "Votes with up to 250 voters",
      "Unlimited elections",
      "Priority support",
    ],
  },
];
