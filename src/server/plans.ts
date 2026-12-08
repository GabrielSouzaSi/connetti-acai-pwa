import type { ActiveSubscriptionDTO } from "@/dtos/userDTO"
import { server } from "@/server/api"

export type PlanFeatures = {
	has_basic_chat: boolean
	has_simple_route: boolean
	has_price_history: boolean
	has_price_alerts: boolean
	has_premium_map: boolean
	has_advanced_filters: boolean
	has_reports: boolean
	has_comparisons: boolean
	has_performance_metrics: boolean
	has_territorial_dashboard: boolean
	has_data_export: boolean
	has_multiple_users: boolean
}

export type Plan = {
	id: number
	name: string
	slug: string
	monthly_price: number
	stripe_price_id: string | null
	offer_limit: number | null
	features: PlanFeatures
	is_active: boolean
}

type PlansResponse = {
	message: string
	data: Plan[]
}

export type PaidSubscriptionPayload = {
	stripe_subscription_id: string
	stripe_customer_id: string
}

export const plansApi = {
	async list() {
		const response = await server.get<PlansResponse>("/plans")
		return response.data.data.filter((plan) => plan.is_active)
	},

	async subscribe(plan: Plan, payload?: PaidSubscriptionPayload): Promise<ActiveSubscriptionDTO> {
		const response = await (plan.monthly_price === 0
			? server.post(`/plans/${plan.id}/subscribe`)
			: server.post(`/plans/${plan.id}/subscribe`, payload))
		const body = response.data
		const data = body?.data ?? body
		const subscription = body?.user?.active_subscription ?? data?.user?.active_subscription ??
			data?.active_subscription ?? data?.subscription ?? body?.subscription ?? data
		if (!subscription?.id || !subscription?.status || !subscription?.starts_at) {
			throw new Error("A API não retornou a assinatura atualizada. Confira seu plano antes de tentar novamente.")
		}
		return { ...subscription, plan: { ...plan, ...subscription.plan, offer_limit: plan.offer_limit } }
	},
}
