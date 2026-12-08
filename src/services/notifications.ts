import Toast from "react-native-toast-message"

export async function scheduleNegotiationProposalNotification() {
	Toast.show({
		type: "info",
		text1: "Nova proposta recebida",
		text2: "Consulte suas negociações para ver os detalhes.",
	})
}
