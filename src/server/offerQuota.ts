import type { UserDTO } from "@/dtos/userDTO"
import { server } from "@/server/api"
import { plansApi } from "@/server/plans"

// The plan's single quota is shared by buy and sell offers.
export async function checkOfferQuota(user: UserDTO, countAll = false) {
	const subscription = user.active_subscription
	if (!subscription) throw new Error("Assine um plano para publicar ofertas.")
	const plans = await plansApi.list()
	const plan = plans.find((item) => item.id === subscription.plan.id)
	if (!plan) throw new Error("Não foi possível verificar o limite do seu plano.")
	const limit = plan.offer_limit
	if (limit === null && !countAll) return { limit, used: 0, reached: false }
	if (limit !== null && (!Number.isInteger(limit) || limit < 0)) {
		throw new Error("O limite do plano está indisponível. Tente novamente mais tarde.")
	}

	let used = 0
	let page = 1
	let lastPage = 1
	const counted = new Set<number>()
	do {
		const response = await server.get("/my/offers", { params: { page } })
		const data = response.data?.data
		const offers = Array.isArray(data) ? data : data?.data
		if (!Array.isArray(offers)) throw new Error("Não foi possível verificar suas ofertas.")
		for (const offer of offers) {
			if (!counted.has(offer.id) && ["active", "negotiating"].includes(offer.status)) {
				counted.add(offer.id)
				used++
			}
		}
		lastPage = Number(data?.last_page ?? response.data?.meta?.last_page ?? 1)
		if (!Number.isInteger(lastPage) || lastPage < page) {
			throw new Error("Não foi possível verificar todas as suas ofertas.")
		}
		page++
	} while (page <= lastPage && (countAll || used < limit))
	return { limit, used, reached: limit !== null && used >= limit }
}
