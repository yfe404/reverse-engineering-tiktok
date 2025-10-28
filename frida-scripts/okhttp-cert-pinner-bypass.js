/**
 * Direct OkHttp CertificatePinner bypass for TikTok
 * This hooks the check() methods directly to bypass certificate pinning
 */

if (Java.available) {
    Java.perform(() => {
        console.log("\n[*] Installing direct CertificatePinner bypass...\n");

        try {
            // Hook com.android.okhttp.CertificatePinner
            const CertificatePinner = Java.use('com.android.okhttp.CertificatePinner');

            // Hook check(String, List) method
            try {
                CertificatePinner.check.overload('java.lang.String', 'java.util.List').implementation = function(hostname, peerCertificates) {
                    if (DEBUG_MODE) {
                        console.log(`[*] CertificatePinner.check(String, List) bypassed for: ${hostname}`);
                    }
                    // Do nothing - skip the pinning check
                };
                console.log("[+] Hooked CertificatePinner.check(String, List)");
            } catch (e) {
                console.log(`[ ] CertificatePinner.check(String, List) not found: ${e}`);
            }

            // Hook check(String, Certificate[]) method
            try {
                CertificatePinner.check.overload('java.lang.String', '[Ljava.security.cert.Certificate;').implementation = function(hostname, peerCertificates) {
                    if (DEBUG_MODE) {
                        console.log(`[*] CertificatePinner.check(String, Certificate[]) bypassed for: ${hostname}`);
                    }
                    // Do nothing - skip the pinning check
                };
                console.log("[+] Hooked CertificatePinner.check(String, Certificate[])");
            } catch (e) {
                console.log(`[ ] CertificatePinner.check(String, Certificate[]) not found: ${e}`);
            }

            console.log("\n[*] Direct CertificatePinner bypass complete!\n");

        } catch (e) {
            console.log(`[-] Failed to hook CertificatePinner: ${e}`);
        }
    });
} else {
    console.log("[-] Java is not available!");
}
