#!/bin/bash
# Kullanim: ./paketle.sh   (Node 22+ gerekir) -> cikti/ klasorune Mac ve Windows paketleri
set -e; cd "$(dirname "$0")"; V=45.8.2; rm -rf cikti; mkdir cikti
for h in "darwin arm64 Mac-Apple" "darwin x64 Mac-Intel" "win32 x64 Windows"; do set -- $h
  I=ikon/agac.icns; [ $1 = win32 ] && I=ikon/agac.ico
  npx --yes @electron/packager@20.3.1 src "Yilbasi Agaci" --platform=$1 --arch=$2 --electron-version=$V --icon=$I --app-bundle-id=com.canberk.yilbasiagaci --extend-info=ikon/ek.plist --out=cikti --overwrite >/dev/null
  D="cikti/Yilbasi Agaci-$1-$2"
  if [ $1 = darwin ]; then A="$D/Yilbasi Agaci.app"
    if command -v codesign >/dev/null; then codesign --force --deep -s - "$A"; else "${RCODESIGN:-rcodesign}" sign "$A" >/dev/null 2>&1; fi
    (cd "$D" && zip -qry9 "../Yilbasi-Agaci-$3.zip" "Yilbasi Agaci.app")
  else mv "$D" "cikti/Yilbasi Agaci"; (cd cikti && zip -qr9 "Yilbasi-Agaci-$3.zip" "Yilbasi Agaci"); fi
done
