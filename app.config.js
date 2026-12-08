module.exports = {
  expo: {
    name: "Connetti Açaí",
    slug: "connetti-acai-pwa",
    version: "1.0.0",
    userInterfaceStyle: "light",
    platforms: ["web"],
    icon: "./assets/images/icon.png",
    web: {
      bundler: "metro",
      output: "single",
      favicon: "./assets/images/icon.png",
    },
    plugins: ["expo-router"],
  },
}
