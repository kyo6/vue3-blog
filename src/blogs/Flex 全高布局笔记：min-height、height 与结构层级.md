---
slug: flex-full-height-layout-notes
tag: ['CSS', 'Flex', '布局', '前端']
date: 2026-11-18
column: 教程
detail: 这篇笔记从 Flexbox 的核心能力讲起，深入剖析 Flex 全高布局中高度约束如何沿 DOM 层级传递，重点解决滥用 height:100%、多层 overflow:auto 嵌套，以及遗漏 min-height:0 导致滚动失效等维护问题。
---

这篇笔记从 Flexbox 的核心能力讲起，深入剖析 Flex 全高布局中高度约束如何沿 DOM 层级传递，重点解决滥用 `height: 100%` 导致高度链脆弱、多层 `overflow: auto` 嵌套出双滚动条、遗漏 `min-height: 0` / `min-width: 0` 导致滚动失效，以及父级是否为 flex 容器时高度策略不一致等常见问题，帮助把全高应用壳写得更稳、更好维护。

<!-- flx-demo styles start -->
<style>
.flx-demo-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.flx-demo {
  position: relative;
  margin: 1.25em 0 2em;
  padding: 16px 18px 18px;
  border: 1px solid var(--art-border);
  border-radius: 10px;
  background: var(--art-surface);
  font-family: var(--art-sans);
  color: var(--art-fg);
}
.flx-demo-label {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--art-muted);
  margin-bottom: 12px;
}
.flx-demo-ctrl {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 14px;
  margin-bottom: 12px;
  font-size: 13px;
  color: var(--art-muted);
}
.flx-demo-ctrl label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  padding: 6px 10px;
  border-radius: 6px;
  border: 1px solid var(--art-border);
  background: var(--art-quote-bg);
  color: var(--art-fg);
  transition: border-color 0.15s ease, background 0.15s ease;
}
.flx-demo-ctrl label:hover {
  border-color: var(--art-accent);
}
#flx-minh-on:checked ~ .flx-demo-ctrl label[for='flx-minh-on'],
#flx-struct-a:checked ~ .flx-demo-ctrl label[for='flx-struct-a'],
#flx-struct-b:checked ~ .flx-demo-ctrl label[for='flx-struct-b'],
#flx-struct-c:checked ~ .flx-demo-ctrl label[for='flx-struct-c'] {
  border-color: var(--art-accent);
  background: var(--art-accent-soft);
  color: var(--art-accent);
}
.flx-demo-stage {
  height: 220px;
  border: 1px solid var(--art-border);
  border-radius: 8px;
  overflow: hidden;
  background: var(--art-quote-bg);
}
.flx-demo-vp {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  font-size: 12px;
}
.flx-demo-hd {
  flex-shrink: 0;
  height: 32px;
  display: flex;
  align-items: center;
  padding: 0 10px;
  font-weight: 600;
  background: var(--art-accent-soft);
  color: var(--art-accent);
  border-bottom: 1px solid var(--art-border);
}
.flx-demo-main {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.flx-demo-main.is-block {
  display: block;
  height: 100%;
}
.flx-demo-wrap {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}
.flx-demo-wrap.is-broken {
  height: auto;
  flex: 0 1 auto;
  min-height: auto;
  outline: 2px dashed var(--art-strong);
  outline-offset: -2px;
}
.flx-demo-hd-warn {
  background: var(--art-quote-bg);
  color: var(--art-strong);
  border-bottom-color: var(--art-border);
}
.flx-demo-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 8px 10px;
  line-height: 1.55;
  color: var(--art-fg);
  background: rgba(99, 102, 241, 0.06);
  border-top: 1px dashed var(--art-border);
}
.flx-demo-scroll.is-panel {
  flex: 1;
  min-height: auto;
  border-top: none;
}
#flx-minh-on:checked ~ .flx-demo-stage .flx-demo-panel {
  min-height: 0;
}
.flx-demo-filler {
  height: 520px;
  border-radius: 4px;
  background: repeating-linear-gradient(
    180deg,
    var(--art-accent-soft) 0,
    var(--art-accent-soft) 18px,
    transparent 18px,
    transparent 36px
  );
}
.flx-demo-filler p {
  margin: 0 0 8px;
  font-size: 11px;
  color: var(--art-muted);
}
.flx-demo-note {
  margin: 10px 0 0;
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--art-muted);
  border-left: 3px solid var(--art-accent);
  padding-left: 10px;
}
.flx-demo-note strong {
  color: var(--art-fg);
}
.flx-demo-bad {
  color: var(--art-muted);
  font-weight: 500;
}
.flx-demo-ok {
  color: var(--art-fg);
  font-weight: 600;
}
.flx-demo-meta .flx-demo-ok {
  display: none;
}
#flx-minh-on:checked ~ .flx-demo-ctrl .flx-demo-meta .flx-demo-bad {
  display: none;
}
#flx-minh-on:checked ~ .flx-demo-ctrl .flx-demo-meta .flx-demo-ok {
  display: inline;
}
.flx-demo-struct-panel {
  display: none;
}
#flx-struct-a:checked ~ .flx-demo-struct-wrap .flx-demo-struct-a,
#flx-struct-b:checked ~ .flx-demo-struct-wrap .flx-demo-struct-b,
#flx-struct-c:checked ~ .flx-demo-struct-wrap .flx-demo-struct-c {
  display: block;
}
.flx-demo-tag {
  display: inline-block;
  margin-left: 6px;
  padding: 1px 6px;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 600;
}
.flx-demo-tag.ok {
  background: var(--art-tag-bg);
  color: var(--art-tag-fg);
}
.flx-demo-tag.bad {
  background: var(--art-accent-soft);
  color: var(--art-strong);
}
</style>
<!-- flx-demo styles end -->

## 1. 为什么叫弹性布局

普通块级布局更像固定尺寸的积木：写多高就是多高，多出来就溢出，少了就空着。

Flexbox 的核心能力是：子项通过 `flex-grow` / `flex-shrink` / `flex-basis`（常用写法 `flex: 1`）参与剩余空间分配。容器空间变了，子项会按规则变大或变小。

对照两种写法：

```css
/* 手算剩余高度：header 一改就要改 calc */
.content {
  height: calc(100% - 56px);
}

/* 弹性分配：header 固定，下面自动吃剩余 */
.shell {
  display: flex;
  flex-direction: column;
  height: 100vh;
}
.header {
  height: 56px;
  flex-shrink: 0;
}
.content {
  flex: 1;
  min-height: 0;
}
```

后台控台里很常见：顶栏固定，下方主区域用 `flex: 1` 随窗口伸缩。这就是「弹性」最直观的一面。

但要先立住一个边界：

> 弹性解决的是**空间分配**，不等于自动解决**内部滚动**。  
> 滚动还要求：高度被定住，且 flex 子项的默认下限被放开。

## 2. 全高布局要解决什么

全高应用壳的目标通常是：

1. 外壳占满一屏
2. 整页不滚动
3. 只有内容区（侧栏、列表面板、聊天列表等）分区滚动

典型结构：

```text
viewport (h-screen / 100vh)
├─ header          固定高度
└─ body            flex:1; min-height:0
   ├─ aside        固定宽度
   └─ main         flex:1; flex-direction:column; min-width:0
      ├─ subHeader 固定高度
      └─ content   flex:1; min-height:0; overflow:auto
```

<svg viewBox="0 0 680 360" width="100%" role="img" xmlns="http://www.w3.org/2000/svg" style="max-width:100%;height:auto;margin:1em 0">
  <title>Flex 全高布局壳层结构</title>
  <desc>Viewport 定高后，Fixed Header 在上；下方 Body 用 flex-1 min-height:0，内部分 Fixed Aside 与 Main；Main 再拆 SubHeader 与可滚动 Content。</desc>
  <rect x="24" y="16" width="632" height="328" rx="10" fill="var(--art-surface)" stroke="var(--art-border)" stroke-width="1.5"/>
  <text x="40" y="40" font-family="inherit" font-size="12" font-weight="600" fill="var(--art-muted)">Viewport · h-screen</text>
  <rect x="40" y="52" width="600" height="40" rx="6" fill="var(--art-accent-soft)" stroke="var(--art-accent)" stroke-width="1.25"/>
  <text x="340" y="77" text-anchor="middle" font-family="inherit" font-size="13" font-weight="600" fill="var(--art-accent)">Fixed Header</text>
  <rect x="40" y="104" width="600" height="224" rx="6" fill="none" stroke="var(--art-border)" stroke-width="1.25" stroke-dasharray="5 3"/>
  <text x="52" y="122" font-family="inherit" font-size="11" font-weight="600" fill="var(--art-muted)">Body · flex-1 + min-height: 0</text>
  <rect x="52" y="134" width="140" height="178" rx="6" fill="rgba(127,127,127,0.08)" stroke="var(--art-muted)" stroke-width="1.25"/>
  <text x="122" y="228" text-anchor="middle" font-family="inherit" font-size="13" font-weight="600" fill="var(--art-fg)">Fixed Aside</text>
  <rect x="204" y="134" width="420" height="178" rx="6" fill="none" stroke="var(--art-border)" stroke-width="1.25"/>
  <text x="216" y="152" font-family="inherit" font-size="11" font-weight="600" fill="var(--art-muted)">Main · flex-1 · flex-col</text>
  <rect x="216" y="164" width="396" height="36" rx="5" fill="var(--art-accent-soft)" stroke="var(--art-accent)" stroke-width="1"/>
  <text x="414" y="187" text-anchor="middle" font-family="inherit" font-size="12" font-weight="600" fill="var(--art-accent)">SubHeader</text>
  <rect x="216" y="212" width="396" height="84" rx="5" fill="rgba(99,102,241,0.08)" stroke="var(--art-accent)" stroke-width="1.25"/>
  <text x="414" y="248" text-anchor="middle" font-family="inherit" font-size="13" font-weight="600" fill="var(--art-accent)">Content</text>
  <text x="414" y="268" text-anchor="middle" font-family="inherit" font-size="11" fill="var(--art-muted)">flex-1 · min-height: 0 · overflow: auto</text>
</svg>

一句话结论：

> 最外层给高度锚点，内部优先 `flex: 1 + min-height: 0`，少写层层 `height: 100%`。

## 3. 四个关键概念

| 写法 | 含义 | 前提 / 注意 |
|------|------|-------------|
| `height: 100%` | 跟父级一样高 | 父级必须已有明确高度 |
| `flex: 1` | 吃掉剩余空间 | 父级必须是 flex 容器 |
| `min-height: 0` | 允许比内容更矮 | 覆盖默认 `min-height: auto` |
| `min-width: 0` | 允许比内容更窄 | 覆盖默认 `min-width: auto` |

职责可以拆成三步：

1. **定高**：`100vh` / `h-screen` / `height: 100%` / `flex: 1`
2. **放开下限**：`min-height: 0` / `min-width: 0`
3. **触发滚动**：在已被定住的容器上设 `overflow: auto`

少任何一步，都容易出现「写了 overflow 却不滚」或「整页被撑出滚动条」。

## 4. `min-height: auto` 为什么会让 overflow 失效

Flex 子项默认：

```css
min-height: auto; /* 高度至少要能装下内容 */
```

这意味着：内容很长时，这个盒子宁可把祖先撑高，也不愿意自己变矮再出滚动条。

典型症状：

- 面板里有 `height: 600px` / `800px` 的内容
- 外层写了 `flex: 1` 和 `overflow-y: auto`
- 结果容器跟着内容一起长高，滚动看起来「坏了」

<div class="flx-demo">
  <div class="flx-demo-label">互动 · min-height: 0 与内部滚动</div>
  <input type="checkbox" id="flx-minh-on" class="flx-demo-sr" />
  <div class="flx-demo-ctrl">
    <label for="flx-minh-on">为面板加上 <code>min-height: 0</code></label>
    <span class="flx-demo-meta">滚动：<span class="flx-demo-bad">内容区无滚动条（被内容撑开）</span><span class="flx-demo-ok">内容区出现滚动条</span></span>
  </div>
  <div class="flx-demo-stage">
    <div class="flx-demo-vp">
      <div class="flx-demo-hd">模拟 viewport · 高度固定</div>
      <div class="flx-demo-main">
        <div class="flx-demo-hd" style="height:28px;font-size:11px">header · 固定高度</div>
        <div class="flx-demo-scroll flx-demo-panel is-panel">
          <p style="margin:0 0 8px;font-size:11px;color:var(--art-muted)">panel · flex:1 · overflow-y:auto（默认 min-height:auto）</p>
          <div class="flx-demo-filler" aria-hidden="true"><p>内容占位 · 约 520px 高</p></div>
        </div>
      </div>
    </div>
  </div>
  <p class="flx-demo-note">外框高度固定。未勾选时 flex 子项遵守 <strong>min-height: auto</strong>，面板随内容长高，看不到内部滚动；勾选后允许被压矮，滚动发生在面板内。可试着在两种状态下滚动鼠标滚轮，感受滚动条是否出现在紫色内容区。</p>
</div>

修法：

```css
.panel {
  flex: 1;
  min-height: 0; /* 允许被压到剩余空间 */
  overflow-y: auto;
}
```

实践里常见排查路径是：先加 `height: 100%`，滚动突然好了。`height: 100%` 之所以有效，是因为它强行给了明确高度；但在父级已经是 column flex 时，更贴合的写法通常是 `flex: 1; min-height: 0`，而不是再叠一层百分比。

## 5. `height: 100%` 什么时候需要，什么时候多余

### 需要：父级不是 flex 列

```html
<main class="flex-1 overflow-hidden">
  <!-- 父级有高度，但不是 display:flex -->
  <div class="flex h-full flex-col">
    <header>...</header>
    <div class="flex-1 min-h-0 overflow-y-auto">...</div>
  </div>
</main>
```

这里中间层是普通块级子元素，`flex: 1` 吃不到父级剩余空间，只能先用 `height: 100%` / `h-full` 把高度接进来。

### 多余：父级已是 flex 列

```html
<main class="flex-1 flex flex-col overflow-hidden">
  <header>...</header>
  <div class="flex-1 min-h-0 overflow-y-auto">...</div>
</main>
```

父级已经是 `flex-direction: column`，子级直接 `flex: 1; min-height: 0` 即可。再写 `height: 100%` 往往多余，甚至会和兄弟节点（如二级标题）抢高度。

口诀：

> 先问「父级是不是 flex 列」：  
> 是 → `flex: 1; min-height: 0`  
> 否 → 先 `height: 100%`，内部再走 flex

## 6. 结构层级变化如何改写高度策略

同一目标下，结构一变，高度策略就要一起变。

### 结构 A：父级是 flex 列

```text
main (flex column)
├─ header
└─ content (flex:1; min-height:0; overflow:auto)
```

### 结构 B：父级不是 flex

```text
main (有高度，但不是 flex)
└─ wrapper (height:100%; flex column)
   ├─ header
   └─ content (flex:1; min-height:0; overflow:auto)
```

### 结构 C：多包一层无高度的中间壳

```text
main (flex column / 有高度)
└─ wrapper (height:auto)   ← 断链
   └─ content (flex:1; min-height:0; overflow:auto)
```

上下看起来都写对了，只要中间壳没有明确高度，也不参与 flex 分配，滚动仍然会失效。

<div class="flx-demo flx-demo-struct">
  <div class="flx-demo-label">互动 · 结构 A / B / C 对照</div>
  <input type="radio" name="flx-struct" id="flx-struct-a" class="flx-demo-sr" checked />
  <input type="radio" name="flx-struct" id="flx-struct-b" class="flx-demo-sr" />
  <input type="radio" name="flx-struct" id="flx-struct-c" class="flx-demo-sr" />
  <div class="flx-demo-ctrl">
    <label for="flx-struct-a">结构 A<span class="flx-demo-tag ok">可滚</span></label>
    <label for="flx-struct-b">结构 B<span class="flx-demo-tag ok">可滚</span></label>
    <label for="flx-struct-c">结构 C<span class="flx-demo-tag bad">断链</span></label>
  </div>
  <div class="flx-demo-struct-wrap">
    <div class="flx-demo-struct-panel flx-demo-struct-a">
      <div class="flx-demo-stage">
        <div class="flx-demo-vp">
          <div class="flx-demo-hd">main · flex 列 · flex:1 · min-height:0</div>
          <div class="flx-demo-main">
            <div class="flx-demo-hd" style="height:26px;font-size:11px">header</div>
            <div class="flx-demo-scroll">
              <p style="margin:0 0 6px;font-size:11px;color:var(--art-muted)">content · flex:1 · min-height:0 · overflow:auto</p>
              <div class="flx-demo-filler" aria-hidden="true"></div>
            </div>
          </div>
        </div>
      </div>
      <p class="flx-demo-note">父级已是 flex 列，子级直接接单高度链，内容区可滚动。</p>
    </div>
    <div class="flx-demo-struct-panel flx-demo-struct-b">
      <div class="flx-demo-stage">
        <div class="flx-demo-vp">
          <div class="flx-demo-hd">main · 有高度 · 非 flex</div>
          <div class="flx-demo-main is-block">
            <div class="flx-demo-wrap">
              <div class="flx-demo-hd" style="height:26px;font-size:11px">wrapper · height:100% · flex 列</div>
              <div class="flx-demo-hd" style="height:24px;font-size:11px">header</div>
              <div class="flx-demo-scroll">
                <p style="margin:0 0 6px;font-size:11px;color:var(--art-muted)">content · flex:1 · min-height:0 · overflow:auto</p>
                <div class="flx-demo-filler" aria-hidden="true"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <p class="flx-demo-note">父级不是 flex 时，用 <strong>height: 100%</strong> 的中间层把高度接进 flex 列，滚动同样生效。</p>
    </div>
    <div class="flx-demo-struct-panel flx-demo-struct-c">
      <div class="flx-demo-stage">
        <div class="flx-demo-vp">
          <div class="flx-demo-hd">main · flex 列 · flex:1 · min-height:0</div>
          <div class="flx-demo-main">
            <div class="flx-demo-wrap is-broken">
              <div class="flx-demo-hd flx-demo-hd-warn" style="height:26px;font-size:11px">wrapper · height:auto ← 断链</div>
              <div class="flx-demo-scroll" style="min-height:auto">
                <p style="margin:0 0 6px;font-size:11px;color:var(--art-muted)">content 写法看似正确，但拿不到定高</p>
                <div class="flx-demo-filler" aria-hidden="true"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <p class="flx-demo-note">中间壳 <strong>height: auto</strong> 且不参与 flex 分配时，高度链断开，长内容把层级撑开，<span class="flx-demo-bad">内部仍无有效滚动</span>。</p>
    </div>
  </div>
</div>

### 其他易踩点

1. **`flex: 1` 和 `height: calc(100% - 64px)` 叠用**  
   冗余，且和 header 的 border / padding 强耦合，维护成本高。

2. **`100%` 与 `100vh` 混用**  
   两套基准量同一条高度链，移动端地址栏伸缩时更容易溢出或出现整页滚动。

3. **多层 `overflow: auto`**  
   外层 content、中层 pane、内层 chat-list 同时可滚，容易双滚动条、滚错容器。全高壳通常只保留 1～2 个滚动点。

4. **小屏改 `flex-direction: column`**  
   桌面左右并排时，两栏各 `height: 100%` 合理；改成上下堆叠后仍保留，总高度约等于两屏，布局被撑破。改方向时，高度策略要一起改。

### 断链检查清单

从外到内逐层问：

1. 这一层有没有高度锚点？
2. 它是不是 flex 子项？能不能用 `flex: 1`？
3. 有没有 `min-height: 0` / `min-width: 0`？
4. `overflow: auto` 是否只放在真正需要滚动的那一层？

## 7. `min-width: 0` 的横向对称问题

行方向 flex 里，默认同样有：

```css
min-width: auto;
```

长文本、不换行内容、预格式代码块，可能把主内容区撑破，压缩侧栏或溢出视口。

常见修法：

```css
.row {
  display: flex;
  min-height: 0;
}
.aside {
  width: 208px;
  flex-shrink: 0;
}
.main {
  flex: 1;
  min-width: 0; /* 允许比内容更窄 */
  overflow: auto;
}
```

对照记忆：

- `min-height: 0`：管纵轴，让内部纵向滚动成为可能
- `min-width: 0`：管横轴，防止 flex 子项被内容撑破

## 8. 可直接套用的最小模板

### 模板 A：全程 flex 传递（推荐）

```html
<div class="flex h-screen flex-col overflow-hidden">
  <header class="h-14 shrink-0">顶栏</header>

  <div class="flex min-h-0 flex-1">
    <aside class="w-52 shrink-0 overflow-y-auto">侧栏</aside>

    <main class="flex min-h-0 min-w-0 flex-1 flex-col">
      <div class="shrink-0">二级标题</div>
      <div class="min-h-0 flex-1 overflow-y-auto">内容</div>
    </main>
  </div>
</div>
```

### 模板 B：中间有非 flex 包裹时，补 `h-full`

```html
<main class="min-h-0 flex-1 overflow-hidden">
  <div class="flex h-full flex-col">
    <div class="shrink-0">二级标题</div>
    <div class="min-h-0 flex-1 overflow-y-auto">内容</div>
  </div>
</main>
```

### 真实对照：对话调试壳

外壳是模板 A（`h-screen` + `flex-1 min-h-0`），`main` 里再包一层 `h-full` 的 flex 列，属于模板 B。全屏打开时可看到侧栏、配置、聊天三个独立滚动点；文章内嵌用 `?embed=1` 隐藏配置卡片，只保留 chatcn 风格聊天面（含模拟流式打字），方便观察高度链。

<div class="flx-demo" style="padding: 0; overflow: hidden">
  <iframe
    src="/works/chat-layout.html?embed=1"
    title="对话调试全高布局"
    loading="lazy"
    style="width: 100%; height: 600px; border: 0; display: block"
  ></iframe>
</div>
<p class="flx-demo-note">
  内嵌预览隐藏了配置面板与侧栏；消息区会自动回放打字机效果，滚轮应落在线程内，整页不滚。点 Send 可重播。
  <a href="/works/chat-layout.html" target="_blank" rel="noopener">全屏打开完整版 →</a>
</p>

判断流程：

<svg viewBox="0 0 680 420" width="100%" role="img" xmlns="http://www.w3.org/2000/svg" style="max-width:100%;height:auto;margin:1em 0">
  <title>全高可滚动布局的判断流程</title>
  <desc>先确认外层高度锚点，再判断父级是否为 flex 列：是则用 flex-1 min-height:0，否则先 h-full 再内部 flex，最后在滚动容器上加 overflow:auto。</desc>
  <defs>
    <marker id="flex-notes-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M1 1L9 5L1 9" fill="none" stroke="var(--art-muted)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
  </defs>
  <rect x="220" y="12" width="240" height="40" rx="8" fill="var(--art-accent-soft)" stroke="var(--art-accent)" stroke-width="1.25"/>
  <text x="340" y="37" text-anchor="middle" font-family="inherit" font-size="13" font-weight="600" fill="var(--art-accent)">需要全高 + 内部分区滚动？</text>
  <path d="M340 52 L340 72" fill="none" stroke="var(--art-muted)" stroke-width="1.25" marker-end="url(#flex-notes-arr)"/>
  <path d="M340 72 L420 112 L340 152 L260 112 Z" fill="var(--art-surface)" stroke="var(--art-border)" stroke-width="1.25"/>
  <text x="340" y="108" text-anchor="middle" font-family="inherit" font-size="12" font-weight="600" fill="var(--art-fg)">外层有高度锚点？</text>
  <text x="340" y="124" text-anchor="middle" font-family="inherit" font-size="10" fill="var(--art-muted)">h-screen / 100vh</text>
  <path d="M260 112 L120 112" fill="none" stroke="var(--art-muted)" stroke-width="1.25" marker-end="url(#flex-notes-arr)"/>
  <text x="190" y="104" text-anchor="middle" font-family="inherit" font-size="11" fill="var(--art-muted)">No</text>
  <rect x="28" y="92" width="92" height="40" rx="6" fill="var(--art-tag-bg)" stroke="var(--art-border)" stroke-width="1"/>
  <text x="74" y="116" text-anchor="middle" font-family="inherit" font-size="11" font-weight="600" fill="var(--art-strong)">先加锚点</text>
  <path d="M74 132 L74 176 L260 176" fill="none" stroke="var(--art-muted)" stroke-width="1.25" marker-end="url(#flex-notes-arr)"/>
  <path d="M340 152 L340 176" fill="none" stroke="var(--art-muted)" stroke-width="1.25"/>
  <text x="352" y="168" font-family="inherit" font-size="11" fill="var(--art-accent)">Yes</text>
  <path d="M340 176 L340 196" fill="none" stroke="var(--art-muted)" stroke-width="1.25" marker-end="url(#flex-notes-arr)"/>
  <path d="M340 196 L430 240 L340 284 L250 240 Z" fill="var(--art-surface)" stroke="var(--art-border)" stroke-width="1.25"/>
  <text x="340" y="236" text-anchor="middle" font-family="inherit" font-size="12" font-weight="600" fill="var(--art-fg)">父级是 flex 列？</text>
  <text x="340" y="252" text-anchor="middle" font-family="inherit" font-size="10" fill="var(--art-muted)">flex-col</text>
  <path d="M250 240 L140 240" fill="none" stroke="var(--art-muted)" stroke-width="1.25" marker-end="url(#flex-notes-arr)"/>
  <text x="195" y="232" text-anchor="middle" font-family="inherit" font-size="11" fill="var(--art-accent)">Yes</text>
  <rect x="28" y="220" width="112" height="40" rx="6" fill="var(--art-accent-soft)" stroke="var(--art-accent)" stroke-width="1"/>
  <text x="84" y="244" text-anchor="middle" font-family="inherit" font-size="11" font-weight="600" fill="var(--art-accent)">flex-1 + min-h-0</text>
  <path d="M430 240 L540 240" fill="none" stroke="var(--art-muted)" stroke-width="1.25" marker-end="url(#flex-notes-arr)"/>
  <text x="485" y="232" text-anchor="middle" font-family="inherit" font-size="11" fill="var(--art-muted)">No</text>
  <rect x="540" y="212" width="120" height="56" rx="6" fill="var(--art-tag-bg)" stroke="var(--art-border)" stroke-width="1"/>
  <text x="600" y="236" text-anchor="middle" font-family="inherit" font-size="11" font-weight="600" fill="var(--art-strong)">先 h-full</text>
  <text x="600" y="254" text-anchor="middle" font-family="inherit" font-size="10" fill="var(--art-muted)">再内部 flex</text>
  <path d="M84 260 L84 320 L340 320" fill="none" stroke="var(--art-muted)" stroke-width="1.25"/>
  <path d="M600 268 L600 320 L340 320" fill="none" stroke="var(--art-muted)" stroke-width="1.25"/>
  <path d="M340 284 L340 320" fill="none" stroke="var(--art-muted)" stroke-width="1.25"/>
  <path d="M340 320 L340 340" fill="none" stroke="var(--art-muted)" stroke-width="1.25" marker-end="url(#flex-notes-arr)"/>
  <rect x="200" y="340" width="280" height="48" rx="8" fill="var(--art-accent-soft)" stroke="var(--art-accent)" stroke-width="1.25"/>
  <text x="340" y="360" text-anchor="middle" font-family="inherit" font-size="13" font-weight="600" fill="var(--art-accent)">在滚动层加 overflow: auto</text>
  <text x="340" y="378" text-anchor="middle" font-family="inherit" font-size="11" fill="var(--art-muted)">且该容器高度已被定住</text>
</svg>

## 9. 踩坑速查表

| 现象 | 原因 | 推荐改法 |
|------|------|----------|
| 只写 `min-height: 0`，子元素不滚 | 这一层没有拿到高度，`min-height` 只放开下限 | 先定高：`flex: 1` 或 `height: 100%` |
| 只写 `flex: 1`，子元素不滚 | 默认 `min-height: auto`，被内容撑开 | 补 `min-height: 0`，再设 `overflow: auto` |
| `h-full` 能滚，但结构别扭 | 父级其实可以改成 flex 列 | 优先改成 `flex-col + flex-1 min-h-0` |
| 左右栏底边不齐 | 一侧多了 `margin-bottom`，或 padding/gap/margin 叠用 | 间距交给父级 `padding` / `gap`，子项少叠加外边距 |
| 小屏高度翻倍或整页乱滚 | `flex-direction: column` 后仍让多栏各占 `height: 100%` | 断点下重写高度策略，避免两栏都满高 |
| 双滚动条 / 滚错层 | 多层同时 `overflow: auto` | 外层 `overflow: hidden`，只保留 1～2 个滚动点 |
| 主区被长文本撑破 | 行向 flex 默认 `min-width: auto` | 主区加 `min-width: 0` |

## 小结

全高 Flex 布局可以收成四条线：

1. **弹性**：用 `flex: 1` 分配剩余空间  
2. **高度**：根节点定锚点；父级是 flex 列用 `flex: 1`，否则用 `height: 100%`  
3. **下限**：纵轴 `min-height: 0`，横轴 `min-width: 0`  
4. **层级**：中间多包一层无高度壳，高度链就会断；改结构时同步改高度策略

把这四条理顺，控台类页面会稳定很多，也更不容易在后期维护里被 `height: 100%` 和多层滚动缠住。
