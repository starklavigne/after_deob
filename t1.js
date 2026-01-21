const jsdom = require("jsdom");
const { JSDOM } = jsdom;

// 1. 创建基础 DOM 环境
const dom = new JSDOM(`<!DOCTYPE html><p>Hello world</p>`, {
    url: "https://www.sciencedirect.com/", // 必须设为目标网站 URL，否则 location 校验会挂
    referrer: "https://www.sciencedirect.com/",
    contentType: "text/html",
    includeNodeLocations: true,
    runScripts: "dangerously" // 允许执行 JS
});

// 2. 将 DOM 对象挂载到全局
global.window = dom.window;
global.document = dom.window.document;
global.navigator = dom.window.navigator;
global.location = dom.window.location;
global.screen = dom.window.screen;

// 3. 引入 Canvas (模拟指纹)
const { createCanvas } = require('canvas');
global.HTMLCanvasElement = dom.window.HTMLCanvasElement;
// 这是一个常见的 Hook 点，防止 Canvas 报错，或者固定 Canvas 指纹
dom.window.HTMLCanvasElement.prototype.getContext = function (type) {
    return createCanvas(300, 150).getContext(type);
};