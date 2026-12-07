import type { SupabaseClient } from '@supabase/supabase-js';
import { PLANS, type Account, type PlanId } from '@syllaro/entitlements';

const isPlan = (value: unknown): value is PlanId => (PLANS as readonly unknown[]).includes(value);

/**
 * The signed-in user's account, with the plan from their `profiles` row. Paid plans
 * later only mean writing a different `plan` value there (e.g. from a Stripe webhook).
 */
export async function loadAccount(client: SupabaseClient, userId: string): Promise<Account> {
	const { data } = await client.from('profiles').select('plan').eq('id', userId).maybeSingle();
	const plan = (data as { plan?: unknown } | null)?.plan;
	return { id: userId, plan: isPlan(plan) ? plan : 'free' };
}
