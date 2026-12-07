/**
 * Feature gating. Everything is free today, but every feature that might be
 * paid later already asks `can(account, feature)`. Adding a paywall means
 * changing PLAN_FEATURES (and storing each account's plan), not hunting
 * through the codebase.
 */
export const FEATURES = ['export.scorm12', 'export.web'] as const;
export type Feature = (typeof FEATURES)[number];

export const PLANS = ['free'] as const;
export type PlanId = (typeof PLANS)[number];

export interface Account {
	readonly id: string;
	readonly plan: PlanId;
}

const PLAN_FEATURES: Readonly<Record<PlanId, ReadonlySet<Feature>>> = {
	free: new Set(FEATURES)
};

/** Until accounts exist, every request acts as this local, single user. */
export const LOCAL_ACCOUNT: Account = { id: 'local', plan: 'free' };

export function isFeature(value: string): value is Feature {
	return (FEATURES as readonly string[]).includes(value);
}

export function can(account: Account, feature: Feature): boolean {
	return PLAN_FEATURES[account.plan]?.has(feature) ?? false;
}
