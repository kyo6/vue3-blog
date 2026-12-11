---
slug: react-core-concepts-data-flow-and-state
tag: ['React', '前端', '状态管理', '代码设计']
date: 2026-12-09
column: 技术研究
detail: '把 React 的五个核心概念串成一条线：单向数据流决定了状态只能往上抛、状态提升解决了共享、受控组件让 state 成为表单的唯一数据源、useEffect 的依赖比较逼着你不改引用、最后落到 useState → useReducer → Context → Zustand/Redux 的选型。附函数组件改写、不可变更新的坑与决策清单。'
---

React 的复杂度从来不在 API 上。`useState`、`useEffect` 两行字就学会了，真正出问题的地方，是这几个概念凑在一起时的边界：状态该放在哪一层、表单该由谁管、effect 为什么没跑。

下面按「数据怎么流」这条主线重新排了一遍：单向数据流决定方向，状态提升决定位置，受控组件决定表单的归属，`useEffect` 决定副作用什么时候重跑，最后才轮到「要不要上状态库」这个被问得最多、也最容易过度回答的问题。

文中示例统一用函数组件 + Hooks 书写。原始资料见文末，其中的类组件版本对应「生命周期」时代的写法，概念等价。

## ① 单向数据流：把「谁改了数据」变成可查

### 双向绑定省事，但账单在后期

在 React 之前，双向绑定是主流卖点：模型和视图自动同步，`v-model` 一行搞定一个输入框。小场景下确实快。问题是它的更新链路是**网状**的——数据变了触发视图，视图变了回写数据，数据又触发别的视图。应用一大，一个改动引发雪崩式更新，你很难回答「这个值到底是谁写成这样的」。

React 的选择是把这条路焊死：**数据只能从父流向子**。

<svg viewBox="0 0 680 250" width="100%" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif" role="img" aria-label="双向绑定与单向数据流的结构对比">
<rect width="680" height="250" rx="12" fill="#111827"/>
<text x="32" y="40" font-size="17" font-weight="600" fill="#F8FAFC">两种数据流向</text>
<line x1="340" y1="68" x2="340" y2="216" stroke="#1F2937" stroke-width="1.5" stroke-dasharray="4 5"/>
<text x="52" y="80" font-size="14" font-weight="600" fill="#F9A8D4">双向绑定</text>
<text x="356" y="80" font-size="14" font-weight="600" fill="#7DD3FC">单向数据流</text>
<rect x="48" y="100" width="104" height="52" rx="8" fill="#1E293B" stroke="#475569"/>
<text x="100" y="132" font-size="14" fill="#E2E8F0" text-anchor="middle">Model</text>
<rect x="212" y="100" width="104" height="52" rx="8" fill="#1E293B" stroke="#475569"/>
<text x="264" y="132" font-size="14" fill="#E2E8F0" text-anchor="middle">View</text>
<line x1="152" y1="116" x2="206" y2="116" stroke="#F472B6" stroke-width="2"/>
<path d="M206 116 L198 112 L198 120 Z" fill="#F472B6"/>
<line x1="212" y1="138" x2="158" y2="138" stroke="#F472B6" stroke-width="2"/>
<path d="M158 138 L166 134 L166 142 Z" fill="#F472B6"/>
<text x="180" y="180" font-size="12.5" fill="#94A3B8" text-anchor="middle">任一侧都能写对方</text>
<text x="180" y="200" font-size="12.5" fill="#94A3B8" text-anchor="middle">改动来源追不回来</text>
<rect x="430" y="92" width="128" height="48" rx="8" fill="#0C4A6E" stroke="#38BDF8"/>
<text x="494" y="122" font-size="14" fill="#E0F2FE" text-anchor="middle">State</text>
<rect x="430" y="168" width="128" height="48" rx="8" fill="#1E293B" stroke="#475569"/>
<text x="494" y="198" font-size="14" fill="#E2E8F0" text-anchor="middle">Child</text>
<line x1="470" y1="140" x2="470" y2="162" stroke="#38BDF8" stroke-width="2"/>
<path d="M470 168 L465 159 L475 159 Z" fill="#38BDF8"/>
<text x="462" y="158" font-size="12" fill="#7DD3FC" text-anchor="end">props</text>
<path d="M558 192 H600 V116 H564" fill="none" stroke="#F472B6" stroke-width="2"/>
<path d="M558 116 L567 111 L567 121 Z" fill="#F472B6"/>
<text x="606" y="158" font-size="12" fill="#F9A8D4">回调</text>
<text x="606" y="174" font-size="12" fill="#F9A8D4">上抛</text>
</svg>

### 规则只有三条

1. `state` 和 `props` 从父传到子，方向单一。
2. 子组件拿到的 `props` **只读**，不要直接改（改了也不会触发重渲染，只会制造静默的脏数据）。
3. 子组件想改数据，就调用父组件通过 `props` 递下来的回调；真正的写入发生在父组件里。

三条合起来，等于把「写」这个动作收敛到了持有状态的那个组件。追一个值为什么变了，顺着回调往上找就行，不用在整张关系网里翻。

### 收益，以及被夸大的那条

**可预测性、易调试、松耦合**这三条是实打实的。子组件只依赖「传进来的值」和「一个回调」，不依赖父组件内部怎么实现，换掉父组件的内部结构不会波及子组件。

但参考资料里还有一条「性能优化基础」，这条要打折扣。单向数据流**不会**让 React 自动变快，它只是让重渲染的输入边界变得清楚：谁的 state 变了，谁和它的子树重渲染。真正决定性能的是你在哪里切分状态、有没有做 memo、有没有把大对象塞进 Context。别把架构收益直接换算成性能收益。

代价也很明确：**回调要一路传下去**。中间层什么都没干，只是把 prop 转手给下一层——这就是 props drilling，也是后面「状态提升 → Context → 状态库」这条演化线的起点。

## ② 状态提升：共享状态只能有一份

兄弟组件要读同一份数据的时候，最容易犯的错是各存一份，然后想办法让它们保持一致。两份 state 之间写同步逻辑，同步逻辑本身就会成为 bug 源：谁先更新、更新后要不要回写、回写时会不会触发对方的 onChange。

React 给的答案很干脆：**把状态挪到它们最近的共同父组件**，只留一份，再用 props 发下去。

<svg viewBox="0 0 680 268" width="100%" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif" role="img" aria-label="状态提升到最近公共父组件的组件树">
<rect width="680" height="268" rx="12" fill="#111827"/>
<text x="32" y="38" font-size="17" font-weight="600" fill="#F8FAFC">状态提升：共享状态上移到最近公共祖先</text>
<rect x="238" y="58" width="204" height="52" rx="8" fill="#0C4A6E" stroke="#38BDF8"/>
<text x="340" y="80" font-size="13.5" font-weight="600" fill="#E0F2FE" text-anchor="middle">Calculator</text>
<text x="340" y="98" font-size="12" fill="#7DD3FC" text-anchor="middle">{ temperature, scale }</text>
<rect x="54" y="184" width="150" height="52" rx="8" fill="#1E293B" stroke="#475569"/>
<text x="129" y="206" font-size="13" fill="#E2E8F0" text-anchor="middle">TemperatureInput</text>
<text x="129" y="224" font-size="11.5" fill="#94A3B8" text-anchor="middle">scale="c"</text>
<rect x="265" y="184" width="150" height="52" rx="8" fill="#1E293B" stroke="#475569"/>
<text x="340" y="206" font-size="13" fill="#E2E8F0" text-anchor="middle">TemperatureInput</text>
<text x="340" y="224" font-size="11.5" fill="#94A3B8" text-anchor="middle">scale="f"</text>
<rect x="476" y="184" width="150" height="52" rx="8" fill="#1E293B" stroke="#475569"/>
<text x="551" y="206" font-size="13" fill="#E2E8F0" text-anchor="middle">BoilingVerdict</text>
<text x="551" y="224" font-size="11.5" fill="#94A3B8" text-anchor="middle">只读展示</text>
<path d="M300 110 V142 H129 V178" fill="none" stroke="#38BDF8" stroke-width="2"/>
<path d="M129 184 L124 175 L134 175 Z" fill="#38BDF8"/>
<path d="M340 110 V178" fill="none" stroke="#38BDF8" stroke-width="2"/>
<path d="M340 184 L335 175 L345 175 Z" fill="#38BDF8"/>
<path d="M380 110 V142 H551 V178" fill="none" stroke="#38BDF8" stroke-width="2"/>
<path d="M551 184 L546 175 L556 175 Z" fill="#38BDF8"/>
<text x="196" y="136" font-size="11.5" fill="#7DD3FC">props 下行</text>
<path d="M105 184 V84 H230" fill="none" stroke="#F472B6" stroke-width="2" stroke-dasharray="5 4"/>
<path d="M238 84 L229 79 L229 89 Z" fill="#F472B6"/>
<text x="94" y="130" font-size="11.5" fill="#F9A8D4" text-anchor="end">回调上行</text>
<text x="32" y="256" font-size="12" fill="#94A3B8">两个输入框之间不互相通信，全部读写都经过 Calculator 的 state。</text>
</svg>

### 判断标准：不要问「要不要提升」，问「有没有两份」

「提升」这个词容易让人以为是个主动的架构动作。实际判断更简单：**如果你发现两处 state 之间需要写同步代码，就说明这份状态放错位置了**。

温度转换是标准样本。两个输入框显示同一个温度的不同单位，谁也不能是「主」，只能让父组件持有唯一的值：

```jsx
const scaleNames = { c: 'Celsius', f: 'Fahrenheit' }

function TemperatureInput({ temperature, scale, onTemperatureChange }) {
  return (
    <fieldset>
      <legend>Enter temperature in {scaleNames[scale]}:</legend>
      <input
        value={temperature}
        onChange={(e) => onTemperatureChange(e.target.value, scale)}
      />
    </fieldset>
  )
}

function Calculator() {
  const [state, setState] = useState({ temperature: '', scale: 'c' })
  const { temperature, scale } = state

  // 派生值在渲染时算，不进 state
  const celsius = scale === 'f' ? tryConvert(temperature, toCelsius) : temperature
  const fahrenheit = scale === 'c' ? tryConvert(temperature, toFahrenheit) : temperature

  const handleChange = (t, nextScale) => setState({ temperature: t, scale: nextScale })

  return (
    <>
      <TemperatureInput scale="c" temperature={celsius} onTemperatureChange={handleChange} />
      <TemperatureInput scale="f" temperature={fahrenheit} onTemperatureChange={handleChange} />
      <BoilingVerdict celsius={parseFloat(celsius)} />
    </>
  )
}
```

注意 `celsius` / `fahrenheit` 是**渲染期算出来的**，不是 `useState`。派生值进 state 是状态管理里最常见的自找麻烦：它多一份需要同步的数据，还可能和源头不一致。

### 提升的边界

提升的本质是把状态往树上挪一层，所以代价是中间层都得转发 props。挪到第 3、4 层还在往下传，说明问题不再是「状态放哪」，而是「怎么避开逐层传递」——那就该进 ③ 之前的 Context 了，或者干脆换状态库。

## ③ 受控组件：表单只有一个数据源

### 冲突的根源

`<input>` 自己就是一个小状态机，用户敲键盘时 DOM 节点内部的值就变了，这次变更**不经过 React**。于是页面里同时存在两份「当前输入值」：DOM 里一份，React state 里一份。你想校验、想格式化、想联动，就得在两份之间做同步，而同步永远是 bug 的温床。

受控组件的做法是把 DOM 那份「降级」成只读投影：`value` 由 state 给出，输入事件只负责把新值报告上来。

<svg viewBox="0 0 680 236" width="100%" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif" role="img" aria-label="受控组件的单向数据回路">
<rect width="680" height="236" rx="12" fill="#111827"/>
<text x="32" y="38" font-size="17" font-weight="600" fill="#F8FAFC">受控回路：state 是唯一数据源</text>
<rect x="48" y="88" width="128" height="52" rx="8" fill="#1E293B" stroke="#475569"/>
<text x="112" y="110" font-size="12.5" fill="#E2E8F0" text-anchor="middle">input DOM</text>
<text x="112" y="128" font-size="12" fill="#94A3B8" text-anchor="middle">用户键入</text>
<rect x="232" y="88" width="128" height="52" rx="8" fill="#1E293B" stroke="#475569"/>
<text x="296" y="110" font-size="12.5" fill="#E2E8F0" text-anchor="middle">onChange</text>
<text x="296" y="128" font-size="12" fill="#94A3B8" text-anchor="middle">e.target.value</text>
<rect x="416" y="88" width="128" height="52" rx="8" fill="#0C4A6E" stroke="#38BDF8"/>
<text x="480" y="110" font-size="12.5" fill="#E0F2FE" text-anchor="middle">setState</text>
<text x="480" y="128" font-size="12" fill="#7DD3FC" text-anchor="middle">校验 / 格式化</text>
<line x1="176" y1="114" x2="226" y2="114" stroke="#38BDF8" stroke-width="2"/>
<path d="M232 114 L223 109 L223 119 Z" fill="#38BDF8"/>
<line x1="360" y1="114" x2="410" y2="114" stroke="#38BDF8" stroke-width="2"/>
<path d="M416 114 L407 109 L407 119 Z" fill="#38BDF8"/>
<path d="M480 140 V176 H112 V146" fill="none" stroke="#F472B6" stroke-width="2"/>
<path d="M112 140 L108 149 L116 149 Z" fill="#F472B6"/>
<text x="296" y="196" font-size="12" fill="#F9A8D4" text-anchor="middle">重新渲染，把新 value 写回 input</text>
<text x="32" y="222" font-size="12" fill="#94A3B8">DOM 只负责显示和上报，不持有「真值」。</text>
</svg>

```jsx
function NameForm() {
  const [value, setValue] = useState('')

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        alert(value)
      }}
    >
      <label>
        Name:
        <input
          value={value}
          onChange={(e) => setValue(e.target.value.toUpperCase())}  // 输入即格式化
        />
      </label>
      <button type="submit">Submit</button>
    </form>
  )
}
```

`toUpperCase()` 那一行说明了受控的核心价值：值进入 state 之前你就能改它。这个位置可以做校验、截断长度、过滤非法字符、调整格式——都是非受控组件做不到的（非受控只能事后读 `ref` 再纠正，用户会看到字符闪一下）。

### 受控 vs 非受控

| | 受控 | 非受控 |
|---|---|---|
| 真值来源 | React state | DOM 节点 |
| 取值方式 | 直接读 state | `ref.current.value` |
| 即时校验 / 格式化 | 可以，在 `onChange` 里 | 只能事后纠正 |
| 动态改值 | 改 state 即可 | 要手动操作 DOM |
| 每次输入的开销 | 一次重渲染 | 无 |
| 适用场景 | 需要联动、校验、条件禁用的表单 | 大表单、富文本、`<input type="file">` |

最后一行值得展开。受控组件每敲一个字就重渲染一次，表单有几十个字段且每个字段都受控时，输入延迟是能感觉到的。而 `<input type="file">` 的值**只能由用户设置**，React 无法用 `value` 接管它——它天生只能非受控。

### React 19 之后，非受控表单重新变得合理

React 19 的 Actions 让表单可以这样写：

```jsx
import { useActionState } from 'react'

async function saveName(prevState, formData) {
  const name = formData.get('name')
  if (!name) return { error: '名字不能为空' }
  await submitToServer(name)
  return { ok: true }
}

function NameForm() {
  const [state, formAction, isPending] = useActionState(saveName, {})
  return (
    <form action={formAction}>
      <input name="name" />           {/* 非受控，不绑 value */}
      <button disabled={isPending}>{isPending ? '提交中…' : '提交'}</button>
      {state.error && <p>{state.error}</p>}
    </form>
  )
}
```

`action` 接管提交、`isPending` 给出等待态、成功后自动重置表单。省掉的是「每个字段一个 state + 一个 onChange + 手写 pending + 手写 try/catch」这一整套样板。浏览器原生表单行为还在，渐进增强也保住了。

结论不是「受控过时了」，而是：**需要逐字符干预的用受控，只需要提交时拿一次值的用 action**。以前没得选，现在有得选。

## ④ useEffect 与不可变性：依赖到底怎么比的

### 副作用是什么

组件的工作是「根据 props 和 state 算出 JSX」。除此之外的一切——请求数据、开订阅、操作 DOM、起定时器、打日志——都叫副作用。渲染函数必须是纯的，同样的输入永远给出同样的输出；副作用不能混在渲染里，否则会随重渲染以你不可控的次数执行。

`useEffect` 就是把副作用从渲染中剥离出来的位置，外加一个清理机制：effect 返回的函数会在组件卸载时、以及下一次 effect 执行**之前**跑。清理是必须的——定时器不清、订阅不退、请求不取消，都是内存泄漏。

### 依赖数组的三种写法

| 写法 | 执行时机 | 用途 |
|---|---|---|
| `useEffect(fn)` | 每次渲染后都跑 | 极少用，几乎总是写错了 |
| `useEffect(fn, [])` | 挂载后跑一次，卸载时清理 | 一次性初始化、全局订阅 |
| `useEffect(fn, [a, b])` | 挂载后跑一次；`a` 或 `b` 变化时再跑 | 跟随某个值重新执行 |

判断「变化」用的是 `Object.is`，比较的是**数组里每个元素本身**，不是元素的内容。原始类型（字符串、数字、布尔）比的是值，没问题；对象和数组比的是引用地址，这里就是坑。

### 引用不变，effect 就不会跑

<svg viewBox="0 0 680 280" width="100%" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif" role="img" aria-label="直接修改与不可变更新的依赖比较差异">
<rect width="680" height="280" rx="12" fill="#111827"/>
<text x="32" y="38" font-size="17" font-weight="600" fill="#F8FAFC">同一个「内容变了」，两种引用结果</text>
<rect x="32" y="60" width="300" height="196" rx="10" fill="#1A1420" stroke="#7F1D1D"/>
<text x="52" y="86" font-size="13.5" font-weight="600" fill="#F9A8D4">直接改（mutate）</text>
<rect x="52" y="100" width="116" height="34" rx="6" fill="#1E293B" stroke="#475569"/>
<text x="110" y="122" font-size="12" fill="#E2E8F0" text-anchor="middle">keyword: ""</text>
<line x1="174" y1="117" x2="206" y2="117" stroke="#F472B6" stroke-width="2"/>
<path d="M212 117 L203 112 L203 122 Z" fill="#F472B6"/>
<rect x="216" y="100" width="100" height="34" rx="6" fill="#1E293B" stroke="#475569"/>
<text x="266" y="122" font-size="12" fill="#E2E8F0" text-anchor="middle">同一地址</text>
<text x="52" y="160" font-size="12" fill="#94A3B8">filters.keyword = 'react'</text>
<text x="52" y="180" font-size="12" fill="#94A3B8">setFilters(filters)</text>
<text x="52" y="212" font-size="12.5" fill="#F9A8D4">Object.is → true</text>
<text x="52" y="234" font-size="12.5" fill="#F87171">effect 不重跑，页面停在旧数据</text>
<rect x="348" y="60" width="300" height="196" rx="10" fill="#0C1F1A" stroke="#065F46"/>
<text x="368" y="86" font-size="13.5" font-weight="600" fill="#7DD3FC">创建新对象（不可变）</text>
<rect x="368" y="100" width="116" height="34" rx="6" fill="#1E293B" stroke="#475569"/>
<text x="426" y="122" font-size="12" fill="#E2E8F0" text-anchor="middle">旧对象</text>
<line x1="490" y1="117" x2="522" y2="117" stroke="#38BDF8" stroke-width="2"/>
<path d="M528 117 L519 112 L519 122 Z" fill="#38BDF8"/>
<rect x="532" y="100" width="100" height="34" rx="6" fill="#0C4A6E" stroke="#38BDF8"/>
<text x="582" y="122" font-size="12" fill="#E0F2FE" text-anchor="middle">新地址</text>
<text x="368" y="160" font-size="12" fill="#94A3B8">setFilters(p =&gt; ({ ...p, keyword }))</text>
<text x="368" y="180" font-size="12" fill="#94A3B8">展开运算符复制一层</text>
<text x="368" y="212" font-size="12.5" fill="#7DD3FC">Object.is → false</text>
<text x="368" y="234" font-size="12.5" fill="#34D399">effect 按预期重跑</text>
</svg>

```jsx
const [filters, setFilters] = useState({ keyword: '', page: 1 })

// 错：引用没变
filters.keyword = 'react'      // 改的是原对象
setFilters(filters)            // 传回同一个引用，React 判定「没变化」，直接跳过重渲染

// 对：造新对象
setFilters((prev) => ({ ...prev, keyword: 'react' }))
```

即使用别的原因触发了重渲染，`useEffect` 在比较依赖时拿到的仍然是同一个引用，effect 一样不会重跑。表现就是「state 明明改了，请求没发出去」——这类 bug 不看引用地址很难想明白。

数组同理，用 `map` / `filter` / `concat` / 展开运算符这些**返回新数组**的方法，而不是 `push` / `splice` / `sort`（`sort` 会原地改）。

```jsx
setList((prev) => [...prev, item])          // 对
prev.push(item)                              // 错：同一个数组
```

### 一条原文没提、但更常见的误用

`useEffect` 的滥用比误用更多。两个判据：

- **能在渲染期算出来的，不要放进 state，也不要放 effect。** 过滤后的列表、拼接好的字符串、从 props 派生的值，直接在渲染函数里算。塞进 state 就多了一份需要同步的数据。
- **由用户动作触发的，放进事件处理器。** 点击后发请求，就该在 `onClick` 里发，不需要先 `setFlag(true)` 再让 effect 监听 `flag`。

`useEffect` 真正的位置是「同步外部系统」：订阅、定时器、非 React 管理的 DOM。想不清楚是不是这类，八成不需要它。

## ⑤ 状态管理选型：先问触发条件，再问库

### 六个层级，逐级触发

| 层级 | 解决什么 | 什么时候升级到下一级 |
|---|---|---|
| `useState` | 单个组件的局部状态 | 兄弟组件要共享 |
| 状态提升 | 少数紧密相关组件共享一份数据 | 中间层变成纯传声筒（≥3 层） |
| `useReducer` | 一个组件的状态逻辑复杂，或次态依赖前态 | 状态需要跨组件树共享 |
| Context | 跨层级共享低频更新的全局值 | 值更新频繁，或需要细粒度订阅 |
| Zustand | 中大型全局状态，要选择器级订阅 | 需要严格规范、时间旅行、异步中间件 |
| Redux (RTK) | 大型应用、多人长期维护、强约束 | —— |

### useReducer 的触发条件

不是「状态多了就用」，而是这三条之一：

- 多个子状态彼此关联，一起变才合法（比如 `loading` / `error` / `data` 三态互斥）。
- 下一个状态依赖上一个状态的值。
- 想把这套更新逻辑抽出来单独测试。

```jsx
function reducer(state, action) {
  switch (action.type) {
    case 'loading': return { status: 'loading', data: null, error: null }
    case 'success': return { status: 'success', data: action.data, error: null }
    case 'error':   return { status: 'error', data: null, error: action.error }
    default: throw new Error(`未知 action: ${action.type}`)
  }
}

const [state, dispatch] = useReducer(reducer, { status: 'idle', data: null, error: null })
```

三态互斥的场景用 `useState` 写，很容易出现 `loading: true, error: 'xx'` 这种自相矛盾的组合。reducer 把所有合法转移收敛到一处，非法状态从源头就构造不出来。

### Context 的性能陷阱

Context 只做一件事：省掉逐层传 props。它**不是**状态管理方案——状态仍然要 `useState` / `useReducer` 持有，Context 只负责运输。

坑在于：Provider 的 `value` 一变，**所有消费者全部重渲染**，哪怕某个组件只用了其中 `theme` 一个字段。所以：

- 适合放低频变化的值：主题、语言、当前用户、路由配置。
- 不适合放高频变化的值：鼠标位置、滚动位置、实时输入。
- 值必须用 `useMemo` 包住，否则父组件每次渲染都会造出新对象，等于每次都在通知所有消费者。

React 19 起可以直接把 `<Context>` 当 Provider 用，不用再写 `<Context.Provider>`：

```jsx
<ThemeContext value={theme}>{children}</ThemeContext>
```

### Redux 现在应该写 RTK

参考资料里「Action → Middleware → Reducer → Store」这个链路是**心智模型**，不是 2026 年的代码形态。手写 action type 常量、switch reducer、`combineReducers` 那一套已经被 Redux Toolkit 取代，官方文档明确建议新项目直接用 RTK：

```js
import { createSlice, configureStore } from '@reduxjs/toolkit'

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [] },
  reducers: {
    added(state, action) {
      state.items.push(action.payload)   // Immer 接管，写法可变、产物不可变
    },
  },
})

export const { added } = cartSlice.actions
export const store = configureStore({ reducer: { cart: cartSlice.reducer } })
```

`state.items.push()` 那行看着像直接改，实际是 Immer 的 draft，产出的是新对象——所以第 ④ 节讲的不可变性规则没被破坏，只是**写法上不用你手写了**。这一点常被误读成「Redux 允许 mutate 了」。

Redux 真正值钱的地方还是那三样：DevTools 的时间旅行、成熟的异步中间件、跨团队统一的代码规范。如果你的项目只有一两个全局状态，为这三样付出的样板成本不划算。

### 决策路径

按顺序问自己四个问题，第一个答「是」的地方就停下：

1. **只有当前组件用？** → `useState`，到此为止。
2. **几个相邻组件共享？** → 状态提升，回调往下递。
3. **跨 3 层以上、但更新不频繁？** → Context + `useState`/`useReducer`，记得 `useMemo`。
4. **全局状态多、需要选择器级订阅？** → Zustand（默认选它，API 轻、TS 友好、`create` 一个 store 就完事）。
5. **多人长期维护、要强制规范、要时间旅行调试？** → Redux Toolkit。

Zustand 的用法看一眼就够：

```js
import { create } from 'zustand'

const useCart = create((set) => ({
  items: [],
  add: (item) => set((s) => ({ items: [...s.items, item] })),
}))

// 组件里只订阅长度：其他字段变化不会触发这个组件重渲染
const count = useCart((s) => s.items.length)
```

那个选择器是关键。Zustand 和 Redux 都能做细粒度订阅，Context 不能——这是选型时最实际的差别。

## 收尾

按依赖关系串一遍，这五件事其实是一条链：

- **单向数据流**定方向：写操作只能发生在持有状态的地方。
- **状态提升**定位置：共享状态只有一份，放在最近的公共祖先。
- **受控组件**定归属：表单的真值在 state，DOM 只做投影和上报。
- **`useEffect` + 不可变更新**定时机：依赖靠引用比较，所以要造新对象。
- **状态管理选型**定边界：先问触发条件，再问要不要库。

最常见的两个错误方向相反，但同源：把能算出来的东西塞进 state（多一份要同步的数据），以及在只有两处共享时引入状态库（多一层要维护的抽象）。**能少一份状态就少一份**，比换什么库都管用。

## 参考资料

- 原文：[React核心概念：单向数据流、状态提升、受控组件、副作用与状态管理策略](https://mp.weixin.qq.com/s/8WVv2_STI9nFz4YGjkpVew)（土豆学代码，2025-06-04）。本文按「数据流向」重排了结构，示例由类组件改写为函数组件 + Hooks，并补充了 React 19 Actions、RTK 与 Context 性能相关的判断。
- [组件和 Props](https://react.dev/learn/passing-props-to-a-component) · [State：组件的记忆](https://react.dev/learn/state-a-components-memory)
- [在组件间共享状态（状态提升）](https://react.dev/learn/sharing-state-between-components) · [受控与非受控组件](https://react.dev/learn/managing-state#controlled-and-uncontrolled-components)
- [`useEffect` 参考](https://react.dev/reference/react/useEffect) · [更新 state 中的对象](https://react.dev/learn/updating-objects-in-state) · [更新 state 中的数组](https://react.dev/learn/updating-arrays-in-state)
- [`useReducer` 参考](https://react.dev/reference/react/useReducer) · [用 Context 深层传递数据](https://react.dev/learn/passing-data-deeply-with-context)
- [Zustand](https://github.com/pmndrs/zustand) · [Redux](https://redux.js.org/) · [React Redux](https://react-redux.js.org/)
