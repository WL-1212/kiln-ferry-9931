# 窑口摆渡 · 逐文件制作记录

本题由 WL-Studio 为本单独立制作，窑业体验馆及委托背景为虚构。题目取材于实际开发中的载物跳跃、离散落点和移动平台判定。题面、图形、程序、测试和验收表主要使用 Codex 生成并迭代，在本地完成运行核验。 下表说明各文件的形成方式。授权及用途边界见 [RIGHTS.md](RIGHTS.md)。

| 文件 | 用途 | 制作与来源 |
| --- | --- | --- |
| [README.md](README.md) | 运行、交互和复核入口 | 按最终目录、按键和操作实测撰写 |
| [REQUEST.md](REQUEST.md) | 产品题面 | 把载物跳程、离散落点和移动平台回放拆成三轮委托 |
| [serve.mjs](serve.mjs) | 本机预览 | 使用 Node.js 内置 HTTP 模块实现本地预览，只提供游戏和图册资源 |
| [RUBRIC.md](RUBRIC.md) | 人工验收和数字核算 | 从需求、闭式公式与独立轨迹表编写 |
| [ACCEPTANCE.json](ACCEPTANCE.json) | 验收索引 | 将逐项检查与测试名称配对 |
| [SOURCES.md](SOURCES.md) | 来源索引 | 对照实际交付树逐项登记 |
| [RIGHTS.md](RIGHTS.md) | 授权说明 | 根据本单约定界定原创材料范围 |
| [SHA256SUMS.txt](SHA256SUMS.txt) | 完整性信息 | 对交付文件逐字节计算 SHA-256，排除摘要表自身 |
| [starter/index.html](starter/index.html) | 输入图册 | 自行编写的静态图稿入口，不导入游戏 |
| [starter/sheet.css](starter/sheet.css) | 图册样式 | 自行设定排版、颜色、间距与键盘焦点 |
| [starter/layout.svg](starter/layout.svg) | 场景和道具输入 | 以 SVG 线段、路径、渐变和网格绘制工作图，独立于参考运行代码 |
| [starter/seal.svg](starter/seal.svg) | 窑火与盏图章 | 以本题 SVG 路径构成章形与火焰图案 |
| [starter/route.json](starter/route.json) | 几何和物理输入 | 为跳程、车位、开闭边界和两次转运独立设计的参数 |
| [starter/takes.json](starter/takes.json) | 压缩的键位样本 | 为通关、失足、上车和临界落空编排的合成操作 |
| [reference/index.html](reference/index.html) | 游戏入口 | 使用 HTML 定义页面结构、输入说明和读屏区域 |
| [reference/kiln.css](reference/kiln.css) | 视口样式 | 自制等比舞台、留边、按钮焦点与高对比配色 |
| [reference/ink.mjs](reference/ink.mjs) | 矢量绘图 | 通过 Canvas 2D 函数生成形状、文字、配色和确定性图案 |
| [reference/valley.mjs](reference/valley.mjs) | 山城远景 | 用程序路径和参数绘制烟囱、云、拱桥、窑场与地形 |
| [reference/stage.mjs](reference/stage.mjs) | 游戏舞台 | 按本题参数和色板绘制青釉面、火光、黄铜车、柜台与装饰 |
| [reference/potter.mjs](reference/potter.mjs) | 窑工和道具 | 脚底锚定的分部动作、手臂、发髻、红巾和两种杯纹均由代码现绘 |
| [reference/inlay.mjs](reference/inlay.mjs) | 信息层 | 以程序绘制刻度条、印记、图标、提示和交接画面 |
| [reference/paint.mjs](reference/paint.mjs) | 画面合成 | 自行编写分层缓存、帧间插值、纸纹与落点反馈 |
| [reference/directions.mjs](reference/directions.mjs) | 指引和读数 | 由实际地面、朝向、相位和试跳结果生成提示 |
| [reference/sim.mjs](reference/sim.mjs) | 物理和关卡 | 根据本题从头编写固定步、单向台碰撞、载物、试跳尺、交件与复位 |
| [reference/time.mjs](reference/time.mjs) | 时钟与回放 | 通过 JavaScript 累积时间步并展开键位片段 |
| [reference/session.mjs](reference/session.mjs) | 交互控制 | 自行实现输入边沿、暂停与正式进度隔离 |
| [reference/play.mjs](reference/play.mjs) | 浏览器运行 | 原生事件、可聚焦按钮、无障碍状态与动画循环 |
| [reference/sound.mjs](reference/sound.mjs) | 即时动作音效 | 按动作合成衰减的短音，无音乐、采样或录音 |
| [tests/controls.test.mjs](tests/controls.test.mjs) | 交互测试 | 逐步测量几何、键位与暂停及示范隔离 |
| [tests/journey.test.mjs](tests/journey.test.mjs) | 流程测试 | 使用本题操作表检查送达、复位与七组刷新节奏 |
| [tests/motion.test.mjs](tests/motion.test.mjs) | 落点测试 | 以列出的车心表和独立公式核对 4,800 组操作和半宽变化 |
| [tests/preview.test.mjs](tests/preview.test.mjs) | 本机服务测试 | 独立临时端口逐文件核对静态响应、类型和访问范围 |
| [tests/material.test.mjs](tests/material.test.mjs) | 清点测试 | 比对完整目录、来源声明、题面独立性与验收编号 |
| [evidence/VERIFY.md](evidence/VERIFY.md) | 运行记录 | 本题的复核方法、本机终端原始输出和浏览器实测说明 |
| [evidence/bud.png](evidence/bud.png) | 东窑取物前 | clean 输入 47 步，桃花盏在台面 |
| [evidence/hold.png](evidence/hold.png) | 候车信号 | clean 输入 77 步，手持桃花盏与金灯 |
| [evidence/flying.png](evidence/flying.png) | 反向转运 | clean 输入 216 步，西窑载物向左跳 |
| [evidence/scale.png](evidence/scale.png) | 校准上车 | 起跳相位 5，车半宽 6，穿越步停帧 |
| [evidence/edge.png](evidence/edge.png) | 校准落空 | 起跳相位 6，车半宽 6，脚点恰在右沿 |
| [evidence/fallen.png](evidence/fallen.png) | 真实失败分支 | miss 输入 79 步，跌落计一次，等待恢复 |
| [evidence/complete.png](evidence/complete.png) | 终局 | clean 输入 259 步，游戏用步 257，双件送达 |

所有 PNG 均取自本题的浏览器 Canvas 画面，固定回放输入后导出，不包含浏览器地址栏、个人桌面、生产数据或他人素材。输入步数从第一个动作算起，包含两次切段确认，和计分面板用步的差异见验收表。

未打包外购、第三方开源素材、字体、录音或现成项目。Node.js、JavaScript、Canvas 2D、Web Audio 与 CSS 系统字体为运行环境能力，未随目录再分发。

技术记录见 [evidence/VERIFY.md](evidence/VERIFY.md)。运行检查完成后，仅更新本来源清单、使用范围说明和文件摘要。程序、素材、参数、测试用例、浏览器截图与原始输出均未改动。
