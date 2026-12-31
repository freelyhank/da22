# Nightfalls Protocol 官网

这是可单独复制、运行和发布的英文官网。所有页面、字体、图片、配乐、预告片和字幕都在本目录。官网只通过普通外链打开游戏和 X，不连接游戏 API、数据库或钱包。

## 快速更换链接

开发时编辑 [public/site-config.json](public/site-config.json)。以下为格式示例，实际入口以该文件为准。发布前请核实两个目标地址。

```json
{
  "gameUrl": "https://game.nightfalls.site/",
  "twitterUrl": "https://x.com/nightfalls_pro"
}
```

- `gameUrl` 是完整的游戏网址。导航栏、首屏和页尾的 **Play now** 共用这个值。
- `twitterUrl` 是 X 个人主页的完整网址，支持 `x.com` 和 `twitter.com`。页首和页尾共用它，页尾的账号名由网址自动生成。

网站每次打开都重新请求同目录的 `site-config.json`。**已经部署时，直接替换服务器上与 `index.html` 同级的这份 JSON，刷新页面即可，无需重新构建。** 同步修改源文件，避免下次发布覆盖。使用 CDN 时，给这个文件设置不缓存，或在修改后刷新缓存。文件内容公开可读，请勿放入密钥。

## 本地预览和构建

进入本目录，使用 Node.js 20.19 以上的 20.x 或 22.12 及以上版本。开发环境使用 Node.js 24.14.0 和 npm 11.9.0。

```powershell
npm ci
npm run dev
```

在浏览器打开终端显示的地址，默认是 [本机预览](http://127.0.0.1:5173/)。按 Ctrl+C 停止。通过 HTTP 或 HTTPS 访问，直接双击 HTML 文件无法正常请求配置。

```powershell
npm run build
npm run preview
```

将 `dist/` 内的文件按原结构发布到静态站点的根目录或子目录。服务器应能按文件名提供 JSON、WebP、WOFF2、MP3、MP4 和 WebVTT 文件。预告片需要正常的媒体类型和字节范围请求才能拖动播放进度。只在部署服务器上提供 `dist/` 的内容即可，无需 Node.js。

## 内容和依赖

- [src/content.js](src/content.js) 集中保存英文文案、城市、玩法和问答。[index.html](index.html) 提供页面语言、标题与描述。
- `src/assets/` 是独立美术资源。首屏按方向选取横竖版原画。官网使用项目提供的环湾美术、10 秒环湾短片和原创配乐《Watchfires on the Ice》。音频默认关闭，点开预告片时暂停背景音乐。
- 尖塔徽标、翼章和 NIGHTFALLS 字标与游戏共用设计。首页和页眉按显示尺寸选择清晰度，地图接近视口时再加载地形和城市模型。网站可直接使用目录内的图片。如需重新绘制品牌素材，可在完整项目根目录运行 `python -B tools/panel_art.py --brand`，详见根目录 README。网站本身不执行该步骤。
- 字体在 `public/fonts/`，附 [Inter 许可](public/fonts/OFL-Inter.txt) 和 [Barlow 许可](public/fonts/OFL-Barlow.txt)。
- Vue 3.5.48 负责界面与交互。Vite 8.4.6 和 @vitejs/plugin-vue 6.1.2 用于开发与打包。playwright-core 1.66.1 只供浏览器回归使用。开发依赖与测试浏览器均不会被打包进网站。

## 验证

```powershell
npm test
npm run test:browser
```

第一条检查配置和异常输入。第二条先构建，再用已安装的 Chrome 在本机临时端口验证子目录部署、链接替换、键鼠导航、触控模拟、旋转、场景、预告片、字幕、音乐和问答。测试拦截外部地址，只核对打开的目标，不向第三方发请求。

需要复查其他浏览器时，在构建后执行以下命令。Edge 使用本机安装版。Firefox 和 WebKit 首次测试需要下载 Playwright 测试引擎，WebKit 测试不代表 Safari 真机验收。

```powershell
$env:SITE_BROWSER = 'msedge'
node tests/browser.js
node node_modules/playwright-core/cli.js install firefox webkit
$env:SITE_BROWSER = 'firefox'
node tests/browser.js
$env:SITE_BROWSER = 'webkit'
node tests/browser.js
Remove-Item Env:SITE_BROWSER
```

如需保留截图，运行前将 `SITE_SCREENSHOTS` 设为本机输出目录。桌面检查 1024 × 600、1366 × 768、1920 × 1080。模拟触控检查 320 × 568、360 × 800、390 × 844、412 × 915、568 × 320、844 × 390。
