#!/usr/bin/env bash
# Confere o APK: existe, abre como zip, traz o jogo lá dentro e não pede rede.
#
#   npm run apk:verificar            # usa android/app/build/outputs/apk/debug/app-debug.apk
#   npm run apk:verificar -- caminho/para.apk
set -euo pipefail

APK="${1:-android/app/build/outputs/apk/debug/app-debug.apk}"
[ -f "$APK" ] || { echo "Não encontro o APK em $APK"; exit 1; }

echo "APK: $APK ($(du -h "$APK" | cut -f1))"

# O jogo empacotado: o index e as imagens têm de estar dentro do APK.
unzip -l "$APK" | grep -q 'assets/public/index.html' \
  || { echo "Falta o assets/public/index.html: o jogo não foi copiado."; exit 1; }
IMAGENS=$(unzip -l "$APK" | grep -c 'assets/public/assets/.*\.jpg' || true)
echo "Imagens dentro do APK: $IMAGENS"
[ "$IMAGENS" -ge 40 ] || { echo "Faltam imagens das histórias no APK."; exit 1; }

# Permissões: com o aapt2 à mão, confirma que não há nenhuma de rede.
AAPT2=$(ls "${ANDROID_HOME:-/usr/lib/android-sdk}"/build-tools/*/aapt2 2>/dev/null | tail -1 || true)
if [ -n "${AAPT2:-}" ]; then
  PERMISSOES=$("$AAPT2" dump permissions "$APK" || true)
  echo "$PERMISSOES"
  if echo "$PERMISSOES" | grep -Eqi 'INTERNET|ACCESS_NETWORK_STATE|ACCESS_LOCAL_NETWORK'; then
    echo "O APK pede permissões de rede: o jogo tem de ser 100% offline."
    exit 1
  fi
  echo "Sem permissões de rede."
else
  echo "Sem aapt2: saltou a verificação de permissões (corre no GitHub Actions)."
fi

sha256sum "$APK" | tee "$APK.sha256"
