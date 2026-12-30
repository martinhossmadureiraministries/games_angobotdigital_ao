import type { CapacitorConfig } from '@capacitor/cli'

/**
 * Configuração da versão Android (APK).
 *
 * O jogo não usa a rede para nada: as imagens, os tipos de letra e o código vão
 * todos dentro do APK. O Capacitor serve o `https://localhost` a partir dos
 * ficheiros empacotados (`WebViewLocalServer`) e o AndroidManifest não pede
 * permissão de internet — ver `android/app/src/main/AndroidManifest.xml`.
 */
const config: CapacitorConfig = {
  appId: 'ao.angobot.biblico',
  appName: 'Caça-Palavras Bíblico',
  webDir: 'dist',
  android: {
    backgroundColor: '#f7e2b5',
    allowMixedContent: false,
    webContentsDebuggingEnabled: false,
  },
}

export default config
