import { OFFER_CARD_STACK_WIDTH, OfferThumbnail } from "@/components/OfferThumbnail"
import { ConfirmationModal } from "@/components/ConfirmationModal"
import { Header } from "@/components/Header"
import { useAuth } from "@/hooks/useAuth"
import { checkOfferQuota } from "@/server/offerQuota"
import { server } from "@/server/api"
import { router, useFocusEffect } from "expo-router"
import {
	Calendar,
	CheckCircle,
	Clock,
	Eye,
	MapPin,
	Package,
	Pencil,
	Plus,
	Trash2,
	TrendingUp,
	XCircle,
} from "lucide-react-native"
import { useCallback, useState } from "react"
import { ActivityIndicator, FlatList, Pressable, Text, useWindowDimensions, View } from "react-native"
import Toast from "react-native-toast-message"

export interface MyOffer {
	id: number
	type: "sell" | "buy"
	status: "active" | "expired" | "negotiating" | string
	price: number
	volume: {
		original: number
		unit: string
		kg: number
		lata: number
		tela: number
	}
	location: {
		latitude: number
		longitude: number
		distance_km: number | null
	}
	dates: {
		offer_date: string
		expires_at: string | null
		created_at: string
		updated_at: string
	}
	municipality: {
		id: number
		name: string
		state: string
		latitude: number
		longitude: number
	}
	property_id: number
	production_area_id: number
}

const acaiImage = require("@/assets/acai.jpg")

function formatPrice(value: number) {
	return value.toFixed(2).replace(".", ",")
}

function formatDate(date: string | null) {
	if (!date) return "Sem validade"

	const onlyDate = date.split(" ")[0]
	const [year, month, day] = onlyDate.split("-")

	return `${day}/${month}/${year}`
}

function getStatusConfig(status: string) {
	if (status === "active") {
		return {
			label: "Ativa",
			className: "bg-green-100",
			textClassName: "text-green-700",
			Icon: CheckCircle,
			color: "#16A34A",
		}
	}

	if (status === "expired") {
		return {
			label: "Expirada",
			className: "bg-red-100",
			textClassName: "text-red-700",
			Icon: XCircle,
			color: "#DC2626",
		}
	}

	if (status === "negotiating") {
		return {
			label: "Negociando",
			className: "bg-yellow-100",
			textClassName: "text-yellow-700",
			Icon: Clock,
			color: "#CA8A04",
		}
	}

	return {
		label: status,
		className: "bg-gray-100",
		textClassName: "text-gray-700",
		Icon: Clock,
		color: "#6B7280",
	}
}

function MyOfferCard({ item, onCancelled }: { item: MyOffer; onCancelled: () => Promise<void> }) {
	const { width } = useWindowDimensions()
	const stackImage = width < OFFER_CARD_STACK_WIDTH
	const [cancelling, setCancelling] = useState(false)
	const [confirmCancelVisible, setConfirmCancelVisible] = useState(false)
	const typeLabel = item.type === "sell" ? "Venda" : "Compra"
	const status = getStatusConfig(item.status)
	const StatusIcon = status.Icon
	const canCancel = !["cancelled", "canceled", "expired"].includes(
		item.status.toLocaleLowerCase("en-US"),
	)

	async function handleCancel() {
		const endpoint = `/offers/${item.id}/cancel`

		try {
			setCancelling(true)
			console.log("[Oferta] Cancelando oferta", { endpoint, offerId: item.id })
			await server.patch(endpoint, {})
			Toast.show({
				type: "success",
				text1: "Oferta cancelada",
				text2: "A oferta foi cancelada com sucesso.",
			})
			setConfirmCancelVisible(false)
			await onCancelled()
		} catch (error: any) {
			console.error("[Oferta] Erro ao cancelar oferta", {
				endpoint,
				status: error?.response?.status,
				response: error?.response?.data,
			})
			Toast.show({
				type: "error",
				text1: "Erro ao cancelar oferta",
				text2:
					error?.response?.data?.message ??
					"Não foi possível cancelar a oferta. Tente novamente.",
			})
		} finally {
			setCancelling(false)
		}
	}

	return (
		<>
			<View className="bg-white rounded-2xl p-3 mb-4 shadow-sm border border-gray-100">
				<View className={stackImage ? "gap-3" : "flex-row gap-3"}>
					<OfferThumbnail source={acaiImage} fullWidth={stackImage} />

					<View className="min-w-0 flex-1 justify-between">
						<View className="gap-2">
							<View className="flex-row items-center gap-1">
								<MapPin size={14} color="#7C3AED" />
								<Text className="text-gray-700 font-medium text-sm">
									{item.municipality.name} - {item.municipality.state}
								</Text>
							</View>

							<View className="flex-row items-center gap-1">
								<Package size={14} color="#6B7280" />
								<Text className="text-gray-900 font-semibold text-base">
									{item.volume.kg.toLocaleString("pt-BR")} kg
								</Text>
							</View>

							<Text className="text-xs text-gray-400">
								{item.volume.original} {item.volume.unit} disponíveis
							</Text>

							<View className="flex-row gap-2">
								<Text className="bg-violet-100 text-violet-700 text-xs px-2 py-1 rounded-full">
									{typeLabel}
								</Text>

								<View
									className={`flex-row items-center gap-1 px-2 py-1 rounded-full ${status.className}`}
								>
									<StatusIcon size={12} color={status.color} />
									<Text className={`text-xs ${status.textClassName}`}>
										{status.label}
									</Text>
								</View>
							</View>
						</View>

						<View className="flex-row items-center gap-1">
							<Calendar size={13} color="#9CA3AF" />
							<Text className="text-xs text-gray-400">
								Criada em {formatDate(item.dates.created_at)}
							</Text>
						</View>
					</View>

					<View className="items-end justify-between">
						<View className="items-end">
							<Text className="text-2xl font-bold text-violet-700">
								R$ {formatPrice(item.price)}
							</Text>

							<Text className="text-xs text-gray-400">/ {item.volume.unit}</Text>

							<View className="flex-row items-center gap-1 mt-2">
								<TrendingUp size={14} color="#16A34A" />
								<Text className="text-green-600 font-semibold text-sm">
									{item.volume.lata.toFixed(2)} latas
								</Text>
							</View>

							<Text className="text-[10px] text-gray-400">
								{item.volume.tela.toFixed(2)} telas
							</Text>
						</View>
					</View>
				</View>

				<View className="flex-row gap-2 mt-4">
					<Pressable
						onPress={() =>
							router.push({
								pathname: "/pages/offerDetails",
								params: { offer: JSON.stringify(item) },
							})
						}
						className="flex-1 bg-green-100 border border-green-300 py-3 rounded-xl flex-row items-center justify-center gap-2"
					>
						<Eye size={16} color="#15803D" />
						<Text className="text-green-700 font-semibold text-sm">Ver detalhes</Text>
					</Pressable>

					<Pressable
						onPress={() =>
							router.push({
								pathname: "/pages/createSale",
								params: { offer: JSON.stringify(item) },
							})
						}
						className="flex-1 bg-violet-100 border border-violet-300 py-3 rounded-xl flex-row items-center justify-center gap-2"
					>
						<Pencil size={16} color="#6D28D9" />
						<Text className="text-violet-700 font-semibold text-sm">Editar</Text>
					</Pressable>
				</View>

				{canCancel ? (
					<Pressable
						onPress={() => setConfirmCancelVisible(true)}
						disabled={cancelling}
						className={`mt-2 border border-red-300 py-3 rounded-xl flex-row items-center justify-center gap-2 ${cancelling ? "bg-red-50 opacity-60" : "bg-white"}`}
					>
						{cancelling ? (
							<ActivityIndicator size="small" color="#DC2626" />
						) : (
							<Trash2 size={16} color="#DC2626" />
						)}
						<Text className="text-red-600 font-semibold text-sm">
							{cancelling ? "Cancelando..." : "Cancelar oferta"}
						</Text>
					</Pressable>
				) : null}
			</View>
			<ConfirmationModal
				visible={confirmCancelVisible}
				title="Cancelar oferta"
				message="Tem certeza que deseja cancelar esta oferta? Essa ação não poderá ser desfeita."
				confirmLabel="Cancelar oferta"
				cancelLabel="Voltar"
				destructive
				loading={cancelling}
				onConfirm={handleCancel}
				onCancel={() => setConfirmCancelVisible(false)}
			/>
		</>
	)
}

export default function MyOffersScreen() {
	const { user } = useAuth()
	const [quota, setQuota] = useState<Awaited<ReturnType<typeof checkOfferQuota>> | null>(null)
	const [quotaError, setQuotaError] = useState("")
	const [quotaLoading, setQuotaLoading] = useState(true)
	const [offers, setOffers] = useState<MyOffer[]>([])
	const [loading, setLoading] = useState(false)

	const cannotCreateOffer = quotaLoading || !quota || quota.reached

	async function loadQuota() {
		setQuotaLoading(true)
		setQuota(null)
		setQuotaError("")
		try {
			if (!user) throw new Error("Entre novamente para consultar seu limite.")
			setQuota(await checkOfferQuota(user, true))
		} catch (error) {
			setQuotaError(error instanceof Error ? error.message : "Não foi possível consultar seu limite.")
		} finally {
			setQuotaLoading(false)
		}
	}

	async function refreshOffers() {
		await Promise.all([loadMyOffers(), loadQuota()])
	}

	async function loadMyOffers() {
		try {
			setLoading(true)

			const response = await server.get("/my/offers")

			const apiOffers = response.data?.data?.data ?? []
			setOffers(apiOffers)
		} catch (error) {
			console.log(error)
		} finally {
			setLoading(false)
		}
	}

	useFocusEffect(
		useCallback(() => {
			refreshOffers()
		}, [user]),
	)

	return (
		<View className="flex-1 bg-gray-50">
			<Header
				title="Minhas ofertas"
				subtitle="Gerencie suas ofertas de açaí"
				showBack
				rightAction={
					<Pressable
						onPress={() => {
							if (!cannotCreateOffer) router.push("/pages/createSale")
						}}
						disabled={cannotCreateOffer}
						accessibilityState={{ disabled: cannotCreateOffer }}
						accessibilityRole="button"
						accessibilityLabel={quota?.reached ? "Criar oferta indisponível: limite atingido" : "Criar oferta"}
						className={`h-10 w-10 items-center justify-center rounded-full bg-white/20 ${cannotCreateOffer ? "opacity-40" : ""}`}
					>
						<Plus size={23} color="#FFFFFF" />
					</Pressable>
				}
			/>

			{loading ? (
				<View className="flex-1 items-center justify-center">
					<ActivityIndicator size="large" color="#7C3AED" />
					<Text className="text-gray-500 mt-3">Carregando ofertas...</Text>
				</View>
			) : (
				<FlatList
					data={offers}
					keyExtractor={(item) => String(item.id)}
					contentContainerClassName="p-5 pb-10"
					showsVerticalScrollIndicator={false}
					renderItem={({ item }) => (
						<MyOfferCard item={item} onCancelled={refreshOffers} />
					)}
					ListHeaderComponent={
						<View className="mb-5 rounded-2xl border border-purple-100 bg-white p-4">
							<Text className="text-purple-900 font-bold text-base">
								{user?.active_subscription ? `Plano ${user.active_subscription.plan.name}` : "Seu limite de ofertas"}
							</Text>
							{quotaLoading ? (
								<View className="mt-3 flex-row items-center gap-2">
									<ActivityIndicator size="small" color="#7C3AED" />
									<Text className="text-gray-500">Consultando limite...</Text>
								</View>
							) : quota ? (
								<>
									<Text className="mt-2 text-gray-900 font-semibold">
										{quota.limit === null ? `${quota.used} ofertas utilizadas · Sem limite` : `${quota.used} de ${quota.limit} ofertas utilizadas`}
									</Text>
									<Text className={`mt-1 font-bold ${quota.reached ? "text-red-600" : "text-green-700"}`}>
										{quota.limit === null ? "Ofertas ilimitadas" : quota.reached ? "Limite atingido · 0 disponíveis" : `${Math.max(0, quota.limit - quota.used)} disponíveis para publicar`}
									</Text>
									<Text className="mt-2 text-xs text-gray-500">
										Compras e vendas compartilham o limite. Ofertas ativas e em negociação contam como utilizadas.
									</Text>
								</>
							) : (
								<>
									<Text className="mt-2 text-gray-600">{quotaError}</Text>
									<Pressable onPress={loadQuota} accessibilityRole="button" className="mt-3">
										<Text className="text-purple-800 font-semibold">Tentar novamente</Text>
									</Pressable>
								</>
							)}
							<Pressable onPress={() => router.push("/pages/plans")} accessibilityRole="button" className="mt-3">
								<Text className="text-purple-800 font-semibold">{quota?.reached ? "Alterar plano ›" : "Ver planos ›"}</Text>
							</Pressable>
						</View>
					}
					ListEmptyComponent={
						<View className="items-center justify-center mt-20 px-6">
							<Package size={56} color="#9CA3AF" />
							<Text className="text-gray-900 font-bold text-lg mt-4">
								Nenhuma oferta criada
							</Text>
							<Text className="text-gray-500 text-center mt-2">
								Crie sua primeira oferta para vender ou comprar açaí.
							</Text>
						</View>
					}
				/>
			)}
		</View>
	)
}
