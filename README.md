# TikTok Reverse Engineering

HTTPS interception and SSL certificate pinning bypass for TikTok Android app.

## Goal

Intercept TikTok HTTPS traffic through a MitM proxy (mitmproxy, Burp, etc.) to analyze API endpoints and signatures.

## Tested Version

- TikTok Android: `com.zhiliaoapp.musically`
- Frida: 17.4.1
- Android: x86_64 emulator

## Requirements

- Rooted Android device/emulator with ADB access
- Frida installed (`pip install frida-tools`)
- MitM proxy (mitmproxy, Burp Suite, etc.)
- [httptoolkit/frida-interception-and-unpinning](https://github.com/httptoolkit/frida-interception-and-unpinning)

## Setup

1. Clone dependencies:
```bash
gh repo clone httptoolkit/frida-interception-and-unpinning
```

2. Configure proxy:
```bash
cd frida-scripts
cp config.template.js config.js
# Edit config.js: add your MitM proxy CA cert and IP/port
```

3. Start interception:
```bash
./start-interception.sh
```

## How It Works

### SSL/TLS Bypass

**ssl-ultra-bypass.js** - Replaces SSL verification callbacks with always-OK callbacks
- Hooks `SSL_CTX_set_custom_verify` and `SSL_set_custom_verify` in libssl.so
- When TikTok tries to set verification callbacks, replaces them with a NativeCallback returning `SSL_VERIFY_OK`
- Critical: Not just disabling verification, but replacing the actual callback function

### Certificate Pinning Bypass

**okhttp-cert-pinner-bypass.js** - Direct OkHttp CertificatePinner bypass
- TikTok uses `com.android.okhttp` (OkHttp v2)
- Hooks `CertificatePinner.check(String, List)` and `check(String, Certificate[])`
- Skips certificate pinning validation entirely

### Additional Bypasses

From [httptoolkit/frida-interception-and-unpinning](https://github.com/httptoolkit/frida-interception-and-unpinning):
- TCP connection redirection (native-connect-hook.js)
- Android proxy configuration override
- System certificate injection
- Root detection bypass
- General certificate unpinning

## Assumptions

- Android emulator/device is rooted
- ADB connection is working
- MitM proxy CA certificate is trusted by the system (injected by scripts)
- Target app is `com.zhiliaoapp.musically`

## Limitations

- May break on TikTok updates (new SSL/pinning implementations)
- Requires Frida to be running throughout the session
- Some connections may fail if using non-HTTP protocols

## Legal

For authorized security research, penetration testing, and educational purposes only.

## License

- Custom scripts (ssl-ultra-bypass.js, okhttp-cert-pinner-bypass.js): MIT
- Base scripts from httptoolkit: AGPL-3.0-or-later
