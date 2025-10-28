#!/bin/bash
# TikTok HTTPS Interception with Frida
# Requires: frida-interception-and-unpinning base scripts

HTTPTOOLKIT_SCRIPTS="../frida-interception-and-unpinning"

if [ ! -d "$HTTPTOOLKIT_SCRIPTS" ]; then
    echo "[!] Error: httptoolkit/frida-interception-and-unpinning not found"
    echo "[!] Clone it: gh repo clone httptoolkit/frida-interception-and-unpinning"
    exit 1
fi

if [ ! -f "./config.js" ]; then
    echo "[!] Error: config.js not found"
    echo "[!] Copy config.template.js to config.js and fill in your values"
    exit 1
fi

echo "[*] Starting TikTok with HTTPS interception..."
echo ""

# Stop TikTok if running
adb shell am force-stop com.zhiliaoapp.musically
sleep 1

# Start Frida with all necessary scripts
frida -U \
    -l ./config.js \
    -l ./ssl-ultra-bypass.js \
    -l ./okhttp-cert-pinner-bypass.js \
    -l $HTTPTOOLKIT_SCRIPTS/native-connect-hook.js \
    -l $HTTPTOOLKIT_SCRIPTS/android/android-proxy-override.js \
    -l $HTTPTOOLKIT_SCRIPTS/android/android-system-certificate-injection.js \
    -l $HTTPTOOLKIT_SCRIPTS/android/android-certificate-unpinning.js \
    -l $HTTPTOOLKIT_SCRIPTS/android/android-certificate-unpinning-fallback.js \
    -l $HTTPTOOLKIT_SCRIPTS/android/android-disable-root-detection.js \
    -f com.zhiliaoapp.musically
