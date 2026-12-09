---
slug: josh-comeau-css-reset
tag: ['CSS', '前端']
date: 2026-11-16
column: 技术研究
detail: '12 条声明，每条对应一个具体的浏览器怪癖或一段过时的技术常识。从 box-sizing 的 244px 溢出，到 macOS 次像素抗锯齿的十年公案，逐条拆开讲清为什么。'
---

> 本文精读自 Josh W. Comeau 的 [A Modern CSS Reset](https://www.joshwcomeau.com/css/custom-css-reset/)。原文首发于 2021-11-23，作者持续维护到 2026-06-03。这里是结构化重述加补充解读，不是逐字翻译；代码按作者的公共领域授权直接引用，文末有采用建议。

创建一个新项目，第一件事通常是往 `base.css` 里粘一段 reset rule。多数人粘完就十几年不再看它——Josh 说他以前用的就是 Eric Meyer 那份著名的 reset，而那份最后一次更新是十几年前，那之后 CSS 已经变了。

他这套自定义 reset 一共 12 条声明。数量少不是重点。重点是**每一条都能对应到一个具体的浏览器怪癖，或者一段已经过时的技术常识**。这不是一份"大家都这么写"的清单，而是一份"为什么"的清单。

## 先看清它不是什么

有个前提得先说，不然容易误解全文：

**它不是一个传统意义上的 reset。**

传统 reset 干两件事：抹平浏览器之间的差异，剥离所有默认样式。这两件它都不做。

抹平差异没必要了——现代浏览器在布局和间距上早就高度一致，基本忠实实现了规范。至于剥离所有默认样式，那更没必要：`<em>` 本来就该是斜体，把它干掉纯属自找麻烦。作者的说法是"我在此行使这一创作自由"。

它真正做的事只有一件：**把那些反直觉的、容易引发 bug 的、或者纯粹是历史遗留的默认值改掉，其余的你不用管。**

另外两条态度值得先记住，因为它们决定了你怎么用它：

- **它不做成 npm 包，作者也不想做成。** 原话是"你应该拥有你自己的 reset"——粘进项目，然后随项目一路调整，让它跟你一起长。
- **不要往已有代码库上套。** 这是作者的明确警告。改动基线样式会引入一类特别讨厌的问题：用户注意到了，你注意不到。真要迁移，先准备足够多的回归测试。

## 全部代码

```css
/*
  Josh's Custom CSS Reset
  https://www.joshwcomeau.com/css/custom-css-reset/
*/

*, *::before, *::after {
  box-sizing: border-box;
}

*:not(dialog) {
  margin: 0;
}

@media (prefers-reduced-motion: no-preference) {
  html {
    interpolate-size: allow-keywords;
  }
}

body {
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}

img, picture, video, canvas, svg {
  display: block;
  max-width: 100%;
}

input, button, textarea, select {
  font: inherit;
}

p, h1, h2, h3, h4, h5, h6 {
  overflow-wrap: break-word;
}

p {
  text-wrap: pretty;
}
h1, h2, h3, h4, h5, h6 {
  text-wrap: balance;
}

#root, #__next {
  isolation: isolate;
}
```

作者把这段代码释入了公共领域，无任何使用限制，保留原文链接只是礼貌。下面逐条拆。

## 1. box-sizing: border-box

这条没有争议，属于"不抄会亏"的那一类。

默认的 `content-box` 里，`width` 只指内容区。假设父容器宽 200px，子元素写 `width: 100%; padding: 20px; border: 2px solid`，浏览器会把内容盒解释成 200px，然后把 padding（左右各 20）和 border（左右各 2）**加在外面**。粉色框实际占 244px，硬挤进 200px 的父元素里，溢出 44px。

<svg viewBox="0 0 680 272" width="100%" role="img" xmlns="http://www.w3.org/2000/svg" style="max-width:100%;height:auto;"><title>content-box 与 border-box 的宽度计算差异</title><desc>父容器宽 200px 时，content-box 下子元素实占 244px 并溢出；border-box 下整个盒子 200px，内容区收窄到 156px。</desc><text x="50" y="44" font-family="inherit" font-size="13" font-weight="500" fill="var(--art-fg)">content-box · 浏览器默认</text><text x="390" y="44" font-family="inherit" font-size="13" font-weight="500" fill="var(--art-fg)">border-box · reset 之后</text><rect x="50" y="64" width="200" height="110" fill="rgba(127,127,127,0.10)"/><rect x="50" y="64" width="244" height="110" fill="rgba(239,68,68,0.12)" stroke="#ef4444" stroke-width="1.5"/><rect x="50" y="64" width="200" height="110" fill="none" stroke="var(--art-muted)" stroke-width="1" stroke-dasharray="4 3"/><text x="62" y="88" font-family="inherit" font-size="11" fill="var(--art-muted)">父容器 200px</text><text x="172" y="200" text-anchor="middle" font-family="inherit" font-size="12" fill="#ef4444">实占 244px</text><rect x="390" y="64" width="200" height="110" fill="none" stroke="var(--art-fg)" stroke-width="1.5"/><rect x="412" y="86" width="156" height="66" fill="rgba(99,102,241,0.14)" stroke="var(--art-accent)" stroke-width="1" stroke-dasharray="3 3"/><text x="490" y="119" text-anchor="middle" font-family="inherit" font-size="11" fill="var(--art-accent)">内容区 156px</text><text x="490" y="200" text-anchor="middle" font-family="inherit" font-size="12" fill="var(--art-muted)">父容器 200px</text><text x="40" y="232" font-family="inherit" font-size="12" fill="var(--art-muted)">百分比按内容盒解析，padding 与 border 加在外面，于是溢出父容器 44px。</text><text x="40" y="252" font-family="inherit" font-size="12" fill="var(--art-muted)">改成 border-box 后百分比按边框盒解析，盒子就是 200px，内容区自动让出 40+4。</text></svg>

改成 `border-box` 之后，`width: 100%` 的百分比基于边框盒计算：整个盒子 200px，内容区被压到 156px（200 − 40 − 4）。你写多少，它占多少，这才符合直觉。

用通配符 `*` 连同 `::before`、`::after` 一起覆盖，让它成为所有元素的默认行为。有个流传很广的说法是通配符选择器会拖慢样式计算——Josh 引了 Paul Irish 的文章说明**在这个场景下并不成立**，可以放心用。

顺带说一句网上常见的另一种写法：

```css
html { box-sizing: border-box; }
*, *:before, *:after { box-sizing: inherit; }
```

这在**迁移大型遗留项目**时有用，因为你可以在局部容器上改回 `content-box`，子树自动跟随。但从零开始的新项目用不上，为了简洁他没收进 reset。我同意——这条规则一旦写死，几乎没人会再改它。

## 2. margin 清零，但排除 dialog

很多标签自带 margin，这是为了让完全没有样式的 HTML 文档仍然可读：每个 `<p>` 上下有间距，段落之间自然分开。

但 Josh 的判断是：**margin 属于设计决策，不该由浏览器替你默认施加。** 你希望段落之间隔多少，应该由你的样式说，而不是继承一个 1990 年代为了纯文本可读性定的值。

这里有个例外值得注意，也是这条规则的最新改动：**`<dialog>` 被排除在外**（2025 年 12 月，由 Oriol 提醒）。因为 `<dialog>` 默认带 `margin: auto`，那是用来把对话框在视口里居中的——一个真正合理的默认值，干掉它反而要自己补回来。

## 3. interpolate-size: 让 height auto 可动画

这条针对一个非常具体的痛：手风琴组件的展开收起。

```css
.accordion {
  height: 0px;
  transition: height 300ms;
  overflow: hidden;
}
.accordion[data-state="open"] {
  height: auto;
}
```

`0px` 到 `auto` 之间没法做过渡——`auto` 不是一个可计算的数值。这个限制在 CSS 里存在了二十多年，绕过去的标准做法是用 JavaScript 测量子元素的 `scrollHeight`，再写回内联样式。这件事"出乎意料地难做好"：字体加载完高度会变、内容动态变化要重测、窗口 resize 要重算。除非你用久经考验的库（比如 Radix 的 Accordion），否则很难不引入微妙的 bug。

`interpolate-size` 把这件事拉回了 CSS 内部。开启后，绝对值可以和 `auto`、`fit-content` 这类尺寸关键字之间插值，上面那段代码直接就能动。

几个必须知道的边界：

- 放在 `@media (prefers-reduced-motion: no-preference)` 里，是对运动敏感的用户的基本尊重，不是可选项。
- 它是一个 **opt-in** 属性，默认关闭。原因是向后兼容——如果默认开启，大量现存网站的 `height: 0` 会突然开始播放它们从未设计过的动画。
- 作者写这段时（2025 年 3 月）**只有 Chrome 和 Edge 支持**。他的态度是：除非这个动画对体验至关重要，否则可以先用，降级（没有动画，直接跳变）在绝大多数场景下完全可以接受。
- 真有性能要求时，优先用 `transform: scale` 改变视觉尺寸，而不是 `height`。前者走合成层、有硬件加速，后者每帧都要重新布局。

## 4. line-height: 1.5

`line-height` 控制段落内的行间距。浏览器默认值大约是 **1.2**，各家略有出入。无单位数值是基于字号的倍数，作用类似 `em`：1.2 意味着每行比字号高 20%。

问题在于行距太紧时文字更难读，**对阅读障碍（dyslexia）人群尤其明显**。正文用 1.5 是长期形成的共识，所以设成默认值。

代价是标题行距会显得很松——大字号下的 1.5 是个很大的绝对距离。Josh 通常会单独给标题更小的 `line-height`，但具体给多少完全取决于设计，所以没写进 reset。这一点我认同：reset 该管的是一致性的东西，不是审美判断。

关于无障碍，有个流传很广的误读需要纠正，作者自己也在 2026 年 3 月修正过一次：

> WCAG 并不是要求正文 `line-height` 至少 1.5。

真正的条款是：**最终用户要能把行距调到 1.5，而布局不能崩。** 也就是说这测的是你的布局弹性，不是你的默认值。Josh 把 1.5 内建到站点，理由很实在——省掉用户自己去改浏览器设置的麻烦，也省掉他自己每次做无障碍检查时手动调大行距再核验的工序。

顺带一提，他还试过一种更"聪明"的写法，属于进阶实验：

```css
* { line-height: calc(1em + 0.5rem); }
```

用根字号做增量，这样大字号元素的相对行距会更紧凑。效果取决于场景，他没放进 reset。

## 5. -webkit-font-smoothing: antialiased

这条是全文最有意思的一条，因为它牵涉一场持续十年的技术公案。

背景：**macOS 上的浏览器默认使用次像素抗锯齿**（subpixel antialiasing），它利用每个物理像素内的红、绿、蓝三个子像素来渲染文字边缘，字符因此更锐利、对比度更高。这在 LCD 时代被视为可读性优势。

2012 年，有篇流传极广的文章叫《Stop "Fixing" Font Smoothing》，主张**不要**把它改成 `antialiased`，因为那会降低文字对比度，损害无障碍。

问题是：**那篇文章写于 2012 年。**

它早于高 DPI 视网膜屏的普及。如今像素密度高到肉眼分不出单个像素，子像素渲染那点精度红利基本消失了；现代显示面板的物理子像素排布也早已不是当年那种整齐的 RGB 竖条纹，算法假设的前提本身就不成立了。

更关键的一个事实：**2018 年发布的 macOS Mojave，Apple 在整个操作系统层面禁用了次像素抗锯齿。** 这是最强的证据——平台方自己认为它在现代硬件上弊大于利。

但最让人困惑的地方在这里：**macOS 上的 Chrome 和 Safari 至今仍默认开着次像素抗锯齿**，你得显式写 `-webkit-font-smoothing: antialiased` 才能关掉。系统已经放弃了这项技术，浏览器还在沿用。

还有一点要澄清，很多人以为这行全平台通用：**macOS 是唯一使用次像素抗锯齿的操作系统。** 这条规则对 Windows、Linux、Android、iOS 全都无影响。

所以这行的性质是"跟随平台已经做出的决定"。风险很低，但你要知道它在做什么，而不是当成咒语抄。

## 6. 媒体元素：display block 与 max-width

这里藏着两个独立的怪癖。

**第一个：图片被当作行内元素。** 这意味着它理论上应该像 `<em>`、`<strong>` 一样嵌在段落文字中间——但实际使用中，绝大多数图片是当作布局元素用的：段落、卡片、侧栏。

行内元素拿去当布局工具，就会出怪事。最经典的一个：**莫名其妙的 4px 间隙**。你在一个 `div` 里放一张图，图片下方总有一条说不出道理的空隙，查 margin、padding、border 都是 0，怎么都找不到来源。原因是浏览器按 `line-height` 给行内元素预留了基线以下的 descender 空间——那是留给字母 g、p、y 尾巴的位置，图片作为一个"坐在基线上的字符"，自然也占了这块地方。

`display: block` 一句话消掉整整一类怪问题。

**第二个：媒体元素不会自动收缩。** 大多数块级元素会自动适应父容器宽度，但 `<img>`、`<video>` 这类**替换元素**（replaced element）不遵守这套规则——一张 800×600 的原图放进 500px 宽的容器里，它依然是 800px 宽，然后溢出。`max-width: 100%` 把它按住。

这条有个必须提前知道的副作用：**它会阻止你有意为之的溢出。** 比如想做一张出血图：

```css
img.oversized {
  position: absolute;
  width: 120%;
  left: -10%;
  right: -10%;
}
```

`max-width: 100%` 会把它死死夹在容器宽度内，`120%` 根本长不出来。修复方式是针对这个元素解除限制：

```css
img.oversized { max-width: revert; }
```

Josh 特地点名这件事，因为已经有好几位读者在这个坑里栽过。

## 7. 表单控件：font: inherit

**表单控件默认不继承父级的文字排印样式。** 它们自带一套上古风格：`<textarea>` 用系统默认的等宽字体，文本输入框用系统默认无衬线，而且字号极小——**Chrome 里是 13.333px**。

这带来两个问题。第一，13px 的中文或英文都算不上好读。第二，移动端更糟：**聚焦到字号小于 16px 的输入框时，浏览器会自动放大页面**，整个视口跳一下，用户得手动缩回去才能看清旁边的内容。

最常见的补丁写法是：

```css
input, button, textarea, select { font-size: 1rem; }
```

这能让自动放大消失，但只是创可贴——字体族、字重、行高依然不继承，如果你的正文用的是衬线体，输入框里还是系统无衬线，视觉上是断的。

`font: inherit` 是根治方案。`font` 这个简写属性平时很少用，因为它一次能设 `font-style`、`font-variant`、`font-weight`、`font-size`、`line-height`、`font-family` 一整串，写成 `inherit` 就让表单控件完全匹配周围环境的排印。只要你的正文没有小到离谱的字号，这一个声明把所有相关问题一次解决。

## 8. overflow-wrap: break-word

CSS 换行时，如果一行放不下，它会去找**软换行机会**（soft wrap opportunity）——也就是哪里允许断开。英文里这种位置只有两种：空白字符和连字符。不同语言的规则不同（中文几乎处处可断，所以这条对中文内容意义不大）。

问题出在：**如果一行里根本没有任何软换行机会，而它又放不下，文字就会直接溢出。** 典型场景是一条长 URL、一个没有空格的超长英文单词、一段用户输入的代码。

溢出的后果不体面：出现横向滚动条，文字压到相邻元素上，或者滑到图片、视频底下被遮住。

`overflow-wrap: break-word` 调整了这套算法：**当没有软换行机会、且内容放不下时，允许硬换行**（hard wrap，直接在任何字符间断开）。两种结果都不完美——硬换行会把单词劈成两半——但至少不破坏布局。

这条规则可以推广到所有元素，这个建议来自 Sophie Alpert。Josh 说"大概是个好主意，但我没亲自验证"，所以 reset 里还是保守地只写了文本标签。我这边倾向于扩展，风险很低。

还可以再加一条可选的：

```css
hyphens: auto;
```

它让浏览器在有连字符规则的语言里，用真正的连字符来标示硬换行，顺带也让硬换行更常发生、段落右边缘更整齐。**窄文本栏里效果很好**（比如侧边栏、卡片描述），宽栏里可能显得零碎分散注意力。所以它没进 reset，但值得按场景试。

## 9. text-wrap: pretty 与 balance

浏览器默认的换行策略很朴素：放不下的词推到下一行，重复，直到不溢出。多数情况下够用，但有时结果很难看。

Josh 举的例子很具体：**段落以 emoji 结尾，那个 emoji 被单独挤到下一行，孤零零一个字符占满整行的高度。** 中文排版里类似的尴尬是段尾只剩一两个字的"孤字成行"。

`text-wrap` 提供了替代算法：

- **段落用 `pretty`**：保证最后一行至少有**两个词**，同时还会做一些细微的整体调整，改善段落的视觉平衡。
- **标题用 `balance`**：策略更强，算法会尽量让各行的长度接近。两行的标题会明显更平衡，而不是第一行很长、第二行很短。

两个都不会永远符合预期，但 reset 的意义就是给一个更好的基线，个别地方你在具体元素上覆盖掉就行。

浏览器支持方面，作者 2024 年 11 月记录的数字是：`pretty` 约 **72%**，`balance` 约 **87%**。数字不算好看，但**这类效果属于渐进增强**——不支持就退回默认换行，布局完全不受影响，不存在"坏掉"的状态。所以不必为支持率犹豫。

性能上是唯一需要留意的点。MDN 文档警告 `text-wrap: pretty` 可能对渲染性能有负面影响，因为算法要额外计算布局。Josh 拿一台老旧的入门级 Intel Celeron 笔记本做了对比测试：**没有可检测到的差异**，十次测试里最快的一次反而是开启 `pretty` 时。他的建议是各项目自行验证，但不认为会给多数项目带来问题。

## 10. isolation: isolate

这条是可选的，只在用 React 这类前端框架时才需要（而且选择器要按你的框架改）。

它解决的问题是层叠上下文（stacking context）失控。老生常谈的 z-index 军备竞赛：模态框设了 `z-index: 100`，下拉菜单要盖住它设成 `999`，然后某个弹窗组件写了 `9999`，最后所有人都往四位数上写，谁也不知道当前最高的是多少，而且任何一个中间容器只要创建了新的层叠上下文，整条链条就全乱。

`isolation: isolate` 提供了一条更干净的路：**不写任何 `z-index`，直接创建一个新的层叠上下文。** 应用的最外层有了自己的上下文之后，模态框、下拉菜单、工具提示这些"必须在上层"的元素，只要在应用内部取得足够高的层级，就一定能盖住应用内的其他内容——不会再被外部或祖先元素的层叠关系干扰。

选择器要对着你框架渲染的最顶层元素写：create-react-app 是 `<div id="root">`，所以是 `#root`；Next.js 是 `#__next`。Vue、Nuxt、Svelte 自己看一下实际输出，改成对应的 id 就行。

## 三个容易踩的坑

除了上面各条提到的，还有三个坑值得单独列出来：

**① `max-width: 100%` 会让有意溢出的图失效。** 已经在第 6 条说过，但这是读者反馈最多的一个，值得重复：用 `max-width: revert` 在特定元素上解除。

**② 到处都能看到的那篇反对 `font-smoothing` 的文章，论据已经过期。** 《Stop "Fixing" Font Smoothing》写于 2012 年，早于视网膜屏普及，也早于 macOS Mojave 在全系统禁用次像素抗锯齿。但 Chrome 和 Safari 在 macOS 上还默认开着，所以这行依然要留。判断依据应该是平台当下的行为，而不是十年前的文章。

**③ `line-height: 1.5` 被当成 WCAG 硬性要求。** 真实条款是"用户能调到 1.5 且布局不崩"，测的是布局弹性。把 1.5 设成默认值是善意，但它不能替代无障碍测试。

## 一个容易被漏掉的历史遗留

如果你抄的是网上流传的旧版本，里面还会有这么两行：

```css
html, body { height: 100%; }
```

这是为了实现百分比高度——只有父元素有确定高度，子元素的 `height: 100%` 才有参照。**2023 年 6 月，Josh 把它删掉了。** 理由是动态视口单位（`dvh` 等）现在已经支持良好，实现整屏高度不再需要这个 hack。用旧版本的话，可以顺手清掉。

## 我会怎么改这份 reset

上面是作者的版本和他的理由。下面是我的采用建议，跟原文无关，供参考。

把它按风险分三档，抄的时候心里有数：

**第一档，直接抄（7 条）。** `box-sizing`、`margin: 0`、`line-height`、媒体元素 `display: block + max-width`、表单 `font: inherit`、`overflow-wrap`、`isolation`。这几条都在修浏览器行为，不涉及设计判断，套上去基本只有好处。

**第二档，抄之前想一下（3 条）。** `-webkit-font-smoothing` 只影响 macOS，团队里如果没有 Mac 用户，这条属于心理安慰，但留着没成本；`text-wrap: pretty` / `balance` 有性能上的理论疑虑，量大的页面自己压一下；另外 `margin: 0` 之后你得记得自己在每个元素上补间距，习惯了还好，不习惯会觉得"样式怎么都没了"。

**第三档，看支持度再说（1 条）。** `interpolate-size` 目前还是 Chromium 系专属。如果你的手风琴必须动起来且要覆盖 Safari，暂时还得留着 JS 方案；可以期待但别依赖。

两处我会在作者的基础上微调：

1. **`overflow-wrap` 扩到所有元素**，采纳 Sophie Alpert 的建议。用户能输入内容的地方（评论、标题、卡片描述）都可能出现超长无空格串，逐处加不如全局设。
2. **保留 `body` 上的 `line-height: 1.5`，但给标题单独压到 1.1~1.2。** 用 `clamp()` 配合字号做，比如 `h2 { line-height: 1.2 }`，具体值按字体调。

## 最后

这份 reset 只有 12 条声明，能写一整篇博客，而且作者说还有很多没讲。他在结尾的那段话我觉得是全文最有价值的：

> CSS 是一门看起来简单、实际很复杂的语言。除非你掀开引擎盖、搞清楚底层到底发生了什么，否则它会一直显得有点不可预测、有点不一致。当你的心智模型不完整时，必然会撞上问题。

12 条声明里没有一条是"大家都这么写所以我这么写"。每一条背后都有一个具体的溢出数字、一次平台决策、一段被误解的规范。这才是它值得精读的原因——**抄的是代码，学的是那份"为什么不"的追问**。

代码以公共领域释出，原作者的完整演示和延伸阅读在原文里：[A Modern CSS Reset](https://www.joshwcomeau.com/css/custom-css-reset/)。
