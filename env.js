// env.js
const jsdom = require("jsdom");
const { JSDOM, ResourceLoader, VirtualConsole } = jsdom;
const { createCanvas } = require('canvas');

// 1x1 透明像素
const EMPTY_IMAGE_BUFFER = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", "base64");

class SmartResourceLoader extends ResourceLoader {
    fetch(url, options) {
        if (options.element && options.element.tagName === 'IMG' || url.includes('.ico') || url.includes('.png')) {
            return Promise.resolve(EMPTY_IMAGE_BUFFER);
        }
        return Promise.resolve(Buffer.from(""));
    }
}

function initEnvironment(config) {
    const virtualConsole = new VirtualConsole();
    virtualConsole.sendTo(console, { omitJSDOMErrors: true });
    virtualConsole.on("jsdomError", (e) => {
        if (!e.message.includes('Could not load img') && !e.message.includes('ueboj')) {
            // console.error("⚠️ [JSDOM Internal]", e.message);
        }
    });

    // 注意：这里给 html 和 body 加上了 style，防止计算样式时报错
    const htmlContent = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8"></head><body style="margin:0; padding:0;"><div class="main-content" style="width: 1000px; height: 800px;"><div id="challenge-stage"></div></div></body></html>`;

    const dom = new JSDOM(htmlContent, {
        url: config.targetUrl,
        referrer: "https://www.google.com/",
        contentType: "text/html",
        includeNodeLocations: true,
        runScripts: "dangerously",
        resources: new SmartResourceLoader(),
        virtualConsole: virtualConsole,
        pretendToBeVisual: true
    });

    const win = dom.window;

    // ==========================================================
    // 🎨 核心修复：渲染与布局 (Layout & Rendering)
    // ==========================================================

    // 1. requestAnimationFrame (VM 的心跳)
    // JSDOM 没有这个，导致 VM 的主循环不转
    win.requestAnimationFrame = (callback) => {
        return setTimeout(() => callback(Date.now()), 16);
    };
    win.cancelAnimationFrame = (id) => clearTimeout(id);

    // 2. matchMedia (媒体查询检测)
    win.matchMedia = win.matchMedia || function (query) {
        return {
            matches: true, // 总是返回匹配
            media: query,
            onchange: null,
            addListener: () => {}, // 旧 API
            removeListener: () => {},
            addEventListener: () => {},
            removeEventListener: () => {},
            dispatchEvent: () => {},
        };
    };

    // 3. getBoundingClientRect (几何测量)
    // 这是最关键的！如果返回全0，VM 会认为被隐藏了
    win.HTMLElement.prototype.getBoundingClientRect = function () {
        // 简单模拟：每个元素都有 100x100 的大小，位置不重叠
        return {
            x: 0, y: 0,
            width: 100, height: 100,
            top: 0, left: 0, right: 100, bottom: 100,
            toJSON: () => {}
        };
    };
    win.HTMLElement.prototype.getClientRects = function () {
        return [{ x: 0, y: 0, width: 100, height: 100, top: 0, left: 0, right: 100, bottom: 100 }];
    };
    // 针对 Range 对象的支持
    win.document.createRange = () => ({
        setStart: () => {}, setEnd: () => {},
        commonAncestorContainer: { nodeName: "BODY", ownerDocument: win.document },
        getBoundingClientRect: () => ({ x: 0, y: 0, width: 0, height: 0, top: 0, bottom: 0, left: 0, right: 0 }),
        getClientRects: () => []
    });

    // 4. IntersectionObserver (可见性观察器)
    win.IntersectionObserver = class {
        constructor(callback) { this.callback = callback; }
        observe(element) {
            // 立即告诉 VM：这个元素是可见的！
            this.callback([{
                isIntersecting: true,
                target: element,
                intersectionRatio: 1,
                boundingClientRect: element.getBoundingClientRect(),
                intersectionRect: element.getBoundingClientRect(),
                rootBounds: element.getBoundingClientRect(),
                time: Date.now()
            }]);
        }
        unobserve() {}
        disconnect() {}
    };

    // 5. ResizeObserver (尺寸变化观察器)
    win.ResizeObserver = class {
        constructor(callback) { this.callback = callback; }
        observe(element) {
            this.callback([{ target: element, contentRect: element.getBoundingClientRect() }]);
        }
        unobserve() {}
        disconnect() {}
    };

    // ==========================================================
    // 🧬 其他高仿真环境 (保持之前的 Chrome 模拟)
    // ==========================================================

    class VisualViewport extends win.EventTarget {
        constructor() { super(); this.width = 1920; this.height = 969; this.scale = 1; }
    }
    win.visualViewport = new VisualViewport();

    win.chrome = {
        app: { isInstalled: false, InstallState: { DISABLED: "disabled", INSTALLED: "installed", NOT_INSTALLED: "not_installed" }, RunningState: { CANNOT_RUN: "cannot_run", READY_TO_RUN: "ready_to_run", RUNNING: "running" } },
        runtime: { OnInstalledReason: {}, OnRestartRequiredReason: {}, PlatformArch: {}, PlatformNaclArch: {}, PlatformOs: {}, RequestUpdateCheckStatus: {} },
        loadTimes: () => ({}), csi: () => ({}),
    };

    const navProps = {
        userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        appVersion: "5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        vendor: "Google Inc.",
        product: "Gecko", productSub: "20030107",
        plugins: [{ name: "PDF Viewer", filename: "internal-pdf-viewer", length: 1 }],
        mimeTypes: { length: 0 }, webdriver: false,
        languages: ["zh-CN", "zh"], language: "zh-CN",
        platform: "MacIntel", hardwareConcurrency: 8, deviceMemory: 8, maxTouchPoints: 0,
        pdfViewerEnabled: true,
        connection: { onchange: null, effectiveType: "4g", rtt: 50, downlink: 10, saveData: false }
    };
    // 简单的原型链处理
    Object.setPrototypeOf(navProps.plugins, Array.prototype);

    for (const key in navProps) {
        Object.defineProperty(win.navigator, key, { get: () => navProps[key], enumerable: true, configurable: true });
    }

    Object.defineProperties(win.screen, {
        width: { value: 1920 }, height: { value: 1080 },
        availWidth: { value: 1920 }, availHeight: { value: 1040 },
        colorDepth: { value: 24 }, pixelDepth: { value: 24 }
    });
    win.devicePixelRatio = 2;

    if (win.HTMLCanvasElement) {
        win.HTMLCanvasElement.prototype.getContext = (function(origFn) {
            return function(type) {
                if (type === '2d') return createCanvas(300, 150).getContext('2d');
                if (type.includes('webgl')) {
                    const ctx = createCanvas(300, 150).getContext('2d');
                    ctx.getExtension = () => ({ UNMASKED_VENDOR_WEBGL: 0x9245, UNMASKED_RENDERER_WEBGL: 0x9246 });
                    ctx.getParameter = (p) => p === 0x9245 ? "Google Inc. (Apple)" : "ANGLE (Apple, Apple M1 Pro, OpenGL 4.1)";
                    return ctx;
                }
                return origFn.apply(this, arguments);
            };
        })(win.HTMLCanvasElement.prototype.getContext);
        win.HTMLCanvasElement.prototype.toDataURL = () => "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
    }

    if (!win.document.cookie) win.document.cookie = "cf_clearance=; path=/";

    return dom;
}

module.exports = { initEnvironment };