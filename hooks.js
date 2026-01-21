// hooks.js
const { Event, MouseEvent, KeyboardEvent } = require("jsdom").JSDOM;

function waitForSelector(doc, selector, timeout = 5000) {
    return new Promise((resolve) => {
        const start = Date.now();
        const timer = setInterval(() => {
            const el = doc.querySelector(selector);
            if (el) {
                clearInterval(timer);
                resolve(el);
            }
            if (Date.now() - start > timeout) {
                clearInterval(timer);
                resolve(null);
            }
        }, 200);
    });
}

async function simulateUserInteraction(win) {
    console.log("🤖 [Auto-Bot] Monitoring DOM...");
    const doc = win.document;

    // 1. 等待按钮出现 (最多 8秒)
    const targetSelector = '.ctp-button, #ie-container, label.ctp-checkbox-label';
    let target = await waitForSelector(doc, targetSelector, 8000);

    // 2. 深度诊断：如果没找到按钮，看看有没有错误信息
    console.log("\n--- [DOM Diagnosis] ---");
    if (target) {
        console.log(`✅ Target Found: ${target.tagName}#${target.id}.${target.className}`);
    } else {
        console.warn("❌ No Interactive Button Found.");

        // [新增] 检查错误提示
        const errorText = doc.querySelector('#challenge-error-text');
        if (errorText) {
            console.error(`🚨 [CF Error Hidden in DOM]: "${errorText.textContent.trim()}"`);
            console.error("   -> 这通常意味着参数过期或环境被识别。");
        } else if (doc.querySelector('.lds-ring')) {
            console.warn("⏳ [Stuck in Loading]: 页面一直在转圈，服务器没有返回下一步指令。");
        }

        // 打印部分 HTML 供分析
        console.log("📄 Body Preview:", doc.body.innerHTML.trim().slice(0, 300) + "...");
        target = doc.body; // 降级处理
    }
    console.log("-----------------------\n");

    // 3. 执行点击
    const move = new win.MouseEvent('mousemove', {
        view: win, bubbles: true, clientX: 150, clientY: 150
    });
    doc.dispatchEvent(move);
    await new Promise(r => setTimeout(r, 200));

    ['mousedown', 'mouseup', 'click'].forEach(type => {
        const evt = new win.MouseEvent(type, {
            view: win, bubbles: true, cancelable: true,
            clientX: 200, clientY: 300
        });
        target.dispatchEvent(evt);
    });

    console.log("👉 Interaction simulated.");
}

function applyHooks(win) {
    return new Promise((resolve, reject) => {
        // --- 简单的防爆 Hook ---
        const originalAddEL = win.EventTarget.prototype.addEventListener;
        win.EventTarget.prototype.addEventListener = function(type, listener) {
            try { return originalAddEL.apply(this, arguments); } catch (e) {}
        };

        const originalToString = win.Function.prototype.toString;
        win.Function.prototype.toString = function() {
            const name = this.name || '';
            if (this === win.XMLHttpRequest.prototype.open ||
                this === win.XMLHttpRequest.prototype.send ||
                this === win.setTimeout) {
                return `function ${name}() { [native code] }`;
            }
            return originalToString.apply(this, arguments);
        };

        // --- XHR 捕获 ---
        const originalOpen = win.XMLHttpRequest.prototype.open;
        const originalSend = win.XMLHttpRequest.prototype.send;

        win.XMLHttpRequest.prototype.open = function(method, url) {
            this._url = url;
            return originalOpen.apply(this, arguments);
        };

        win.XMLHttpRequest.prototype.send = function(data) {
            if (this._url && this._url.includes('challenge-platform')) {
                console.log("\n>>> ✅ 成功捕获 Payload! <<<");
                resolve({ url: this._url, payload: data });
                return;
            }
            return originalSend.apply(this, arguments);
        };

        setTimeout(() => reject(new Error("Global Timeout: 20s")), 20000);
    });
}

module.exports = { applyHooks, simulateUserInteraction };