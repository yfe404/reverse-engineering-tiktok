/**
 * Ultra-aggressive SSL/TLS bypass that hooks the verification callback itself
 */

console.log("\n[*] Installing ULTRA-aggressive SSL bypass...\n");

const sslModules = ['libssl.so', 'libjavacrypto.so'];

sslModules.forEach(moduleName => {
    try {
        const module = Process.getModuleByName(moduleName);
        console.log(`[*] Ultra-hooking ${moduleName}`);

        // Hook the verification callback registration and replace with our own that always returns OK
        const SSL_CTX_set_custom_verify = module.getExportByName('SSL_CTX_set_custom_verify');
        if (SSL_CTX_set_custom_verify) {
            const alwaysOkCallback = new NativeCallback(function(ssl, out_alert) {
                if (DEBUG_MODE) {
                    console.log('[*] Custom verify callback -> returning SSL_VERIFY_OK');
                }
                return 0; // SSL_VERIFY_OK
            }, 'int', ['pointer', 'pointer']);

            Interceptor.replace(SSL_CTX_set_custom_verify, new NativeCallback(function(ctx, mode, callback) {
                if (DEBUG_MODE) {
                    console.log('[*] SSL_CTX_set_custom_verify -> replacing with always-OK callback');
                }
                // Call original but with OUR callback that always returns OK
                const original = new NativeFunction(SSL_CTX_set_custom_verify, 'void', ['pointer', 'int', 'pointer']);
                original(ctx, mode, alwaysOkCallback);
            }, 'void', ['pointer', 'int', 'pointer']));
            console.log(`[+] Ultra-hooked SSL_CTX_set_custom_verify in ${moduleName}`);
        }

        // Same for per-SSL verification
        const SSL_set_custom_verify = module.getExportByName('SSL_set_custom_verify');
        if (SSL_set_custom_verify) {
            const alwaysOkCallback = new NativeCallback(function(ssl, out_alert) {
                if (DEBUG_MODE) {
                    console.log('[*] Custom verify callback -> returning SSL_VERIFY_OK');
                }
                return 0; // SSL_VERIFY_OK
            }, 'int', ['pointer', 'pointer']);

            Interceptor.replace(SSL_set_custom_verify, new NativeCallback(function(ssl, mode, callback) {
                if (DEBUG_MODE) {
                    console.log('[*] SSL_set_custom_verify -> replacing with always-OK callback');
                }
                // Call original but with OUR callback that always returns OK
                const original = new NativeFunction(SSL_set_custom_verify, 'void', ['pointer', 'int', 'pointer']);
                original(ssl, mode, alwaysOkCallback);
            }, 'void', ['pointer', 'int', 'pointer']));
            console.log(`[+] Ultra-hooked SSL_set_custom_verify in ${moduleName}`);
        }

        // Also hook SSL_get_verify_result to always return OK
        const SSL_get_verify_result = module.getExportByName('SSL_get_verify_result');
        if (SSL_get_verify_result) {
            Interceptor.replace(SSL_get_verify_result, new NativeCallback(function(ssl) {
                if (DEBUG_MODE) {
                    console.log('[*] SSL_get_verify_result -> X509_V_OK');
                }
                return 0; // X509_V_OK
            }, 'long', ['pointer']));
            console.log(`[+] Ultra-hooked SSL_get_verify_result in ${moduleName}`);
        }

    } catch (e) {
        console.log(`[ ] ${moduleName} not found: ${e.message}`);
    }
});

console.log("\n[*] ULTRA-aggressive SSL bypass complete!\n");
