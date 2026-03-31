# 板块概念轮动监控系统 - StockFlow

## 1. Concept & Vision

一个专业的A股板块概念轮动监控工具，帮助用户追踪资金流向、发现板块轮动机会。用户自主管理数据（因免费数据源限制），通过量价关系分析捕捉资金高低切的切换时机。界面风格：专业、简洁、数据驱动，带有科技感的深色主题。

## 2. Design Language

### Aesthetic Direction
现代互联网风格，参考现代Dashboard设计，强调清晰易读、信息层次分明。更大的字体、更明亮的配色、更舒适的视觉体验。

### Color Palette
- **Background**: `#f5f7fa` (浅灰背景)
- **Surface**: `#ffffff` (卡片白)
- **Border**: `#e5e7eb` (边框灰)
- **Primary**: `#1677ff` (品牌蓝)
- **Success/Green**: `#52c41a` (上涨绿)
- **Danger/Red**: `#ff4d4f` (下跌红)
- **Warning**: `#faad14` (警示黄)
- **Text Primary**: `#1f2937` (深灰文字)
- **Text Secondary**: `#6b7280` (次要灰)
- **Text Muted**: `#9ca3af` (辅助灰)

### Typography
- **Primary Font**: `'JetBrains Mono', 'Fira Code', monospace` (数字/代码)
- **Secondary Font**: `'Inter', -apple-system, sans-serif` (正文)
- 数字使用等宽字体便于对齐

### Spatial System
- Base unit: 4px
- Card padding: 16px
- Gap between cards: 12px
- Section margin: 24px

### Motion Philosophy
- 数据更新：0.3s ease-out 渐变闪烁
- 卡片hover：translateY(-2px) + box-shadow增强
- 状态切换：0.2s ease-out
- 数值变化：颜色闪烁提示（红涨绿跌）

## 3. Layout & Structure

### 页面结构
```
┌─────────────────────────────────────────────────────────┐
│ Header: Logo + 标题 + 当前时间 + 全局状态               │
├─────────────────────────────────────────────────────────┤
│ ┌─────────────────┐ ┌─────────────────────────────────┐ │
│ │                 │ │                                 │ │
│ │  板块选择侧边栏   │ │       主监控区域                │ │
│ │  (我关注的板块)   │ │   (量价仪表盘 / 轮动图谱)       │ │
│ │                 │ │                                 │ │
│ │  - 板块列表      │ │                                 │ │
│ │  - ETF列表      │ │                                 │ │
│ │  - 添加/删除    │ │                                 │ │
│ │                 │ │                                 │ │
│ └─────────────────┘ └─────────────────────────────────┘ │
├─────────────────────────────────────────────────────────┤
│ 底部：数据更新日志 + 快捷操作                            │
└─────────────────────────────────────────────────────────┘
```

### 响应式策略
- Desktop (>1200px): 三栏布局
- Tablet (768-1200px): 侧边栏可折叠
- Mobile (<768px): 单栏，底部Tab切换

## 4. Features & Interactions

### 4.1 板块/概念管理
- **添加板块**: 点击"+"按钮，弹出搜索框搜索全市场板块，选择后添加到监控列表
- **编辑板块数据**: 点击板块卡片展开详情，手动输入：
  - 今日涨跌幅 (%)
  - 成交量 (手/万手)
  - 资金净流入 (万/亿)
  - 换手率 (%)
  - 龙头股涨跌幅
- **删除板块**: 长按/右键删除，支持确认对话框
- **排序**: 按涨跌幅/资金流入/成交量排序

### 4.2 ETF监控
- 每个板块关联一个或多个ETF
- ETF详情页显示：
  - 成分股数量
  - 平均涨跌幅
  - 溢价率
  - 成交量

### 4.3 轮动规则引擎
- **涨跌幅阈值**: 设置板块涨跌到多少%标记为"涨多"
- **回调预警**: 当板块连续上涨超过阈值，标记为"注意回调"
- **资金高低切指示**:
  - 显示"资金从XX板块流出，流入XX板块"
  - 基于用户输入的资金流入数据对比
- **轮动日历**: 记录历史轮动规律（用户手动标注）

### 4.4 可视化
- **板块涨跌幅排行榜**: 横向柱状图
- **资金流向图**: 水平条形图，显示净流入/流出
- **轮动关系图**: 简化的流程图展示板块间资金流向
- **量价走势图**: 用户手动输入数据点，生成简单折线图

### 4.5 数据持久化
- LocalStorage存储用户数据
- 支持导出/导入JSON
- 预留后端API接口（未来扩展）

## 5. Component Inventory

### Header
- Logo + 标题 "StockFlow"
- 当前时间（每秒更新）
- 数据最后更新时间
- 状态指示器（正常/同步中/错误）

### Sidebar
- **Section: 我的板块**
  - 板块卡片列表
  - 每个卡片显示：名称、涨跌幅、资金流向箭头
  - 拖拽排序
- **Section: 我的ETF**
  - ETF列表
- **添加按钮**: "+ 添加板块"
- **全市场板块搜索**: 弹窗选择

### SectorCard
- States: default, hover, selected, warning(涨多), danger(跌多)
- 显示：名称、涨跌幅(大字号)、资金流向、更新时间
- Hover: 显示完整数据tooltip
- Click: 展开详情面板

### DataEntryModal
- 弹窗表单编辑板块数据
- 字段：涨跌幅、成交量、资金流入、换手率、龙头股涨跌
- 保存/取消按钮
- 数据校验（数值格式）

### ETFCard
- ETF名称 + 代码
- 关联板块标签
- 涨跌幅 + 成交量

### FlowChart
- 简化的资金流向可视化
- 箭头表示资金流动方向
- 节点大小表示资金量

### PriceVolumeChart
- 基于Chart.js的折线图
- 显示价格和成交量走势
- 支持多板块对比

### RankingBar
- 横向柱状图
- 涨跌幅排名
- 可交互点击查看详情

## 6. Technical Approach

### 框架选择
- **React 18** + Vite
- **状态管理**: React Context + useReducer
- **样式**: Tailwind CSS (快速开发深色主题)
- **图表**: Chart.js + react-chartjs-2
- **图标**: Lucide React
- **存储**: localStorage + localForage

### 项目结构
```
src/
├── components/
│   ├── Header/
│   ├── Sidebar/
│   ├── SectorCard/
│   ├── DataEntryModal/
│   ├── ETFCard/
│   ├── FlowChart/
│   ├── PriceVolumeChart/
│   └── RankingBar/
├── context/
│   ├── SectorContext.tsx
│   └── ThemeContext.tsx
├── hooks/
│   ├── useLocalStorage.ts
│   └── useSectors.ts
├── data/
│   └── allSectors.ts  // 全市场板块概念列表
├── utils/
│   └── rotationRules.ts  // 轮动规则逻辑
├── types/
│   └── index.ts
├── App.tsx
└── main.tsx
```

### 数据模型
```typescript
interface Sector {
  id: string;
  name: string;
  code: string;  // 板块代码
  type: 'concept' | 'industry';  // 概念/行业
  data: {
    changePercent: number;  // 涨跌幅
    volume: number;        // 成交量
    netFlow: number;       // 资金净流入(万)
    turnoverRate: number;  // 换手率
    leaderChange: number;  // 龙头股涨跌
  };
  lastUpdate: string;
  status: 'normal' | 'overbought' | 'oversold';  // 状态
  isMonitored: boolean;
}

interface ETF {
  id: string;
  name: string;
  code: string;
  linkedSectors: string[];  // 关联板块ID
  data: {
    changePercent: number;
    volume: number;
    premium: number;  // 溢价率
  };
}

interface RotationEvent {
  id: string;
  fromSector: string;
  toSector: string;
  timestamp: string;
  reason: string;
}
```

### 轮动规则引擎
```typescript
// 规则配置
const RULES = {
  overboughtThreshold: 5,    // 涨超5%标记为涨多
  oversoldThreshold: -3,     // 跌超3%标记为超卖
  flowThreshold: 10000,     // 资金流入超1亿为大幅流入
};

// 状态计算
function calculateSectorStatus(sector: Sector): SectorStatus {
  const { changePercent, netFlow } = sector.data;
  
  if (changePercent >= RULES.overboughtThreshold) {
    return 'overbought';
  }
  if (changePercent <= RULES.oversoldThreshold) {
    return 'oversold';
  }
  return 'normal';
}
```

## 7. 全市场板块概念数据

预置约200个热门板块概念，按类型分类：

### 行业板块 (约80个)
- 科技类：半导体、新能源、软件服务、电子信息、通信设备
- 消费类：白酒、食品饮料、家电、纺织服装、旅游酒店
- 金融类：银行、证券、保险、多元金融
- 周期类：钢铁、煤炭、有色金属、化工、房地产
- 制造类：汽车零部件、通用设备、专用设备、军工
- 基建类：建筑工程、工程机械、水泥、铁路公路
- 农业类：种植业、渔业、林业、饲料
- 医药类：中药、化学制药、生物制药、医疗器械
- 公用事业：电力、燃气、水务、环保

### 概念板块 (约120个)
- 科技前沿：人工智能、数字经济、云计算、大数据、物联网
- 新能源：锂电池、光伏、风电、储能、氢能源
- 半导体：芯片、第三代半导体、半导体设备
- 汽车：新能源汽车、自动驾驶、锂电池、充电桩
- 医药健康：疫苗、CRO、医疗服务、医美
- 消费升级：免税、社区团购、直播带货、宠物经济
- 元宇宙：虚拟现实、增强现实、游戏
- 国防军工：军工、军民融合、大飞机、卫星导航
- 碳中和：碳交易、节能环保、绿色电力
- 其他热门：元宇宙、Web3、NFT、区块链、数字货币等

用户可从预置列表中选择关注的板块，添加到个人监控面板。

---

## 8. 数据采集爬虫 (Playwright)

### 功能概述
使用 Playwright 浏览器自动化框架模拟人类操作，从东方财富获取板块数据。

### 文件位置
```
scripts/crawler/scraper.ts
```

### 反爬虫策略（模拟人类行为）
- 随机鼠标移动轨迹（而非直接跳转）
- 随机延迟（100ms - 5s 不等）
- 模拟人类滚动页面
- 随机点击位置偏移
- 移除 webdriver 特征

### 运行方式
```bash
npm run scrape
```

### 输出数据
采集的数据保存至 `data/` 目录：
- `sectors_YYYY-MM-DDTHH-MM-SS.json` - 概念板块数据
- `industries_YYYY-MM-DDTHH-MM-SS.json` - 行业板块数据

### 数据格式
```json
{
  "timestamp": "2024-01-15T10:30:00.000Z",
  "count": 50,
  "data": [
    {
      "name": "人工智能",
      "code": "BK1234",
      "price": "1500.00",
      "changePercent": "+2.35%",
      "volume": "5000万",
      "turnover": "3.25%"
    }
  ]
}
```

### 免责声明
此爬虫仅供学习研究使用，请遵守网站 robots.txt 和服务条款。数据采集可能受法律约束，请自行评估风险。
