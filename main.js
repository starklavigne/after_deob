// main.js
const fs = require('fs');
const config = require('./config');
const { initEnvironment } = require('./env');
const { applyHooks, simulateUserInteraction } = require('./hooks');

(async () => {
    try {
        console.log("1. Initializing Environment...");
        const dom = initEnvironment(config);
        const win = dom.window;

        console.log("2. Injecting Cloudflare Parameters...");
        // ⚠️ 再次提醒：请确保 config.js 里的参数是最新的，否则怎么修都没用
        win._cf_chl_opt = config.cfOption;

        console.log("3. Applying Hooks & Interceptors...");
        const capturePromise = applyHooks(win);

        console.log("4. Loading Stage 3 Script...");
        let scriptCode = fs.readFileSync('./stage3_stable.js', 'utf-8');

        // ============================================================
        // 🛡️ 补丁区域 (Patch Area)
        // ============================================================

        // [Patch 1] 修复 document 作用域屏蔽问题
        scriptCode = scriptCode.replace(
            /function\s*\([^\)]+/,
            (match) => match.replace(', document,', ', d_placeholder,')
        );

        // [Patch 2] 强力切断死循环 (增强版)
        // 之前的正则可能因为变量名变了而失效，我们现在用更宽泛的正则匹配结构
        // 目标：匹配类似 E = gl("challenge.supported_browsers", gh) 的结构
        const recursionPattern = /[a-zA-Z0-9_$]+\s*=\s*[a-zA-Z0-9_$]+\s*\(\s*["']challenge\.supported_browsers["']\s*,\s*[a-zA-Z0-9_$]+\s*\)\s*;/;

        if (recursionPattern.test(scriptCode)) {
            console.log("   -> [Patch] Detected recursion trigger. Neutralizing...");
            scriptCode = scriptCode.replace(
                recursionPattern,
                '/* REPLACED */ var E = "https://developers.cloudflare.com/browser-support";'
            );
        } else {
            console.warn("   ⚠️ [Warning] Recursion pattern NOT found. VM might crash.");
            // 备用方案：如果还没找到，可能是单引号/双引号的问题，或者混淆结构变了
            // 尝试直接替换字符串本身，破坏调用链
            scriptCode = scriptCode.replace(
                /"challenge\.supported_browsers"/g,
                '"disabled_recursion_key"'
            );
        }

        console.log("5. Executing VM...");
        // 捕获同步执行期间的 Stack Overflow
        try {
            win.eval(scriptCode);
        } catch (e) {
            console.error("   ❌ VM Crashed during eval:", e.message);
            // 如果这里崩了，说明还有其他地方死循环，需要看堆栈
            return;
        }

        // --- 手动触发加载 ---
        console.log("   -> Firing load events...");
        // 模拟更真实的加载时序
        setTimeout(() => win.document.dispatchEvent(new win.Event("DOMContentLoaded")), 10);
        setTimeout(() => win.dispatchEvent(new win.Event("load")), 50);

        // --- 启动智能交互 ---
        setTimeout(() => {
            simulateUserInteraction(win).catch(err => {
                console.error("   ❌ Interaction Error:", err.message);
            });
        }, 1500);

        console.log("6. Waiting for Payload Generation...");
        const result = await capturePromise;

        console.log("\n--- Final Result ---");
        console.log(JSON.stringify(result, null, 2));

    } catch (error) {
        // 过滤掉 JSDOM 内部的噪音堆栈
        const stackLines = (error.stack || '').split('\n')
            .filter(l => !l.includes('node_modules') && !l.includes('node:internal'));

        console.error("❌ Execution Failed:", error.message);
        if (stackLines.length > 0) {
            console.error("   Trace:", stackLines.join('\n'));
        }
    }
})();