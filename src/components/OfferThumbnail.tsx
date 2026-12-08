import { Image, type ImageSourcePropType, View } from "react-native"

export function OfferThumbnail({ source }: { source: ImageSourcePropType }) {
	return (
		<View style={{ alignSelf: "flex-start", width: "23.25%", maxWidth: 112, aspectRatio: 1 }}>
			<Image
				source={source}
				style={{ width: "100%", height: "100%", borderRadius: 16 }}
				resizeMode="contain"
			/>
		</View>
	)
}
