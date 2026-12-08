import { Image, type ImageSourcePropType, View } from "react-native"

export const OFFER_CARD_STACK_WIDTH = 640

export function OfferThumbnail({
	source,
	fullWidth = false,
}: {
	source: ImageSourcePropType
	fullWidth?: boolean
}) {
	return (
		<View style={{ alignSelf: "flex-start", width: fullWidth ? "100%" : "28%", maxWidth: fullWidth ? undefined : 112, aspectRatio: 1 }}>
			<Image
				source={source}
				style={{ width: "100%", height: "100%", borderRadius: 16 }}
				resizeMode="contain"
			/>
		</View>
	)
}
