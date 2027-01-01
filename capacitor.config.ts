import type { CapacitorConfig } from "@capacitor/cli";
// appId: identificador provisional. Cámbialo ANTES de subir la app a las tiendas; después ya no se puede.
const config: CapacitorConfig = {
  appId: "app.kinova.atlas", appName: "Kinova", webDir: "dist", backgroundColor: "#E6EDF2",
  plugins: { SplashScreen: { launchAutoHide: false, backgroundColor: "#E6EDF2" } },
};
export default config;
