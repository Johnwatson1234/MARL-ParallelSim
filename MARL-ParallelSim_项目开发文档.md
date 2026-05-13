# 项目开发文档

# 《MARL-ParallelSim：基于并行计算与强化学习的 2D 多智能体交互系统》

> 原始项目名称：**《基于并行计算与强化学习的 2D 多智能体交互系统》**  
> 项目定位：科研型 / 论文型 / 可视化展示型项目  
> 核心关键词：2D 多智能体系统、并行计算、CUDA、强化学习、路径规划、多线程调度、实时交互、轨迹可视化、策略评估、仿真平台  
> 主体开发语言：**Python**  
> 推荐交付方式：先由 **Antigravity** 完成功能设计、前端页面、交互原型和可视化；再由 **Codex** 完成后端、算法、接口、联调和工程落地。

---

## 1. 项目总目标

本项目拟构建一个面向复杂场景路径规划与智能体协同决策的 **2D 多智能体实时交互仿真系统**。系统以 Python 为核心开发语言，结合 CUDA 并行计算、多线程任务调度和轻量强化学习算法，实现多个智能体在二维空间中的避障、追踪、协作、竞争、路径规划与策略进化。

该项目不是单纯的“2D 小游戏”或“仿真动画”，而是一个具有科研包装价值的 **多智能体强化学习实验平台**。其重点在于：

1. 构建一个可解释的 2D 多智能体交互环境；
2. 将规则决策与轻量强化学习策略融合；
3. 利用并行计算提升多智能体仿真速度；
4. 设计可视化界面展示智能体行为、轨迹、奖励变化、碰撞率、路径效率等指标；
5. 形成一个可以用于论文、简历、面试展示和科研项目包装的完整系统。

---

## 2. 项目一句话介绍

本项目基于 Python、CUDA 并行计算与轻量强化学习方法，设计并实现一个 2D 多智能体实时交互仿真系统，通过规则决策与强化学习策略融合，提升复杂动态场景下的路径规划效率，并提供轨迹热力图、奖励曲线、策略对比和多智能体交互过程的可视化分析能力。

---

## 3. 推荐项目名称

### 中文名称

**《基于并行计算与强化学习的 2D 多智能体交互仿真系统》**

### 英文名称

**MARL-ParallelSim: A CUDA-Accelerated 2D Multi-Agent Interaction and Reinforcement Learning Simulation System**

### 简历项目名称

**MARL-ParallelSim：CUDA 加速的 2D 多智能体强化学习交互仿真平台**

### 论文型项目名称

**A Parallel Computing and Reinforcement Learning Based 2D Multi-Agent Interaction System for Dynamic Path Planning**

---

## 4. 项目核心创新点

### 4.1 理论创新一：规则决策与轻量强化学习融合的混合策略模型

传统多智能体路径规划通常有两类方法：

1. 基于规则的方法：如 A*、Dijkstra、人工势场法、Boids 规则、避障规则；
2. 基于强化学习的方法：如 Q-Learning、DQN、PPO、多智能体强化学习。

本项目不直接使用单一策略，而是构建一种 **Hybrid Policy 混合决策机制**：

\[
\pi_{hybrid}(a|s)=\lambda \pi_{rule}(a|s)+(1-\lambda)\pi_{rl}(a|s)
\]

其中：

- \(\pi_{rule}\)：规则策略，例如避障、朝目标移动、保持队形；
- \(\pi_{rl}\)：强化学习策略，例如 DQN 或轻量 Q-learning；
- \(\lambda\)：规则策略和学习策略的动态融合权重；
- \(s\)：当前状态；
- \(a\)：智能体动作。

该机制的意义在于：  
在训练初期依赖规则保证基本可用性，在训练后期逐渐提高强化学习策略权重，使智能体能够学习更优的路径选择和交互行为。

---

### 4.2 理论创新二：面向多智能体交互的局部观测状态建模

每个智能体的状态不只包括自己的位置，还包括邻近智能体、障碍物、目标点、速度方向、距离关系等信息。

单个智能体 \(i\) 的状态可定义为：

\[
s_i(t)=[p_i(t), v_i(t), g_i, O_i(t), N_i(t), d_i(t)]
\]

其中：

- \(p_i(t)\)：智能体当前位置；
- \(v_i(t)\)：当前速度或移动方向；
- \(g_i\)：目标点位置；
- \(O_i(t)\)：局部障碍物观测；
- \(N_i(t)\)：邻近智能体集合；
- \(d_i(t)\)：到目标点的距离。

该设计体现了多智能体系统中的 **局部感知、有限视野、邻域交互** 特征，比简单的全局坐标移动更加接近真实场景。

---

### 4.3 理论创新三：基于交互图的多智能体关系建模

将多个智能体之间的空间关系建模为动态图：

\[
G_t=(V_t,E_t)
\]

其中：

- \(V_t\)：所有智能体节点；
- \(E_t\)：智能体之间的交互边；
- 如果两个智能体距离小于阈值 \(r\)，则建立边连接。

边权可以定义为：

\[
w_{ij}=\frac{1}{dist(i,j)+\epsilon}
\]

距离越近，交互权重越大。该图结构可用于：

1. 碰撞风险判断；
2. 局部拥堵检测；
3. 群体行为分析；
4. 后续扩展到图神经网络 GNN；
5. 可视化智能体之间的动态交互关系。

---

### 4.4 理论创新四：CUDA 并行加速的多智能体状态更新机制

在传统 Python 循环中，如果有大量智能体，每一帧都需要逐个计算位置、速度、奖励和碰撞检测，效率较低。

本项目将智能体状态更新过程改造为矩阵化并行计算：

\[
P_{t+1}=P_t + A_t \cdot \Delta t
\]

其中：

- \(P_t\)：所有智能体的位置矩阵；
- \(A_t\)：所有智能体动作矩阵；
- \(\Delta t\)：时间步长。

通过 NumPy、CuPy、Numba CUDA 或 PyTorch Tensor 实现 GPU 并行加速，使多个智能体的位置更新、距离计算、碰撞判断和奖励计算可以并行执行。

---

### 4.5 理论创新五：多模态仿真数据融合分析

本项目中的“多模态”不是简单堆叠图片、文本和视频，而是将仿真系统产生的多种数据源统一分析：

1. **空间模态**：地图、障碍物、目标点、智能体位置；
2. **轨迹模态**：智能体移动路径、路径长度、转向次数；
3. **行为模态**：动作选择、避障、追踪、协作、碰撞；
4. **奖励模态**：即时奖励、累计奖励、平均奖励；
5. **图结构模态**：智能体交互图、邻接矩阵、局部拥堵关系；
6. **时间序列模态**：每一轮 episode 的训练指标变化。

最终系统通过可视化面板呈现这些模态，从而形成一个面向科研分析的多模态交互平台。

---

## 5. 项目应用场景

该项目可以包装为以下方向：

1. **智能路径规划实验平台**
   - 多机器人路径规划；
   - 仓储物流机器人调度；
   - 无人机群协同路径规划；
   - 游戏 AI 行为仿真。

2. **多智能体强化学习教学平台**
   - 展示强化学习中的状态、动作、奖励；
   - 展示智能体如何从随机探索逐渐学习更优路径；
   - 展示规则策略和学习策略的差异。

3. **高性能仿真计算平台**
   - 展示 CUDA 并行计算对大规模智能体仿真的加速效果；
   - 对比 CPU 串行、CPU 多线程、GPU 并行三种模式。

4. **科研论文辅助平台**
   - 生成实验数据；
   - 输出训练曲线；
   - 输出路径效率对比；
   - 输出碰撞率、成功率、平均奖励等指标。

---

## 6. 系统总体架构

推荐采用前后端分离架构。

```text
MARL-ParallelSim
│
├── frontend/                    # Antigravity 负责
│   ├── 2D 仿真可视化界面
│   ├── 参数配置页面
│   ├── 策略对比页面
│   ├── 训练过程可视化页面
│   ├── 实验结果 Dashboard
│   └── API Mock 与交互原型
│
├── backend/                     # Codex 负责
│   ├── FastAPI 后端服务
│   ├── WebSocket 实时数据推送
│   ├── 仿真环境模块
│   ├── 强化学习算法模块
│   ├── CUDA 并行计算模块
│   ├── 实验数据管理模块
│   └── 前后端接口联调
│
├── core/
│   ├── environment.py           # 2D 环境
│   ├── agent.py                 # 智能体模型
│   ├── policy.py                # 规则策略 + RL 策略
│   ├── reward.py                # 奖励函数
│   ├── cuda_engine.py           # GPU 并行计算
│   ├── scheduler.py             # 多线程调度
│   └── metrics.py               # 指标计算
│
├── experiments/
│   ├── train_dqn.py
│   ├── train_qlearning.py
│   ├── compare_cpu_gpu.py
│   ├── compare_rule_rl.py
│   └── ablation_experiment.py
│
├── data/
│   ├── maps/
│   ├── logs/
│   ├── models/
│   └── results/
│
├── docs/
│   ├── project_design.md
│   ├── api_design.md
│   ├── algorithm_design.md
│   └── experiment_report.md
│
└── README.md
```

---

## 7. 技术栈设计

### 7.1 核心语言

- Python 3.10+
- NumPy
- PyTorch
- Numba / CuPy
- FastAPI
- WebSocket
- Matplotlib / Plotly
- Pydantic
- SQLite / MySQL

---

### 7.2 推荐前端方案

如果需要界面漂亮，推荐：

- React + TypeScript + Vite
- Tailwind CSS
- ECharts / Recharts
- Canvas / SVG / PixiJS
- WebSocket 实时刷新

如果要求尽量 Python 化，可以使用：

- NiceGUI
- Streamlit
- Gradio

但是从“简历展示效果”和“系统完整度”角度，推荐使用：

> **前端：React + TypeScript + Tailwind + ECharts**  
> **后端：Python FastAPI + PyTorch/CuPy/Numba**

---

### 7.3 后端技术栈

- FastAPI：提供 REST API；
- WebSocket：实时推送智能体状态；
- PyTorch：强化学习模型训练；
- NumPy：CPU 矩阵计算；
- CuPy / Numba：GPU 并行加速；
- SQLite：轻量实验记录；
- MySQL：如果需要包装成完整工程项目；
- Uvicorn：运行服务；
- Pydantic：接口数据校验。

---

## 8. 核心功能模块

### 8.1 地图编辑与环境配置模块

功能要求：

1. 支持创建二维网格地图；
2. 支持设置地图尺寸；
3. 支持添加障碍物；
4. 支持设置智能体数量；
5. 支持设置目标点；
6. 支持随机生成障碍物；
7. 支持保存地图配置；
8. 支持加载历史地图。

参数示例：

```json
{
  "map_width": 100,
  "map_height": 100,
  "agent_count": 50,
  "obstacle_count": 80,
  "target_mode": "multi-target",
  "max_steps": 500
}
```

---

### 8.2 多智能体仿真模块

功能要求：

1. 多智能体同时移动；
2. 每个智能体有独立起点和终点；
3. 支持智能体之间的碰撞检测；
4. 支持障碍物避让；
5. 支持实时轨迹记录；
6. 支持暂停、继续、重置、加速；
7. 支持仿真帧率控制。

每个智能体至少包含：

```python
class Agent:
    id: int
    position: tuple
    velocity: tuple
    target: tuple
    state: dict
    reward: float
    done: bool
```

---

### 8.3 规则策略模块

规则策略用于保证系统初始阶段可运行，也用于和强化学习策略进行对比。

推荐实现：

1. 朝目标移动策略；
2. 避障策略；
3. 避免智能体碰撞策略；
4. 随机探索策略；
5. A* 路径规划策略；
6. 人工势场法策略。

规则策略评分指标：

- 平均路径长度；
- 到达成功率；
- 平均耗时；
- 碰撞次数；
- 路径平滑度。

---

### 8.4 强化学习模块

建议先实现轻量版本，保证项目可跑通。

第一阶段：

- Q-Learning；
- DQN；
- epsilon-greedy 探索；
- experience replay；
- target network。

第二阶段：

- PPO；
- Multi-Agent DQN；
- 参数共享策略；
- 集中训练、分散执行。

状态空间设计：

```text
state = [
    agent_x,
    agent_y,
    target_x,
    target_y,
    nearest_obstacle_distance,
    nearest_agent_distance,
    previous_action,
    step_count
]
```

动作空间设计：

```text
0: 上
1: 下
2: 左
3: 右
4: 停止
```

奖励函数设计：

```text
+100  到达目标
-100  碰撞障碍物
-50   与其他智能体碰撞
-1    每移动一步
+5    距离目标更近
-5    距离目标更远
```

---

### 8.5 CUDA 并行加速模块

该模块是项目的重要包装点，不能只停留在“用了 Python”。

需要实现三种计算模式对比：

1. CPU 串行模式；
2. CPU 多线程模式；
3. GPU 并行模式。

对比指标：

- 每秒仿真步数；
- 单轮 episode 运行时间；
- 100 个智能体运行时间；
- 500 个智能体运行时间；
- 1000 个智能体运行时间；
- GPU 加速比。

加速比公式：

\[
Speedup=\frac{T_{CPU}}{T_{GPU}}
\]

前端需要展示：

- CPU 耗时；
- GPU 耗时；
- 加速比柱状图；
- 智能体数量与运行时间关系折线图。

---

### 8.6 多线程调度模块

多线程用于将仿真、训练、日志记录、前端推送解耦。

建议线程划分：

```text
Simulation Thread       负责环境状态更新
Training Thread         负责强化学习训练
WebSocket Thread        负责向前端推送状态
Logging Thread          负责保存轨迹和实验数据
Metric Thread           负责实时统计指标
```

这样可以包装为：

> 本项目采用多线程任务调度机制，将仿真计算、模型训练、可视化推送与日志记录解耦，提高系统实时性与可扩展性。

---

### 8.7 可视化分析模块

前端必须重点做漂亮，因为这是项目展示价值最高的部分。

建议包含以下页面：

#### 页面 1：首页 / 项目总览

展示内容：

- 项目名称；
- 核心技术标签；
- 系统架构图；
- 当前仿真状态；
- 当前智能体数量；
- 当前训练轮数；
- 当前平均奖励；
- 当前成功率。

---

#### 页面 2：2D 实时仿真页面

展示内容：

- 2D 地图；
- 智能体位置；
- 障碍物；
- 目标点；
- 智能体移动轨迹；
- 智能体碰撞提示；
- 实时速度；
- 暂停 / 继续 / 重置按钮；
- 仿真倍速控制。

---

#### 页面 3：策略配置页面

展示内容：

- 选择策略：
  - Rule-based；
  - A*；
  - Q-Learning；
  - DQN；
  - Hybrid Policy；
- 设置智能体数量；
- 设置地图尺寸；
- 设置障碍物密度；
- 设置训练轮数；
- 设置学习率；
- 设置 epsilon；
- 设置奖励参数。

---

#### 页面 4：训练监控 Dashboard

展示内容：

- episode-reward 曲线；
- success rate 曲线；
- collision rate 曲线；
- average path length 曲线；
- loss 曲线；
- epsilon 衰减曲线；
- 当前训练状态。

---

#### 页面 5：并行计算性能分析页面

展示内容：

- CPU 串行耗时；
- CPU 多线程耗时；
- GPU 并行耗时；
- 加速比；
- 智能体数量与运行时间关系；
- 不同计算模式性能对比柱状图。

---

#### 页面 6：实验结果与论文图表页面

展示内容：

- 策略对比表；
- 消融实验结果；
- 轨迹热力图；
- 碰撞分布图；
- 路径效率统计；
- 一键导出实验结果 CSV；
- 一键导出图表 PNG。

---

## 9. 前后端 API 设计

### 9.1 创建仿真实验

```http
POST /api/simulation/create
```

请求体：

```json
{
  "map_width": 100,
  "map_height": 100,
  "agent_count": 50,
  "obstacle_density": 0.15,
  "policy": "hybrid",
  "compute_mode": "gpu"
}
```

返回：

```json
{
  "simulation_id": "sim_001",
  "status": "created"
}
```

---

### 9.2 启动仿真

```http
POST /api/simulation/start
```

```json
{
  "simulation_id": "sim_001"
}
```

---

### 9.3 暂停仿真

```http
POST /api/simulation/pause
```

---

### 9.4 重置仿真

```http
POST /api/simulation/reset
```

---

### 9.5 获取当前智能体状态

```http
GET /api/simulation/state/{simulation_id}
```

返回：

```json
{
  "step": 120,
  "agents": [
    {
      "id": 1,
      "x": 12,
      "y": 35,
      "target_x": 90,
      "target_y": 80,
      "reward": 12.5,
      "done": false
    }
  ]
}
```

---

### 9.6 WebSocket 实时推送

```text
ws://localhost:8000/ws/simulation/{simulation_id}
```

推送内容：

```json
{
  "type": "frame",
  "step": 121,
  "agents": [],
  "metrics": {
    "success_rate": 0.72,
    "collision_rate": 0.08,
    "average_reward": 35.6
  }
}
```

---

### 9.7 启动训练

```http
POST /api/train/start
```

请求体：

```json
{
  "algorithm": "dqn",
  "episodes": 1000,
  "learning_rate": 0.001,
  "gamma": 0.99,
  "epsilon": 1.0,
  "batch_size": 64
}
```

---

### 9.8 获取训练指标

```http
GET /api/train/metrics
```

返回：

```json
{
  "episode": 250,
  "average_reward": 78.2,
  "loss": 0.032,
  "success_rate": 0.81,
  "collision_rate": 0.05
}
```

---

## 10. 数据库设计

如果项目只是展示，可以使用 SQLite。  
如果包装为完整工程项目，可以使用 MySQL。

### 10.1 simulation 表

| 字段名 | 类型 | 含义 |
|---|---|---|
| id | int | 主键 |
| simulation_id | varchar | 仿真实验 ID |
| map_width | int | 地图宽度 |
| map_height | int | 地图高度 |
| agent_count | int | 智能体数量 |
| policy | varchar | 策略类型 |
| compute_mode | varchar | 计算模式 |
| created_at | datetime | 创建时间 |

---

### 10.2 agent_trajectory 表

| 字段名 | 类型 | 含义 |
|---|---|---|
| id | int | 主键 |
| simulation_id | varchar | 仿真实验 ID |
| agent_id | int | 智能体 ID |
| step | int | 时间步 |
| x | float | x 坐标 |
| y | float | y 坐标 |
| reward | float | 当前奖励 |
| action | int | 当前动作 |

---

### 10.3 training_metrics 表

| 字段名 | 类型 | 含义 |
|---|---|---|
| id | int | 主键 |
| experiment_id | varchar | 训练实验 ID |
| episode | int | 训练轮数 |
| reward | float | 回合奖励 |
| loss | float | 损失值 |
| success_rate | float | 成功率 |
| collision_rate | float | 碰撞率 |
| path_length | float | 平均路径长度 |

---

## 11. Antigravity 负责内容

> 执行顺序：先让 Antigravity 做。  
> 核心目标：先把项目“看起来像一个高级科研系统”，先完成页面、交互、功能结构、可视化原型。

---

### 11.1 Antigravity 第一阶段：功能设计

Antigravity 需要完成以下内容：

1. 拆解项目功能；
2. 设计系统页面结构；
3. 设计用户操作流程；
4. 设计前端交互逻辑；
5. 设计可视化面板；
6. 设计接口 Mock 数据；
7. 先使用假数据把页面跑起来。

要求 Antigravity 先不要纠结后端算法是否完全实现，而是先完成：

- 页面完整；
- 交互完整；
- 可视化完整；
- 数据结构预留完整；
- API 调用位置预留完整。

---

### 11.2 Antigravity 第二阶段：前端页面实现

建议 Antigravity 实现以下页面：

```text
frontend/pages/
├── HomeDashboard.tsx
├── SimulationCanvas.tsx
├── PolicyConfig.tsx
├── TrainingMonitor.tsx
├── ParallelPerformance.tsx
├── ExperimentReport.tsx
└── SystemArchitecture.tsx
```

页面要求：

1. 使用现代科研系统风格；
2. 卡片式布局；
3. 深色科技风或浅色学术风均可；
4. 图表必须丰富；
5. 2D 仿真画布必须清晰；
6. 所有参数都可以在侧边栏设置；
7. 所有图表先使用 Mock 数据；
8. 后续由 Codex 接入真实后端。

---

### 11.3 Antigravity 第三阶段：前端组件设计

建议组件：

```text
frontend/components/
├── AgentMapCanvas.tsx
├── AgentStatusPanel.tsx
├── RewardCurve.tsx
├── CollisionRateChart.tsx
├── SuccessRateChart.tsx
├── PathHeatmap.tsx
├── ComputeModeCompareChart.tsx
├── PolicySelector.tsx
├── SimulationControlBar.tsx
├── ExperimentTable.tsx
└── ArchitectureDiagram.tsx
```

---

### 11.4 Antigravity 第四阶段：前端数据结构设计

前端需要先定义 TypeScript 类型：

```typescript
export interface AgentState {
  id: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  reward: number;
  done: boolean;
  collided: boolean;
}

export interface SimulationMetrics {
  step: number;
  successRate: number;
  collisionRate: number;
  averageReward: number;
  averagePathLength: number;
}

export interface TrainingMetric {
  episode: number;
  reward: number;
  loss: number;
  successRate: number;
  collisionRate: number;
}
```

如果坚持纯 Python 前端，则 Antigravity 可以改为 NiceGUI / Streamlit 版本，但展示效果一般不如 React。

---

### 11.5 给 Antigravity 的完整提示词

可以直接复制以下提示词给 Antigravity：

```text
你现在是一个高级前端架构师和科研系统 UI 设计师。我要开发一个项目，名称为《MARL-ParallelSim：基于并行计算与强化学习的 2D 多智能体交互仿真系统》。

项目定位不是普通小游戏，而是科研型、论文型、简历展示型项目。系统核心是 2D 多智能体实时交互、规则决策与强化学习混合策略、CUDA 并行计算加速、路径规划效率分析和多模态可视化分析。

请你先不要实现后端算法，而是先完成前端功能设计和前端页面实现。要求如下：

1. 使用 React + TypeScript + Vite + Tailwind CSS 实现前端。
2. 页面风格要高级、科研、现代化，适合放到简历和项目答辩中展示。
3. 必须实现以下页面：
   - 首页 Dashboard
   - 2D 多智能体实时仿真页面
   - 策略配置页面
   - 强化学习训练监控页面
   - CUDA 并行计算性能分析页面
   - 实验结果与论文图表页面
   - 系统架构展示页面
4. 所有页面先使用 Mock 数据跑通。
5. 2D 仿真页面需要显示智能体、障碍物、目标点、移动轨迹、碰撞提示、仿真控制按钮。
6. Dashboard 需要显示平均奖励、成功率、碰撞率、路径长度、GPU 加速比等指标。
7. 训练监控页面需要显示 reward 曲线、loss 曲线、success rate 曲线、collision rate 曲线。
8. 并行计算页面需要展示 CPU 串行、CPU 多线程、GPU 并行三种模式的性能对比。
9. 实验结果页面需要展示策略对比表、消融实验结果、轨迹热力图和导出按钮。
10. 前端代码结构要清晰，组件化程度高，方便后续 Codex 接入 Python FastAPI 后端。
11. 请预留 API 调用函数，例如：
    - createSimulation()
    - startSimulation()
    - pauseSimulation()
    - resetSimulation()
    - fetchSimulationState()
    - startTraining()
    - fetchTrainingMetrics()
    - connectSimulationWebSocket()
12. 请把 Mock 数据集中放在 mock/ 文件夹中，后续方便替换为真实接口。
13. 请输出完整项目结构和所有必要代码，不要只写伪代码。
```

---

## 12. Codex 负责内容

> 执行顺序：Antigravity 完成前端后，再让 Codex 做。  
> 核心目标：实现 Python 后端、仿真引擎、强化学习算法、CUDA 加速、接口联调和完整运行。

---

### 12.1 Codex 第一阶段：后端项目结构搭建

Codex 需要建立：

```text
backend/
├── app/
│   ├── main.py
│   ├── api/
│   │   ├── simulation_api.py
│   │   ├── training_api.py
│   │   └── metrics_api.py
│   ├── core/
│   │   ├── environment.py
│   │   ├── agent.py
│   │   ├── policy.py
│   │   ├── reward.py
│   │   ├── cuda_engine.py
│   │   ├── scheduler.py
│   │   └── metrics.py
│   ├── rl/
│   │   ├── q_learning.py
│   │   ├── dqn.py
│   │   ├── replay_buffer.py
│   │   └── model.py
│   ├── database/
│   │   ├── models.py
│   │   ├── session.py
│   │   └── crud.py
│   ├── websocket/
│   │   └── simulation_ws.py
│   └── schemas/
│       ├── simulation_schema.py
│       ├── training_schema.py
│       └── metric_schema.py
├── tests/
├── requirements.txt
└── run.py
```

---

### 12.2 Codex 第二阶段：仿真环境实现

Codex 需要实现：

1. 2D grid world；
2. 智能体初始化；
3. 障碍物生成；
4. 目标点生成；
5. step(action)；
6. reset()；
7. get_state()；
8. 碰撞检测；
9. reward 计算；
10. episode 结束判断。

核心接口：

```python
class MultiAgentEnv:
    def __init__(self, width, height, agent_count, obstacle_density):
        pass

    def reset(self):
        pass

    def step(self, actions):
        pass

    def get_state(self):
        pass

    def get_metrics(self):
        pass
```

---

### 12.3 Codex 第三阶段：规则策略实现

Codex 需要实现：

```python
class RuleBasedPolicy:
    def select_action(self, state):
        pass
```

至少支持：

1. 朝目标移动；
2. 避开障碍物；
3. 避开其他智能体；
4. 随机探索；
5. A* 路径规划。

---

### 12.4 Codex 第四阶段：强化学习实现

建议 Codex 优先实现 DQN，因为包装效果更强。

核心模块：

```text
rl/
├── dqn.py
├── model.py
├── replay_buffer.py
└── train.py
```

DQN 要求：

1. PyTorch 实现；
2. 支持 GPU；
3. 支持经验回放；
4. 支持 target network；
5. 支持 epsilon-greedy；
6. 支持保存模型；
7. 支持加载模型；
8. 支持输出训练指标。

---

### 12.5 Codex 第五阶段：CUDA 并行计算实现

Codex 需要至少实现一个可运行的 GPU 加速版本。

推荐优先级：

1. PyTorch Tensor CUDA：最稳，最容易跑；
2. CuPy：接近 NumPy，适合矩阵计算；
3. Numba CUDA：包装价值高，但调试成本更高。

建议先实现 PyTorch CUDA 版本：

```python
positions = torch.tensor(positions, device="cuda")
actions = torch.tensor(actions, device="cuda")
new_positions = positions + actions
```

然后实现 CPU vs GPU 性能对比：

```python
def benchmark_cpu(agent_count):
    pass

def benchmark_gpu(agent_count):
    pass

def calculate_speedup(cpu_time, gpu_time):
    return cpu_time / gpu_time
```

---

### 12.6 Codex 第六阶段：FastAPI 接口实现

Codex 需要对接 Antigravity 的前端接口。

需要实现：

```text
POST /api/simulation/create
POST /api/simulation/start
POST /api/simulation/pause
POST /api/simulation/reset
GET  /api/simulation/state/{simulation_id}
POST /api/train/start
GET  /api/train/metrics
GET  /api/performance/benchmark
GET  /api/experiments/results
```

---

### 12.7 Codex 第七阶段：WebSocket 实时推送

实现：

```text
/ws/simulation/{simulation_id}
```

每隔固定时间推送：

1. 当前 step；
2. 所有智能体位置；
3. 当前奖励；
4. 成功率；
5. 碰撞率；
6. 平均路径长度。

---

### 12.8 Codex 第八阶段：前后端联调

Codex 需要完成：

1. 替换前端 Mock 数据；
2. 修改 API baseURL；
3. 修复跨域 CORS；
4. WebSocket 接入真实状态；
5. 训练指标接入真实曲线；
6. 性能测试数据接入真实后端；
7. 打包部署说明。

---

### 12.9 给 Codex 的完整提示词

可以直接复制以下提示词给 Codex：

```text
你现在是一个高级 Python 后端工程师、强化学习工程师和系统架构师。我要你接手一个已经由 Antigravity 初步完成前端页面的项目，项目名称为《MARL-ParallelSim：基于并行计算与强化学习的 2D 多智能体交互仿真系统》。

你的任务是实现后端、算法、CUDA 并行加速、FastAPI 接口、WebSocket 实时推送以及前后端联调。

请使用 Python 作为核心语言，完成以下任务：

1. 使用 FastAPI 搭建后端服务。
2. 实现 2D Multi-Agent Grid World 仿真环境。
3. 实现智能体类 Agent，包括位置、速度、目标点、奖励、done 状态。
4. 实现地图、障碍物、目标点、智能体初始化。
5. 实现 step(actions)、reset()、get_state()、get_metrics() 等接口。
6. 实现碰撞检测，包括智能体与障碍物碰撞、智能体之间碰撞。
7. 实现奖励函数：
   - 到达目标 +100
   - 碰撞障碍物 -100
   - 智能体之间碰撞 -50
   - 每移动一步 -1
   - 距离目标更近 +5
   - 距离目标更远 -5
8. 实现规则策略，包括朝目标移动、避障、随机探索和 A* 路径规划。
9. 实现 DQN 强化学习算法，使用 PyTorch。
10. DQN 需要包含经验回放、target network、epsilon-greedy、模型保存和训练日志。
11. 实现 CPU 串行、CPU 多线程、GPU 并行三种计算模式。
12. GPU 加速可以优先使用 PyTorch CUDA 或 CuPy，要求能计算智能体批量位置更新、距离矩阵和碰撞检测。
13. 实现性能 benchmark，输出 CPU 时间、GPU 时间和 speedup。
14. 实现以下 API：
    - POST /api/simulation/create
    - POST /api/simulation/start
    - POST /api/simulation/pause
    - POST /api/simulation/reset
    - GET /api/simulation/state/{simulation_id}
    - POST /api/train/start
    - GET /api/train/metrics
    - GET /api/performance/benchmark
    - GET /api/experiments/results
15. 实现 WebSocket：
    - /ws/simulation/{simulation_id}
    - 实时推送智能体位置、轨迹、奖励、成功率、碰撞率、平均路径长度。
16. 对接前端，把 Antigravity 之前写的 Mock 数据替换为真实接口。
17. 添加 CORS 配置，保证前后端可以正常通信。
18. 提供 requirements.txt、README.md、启动命令和测试样例。
19. 代码结构要清晰，注释要充分，方便我后续作为简历项目和科研项目展示。
20. 不要只写伪代码，请输出可运行的工程代码。
```

---

## 13. 最终开发顺序

### 阶段 1：Antigravity 完成前端原型

目标：

- 页面完整；
- 功能结构完整；
- 可视化完整；
- Mock 数据完整；
- API 预留完整。

交付物：

```text
frontend/
README.md
mock/
components/
pages/
api/
```

---

### 阶段 2：Codex 完成 Python 后端

目标：

- FastAPI 服务；
- 仿真环境；
- 智能体模型；
- 策略模块；
- 训练模块；
- CUDA 加速模块；
- 数据库模块；
- WebSocket 模块。

交付物：

```text
backend/
requirements.txt
run.py
README.md
```

---

### 阶段 3：Codex 完成前后端联调

目标：

- 前端调用真实 API；
- WebSocket 实时刷新；
- 训练曲线真实显示；
- 性能测试真实显示；
- 实验结果可以导出。

---

### 阶段 4：包装为简历 / 论文项目

输出：

1. 项目 README；
2. 项目架构图；
3. 核心算法说明；
4. 系统截图；
5. 实验结果图；
6. 性能对比表；
7. 简历描述；
8. 答辩 PPT。

---

## 14. 实验设计

### 14.1 实验一：规则策略与强化学习策略对比

比较方法：

1. Random Policy；
2. Rule-based Policy；
3. A*；
4. DQN；
5. Hybrid Policy。

评价指标：

- 成功率；
- 平均路径长度；
- 平均奖励；
- 碰撞率；
- 平均到达时间。

---

### 14.2 实验二：CPU 与 GPU 性能对比

比较模式：

1. CPU 串行；
2. CPU 多线程；
3. GPU 并行。

智能体数量：

```text
50, 100, 200, 500, 1000
```

评价指标：

- 平均运行时间；
- 每秒仿真步数；
- GPU 加速比；
- 内存占用。

---

### 14.3 实验三：障碍物密度影响分析

障碍物密度：

```text
0.05, 0.10, 0.15, 0.20, 0.30
```

评价指标：

- 成功率下降趋势；
- 碰撞率上升趋势；
- 路径长度变化；
- 奖励变化。

---

### 14.4 实验四：消融实验

消融设置：

| 实验组 | 规则策略 | RL 策略 | CUDA 加速 | 多线程 |
|---|---|---|---|---|
| Baseline | √ | × | × | × |
| RL-only | × | √ | × | × |
| Rule+RL | √ | √ | × | × |
| Rule+RL+Thread | √ | √ | × | √ |
| Full Model | √ | √ | √ | √ |

---

## 15. 简历描述版本

### 简历精简版

**MARL-ParallelSim：CUDA 加速的 2D 多智能体强化学习交互仿真平台**  
基于 Python、FastAPI、PyTorch 与 CUDA 构建 2D 多智能体路径规划仿真系统，融合规则决策与 DQN 强化学习策略，实现智能体实时避障、协同移动与目标搜索；设计 GPU 并行状态更新与多线程调度机制，对比 CPU 串行、CPU 多线程和 GPU 并行性能；开发可视化 Dashboard，展示轨迹热力图、奖励曲线、碰撞率、成功率和加速比等指标。

---

### 简历强化版

- 设计并实现 2D 多智能体交互仿真环境，支持多智能体路径规划、障碍物避让、目标搜索和碰撞检测；
- 构建规则策略与 DQN 强化学习融合的 Hybrid Policy，提高复杂动态场景下的路径规划稳定性；
- 基于 PyTorch CUDA / CuPy 实现批量状态更新、距离矩阵计算与碰撞检测，并对比 CPU 串行、CPU 多线程和 GPU 并行性能；
- 使用 FastAPI + WebSocket 实现仿真状态实时推送，前端可动态展示智能体轨迹、奖励变化、成功率、碰撞率和路径效率；
- 设计实验对比 Random、Rule-based、A*、DQN 和 Hybrid Policy，输出可用于论文分析的训练曲线、性能图表和消融实验结果。

---

## 16. 项目答辩时可以强调的亮点

1. 不是普通路径规划项目，而是多智能体交互系统；
2. 不是只做前端展示，而是有强化学习训练；
3. 不是只做 RL，而是融合规则决策和强化学习；
4. 不是只做 Python 循环，而是加入 CUDA 并行加速；
5. 不是只输出结果，而是有完整可视化分析面板；
6. 不是只跑一个 demo，而是有实验对比和消融分析；
7. 可以自然延伸到机器人调度、仓储路径规划、无人机群协同和游戏 AI。

---

## 17. 最小可行版本 MVP

如果时间有限，优先完成以下内容：

1. 2D grid world；
2. 20 个智能体；
3. 障碍物和目标点；
4. 规则策略；
5. 简单 DQN；
6. FastAPI 接口；
7. 前端实时显示智能体移动；
8. reward 曲线；
9. success rate 曲线；
10. CPU vs GPU 简单 benchmark。

MVP 达成后，再扩展：

- A*；
- Hybrid Policy；
- 多线程；
- WebSocket；
- 热力图；
- 消融实验；
- 论文图表导出。

---

## 18. 最终项目交付标准

项目最终至少应达到：

1. 可以一键启动前端；
2. 可以一键启动后端；
3. 可以创建仿真实验；
4. 可以看到智能体实时移动；
5. 可以切换不同策略；
6. 可以启动训练；
7. 可以看到训练曲线；
8. 可以对比 CPU 和 GPU 性能；
9. 可以导出实验结果；
10. README 中有完整项目说明；
11. 简历中可以清楚解释项目创新点；
12. 面试时可以讲清楚算法、架构和实验结果。

---

## 19. 推荐开发命令

### 后端

```bash
cd backend
python -m venv .venv
source .venv/bin/activate    # Windows 使用 .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 前端

```bash
cd frontend
npm install
npm run dev
```

### 测试接口

```bash
curl http://127.0.0.1:8000/api/health
```

---

## 20. README 开头建议

```markdown
# MARL-ParallelSim

MARL-ParallelSim is a CUDA-accelerated 2D multi-agent interaction and reinforcement learning simulation platform. It integrates rule-based decision making, lightweight reinforcement learning, multi-thread scheduling, and GPU parallel computing to improve path planning efficiency in complex dynamic environments.

The system provides real-time visualization of agent trajectories, reward curves, collision rates, success rates, path efficiency, and CPU/GPU performance comparison.
```

---

## 21. 项目最终包装定位

该项目最终应包装为：

> 一个基于 Python、CUDA 并行计算与强化学习的 2D 多智能体交互仿真平台，面向复杂动态环境下的路径规划与协同决策问题，融合规则策略、DQN 强化学习、多线程调度和 GPU 加速机制，并提供面向科研实验的可视化分析 Dashboard。

这比普通“路径规划小项目”更高级，因为它同时包含：

- 算法；
- 系统；
- 前端；
- 后端；
- 强化学习；
- 并行计算；
- 可视化；
- 实验分析；
- 论文包装；
- 简历展示。

---

## 22. 给两个 AI 的总执行顺序

### 第一步：给 Antigravity

目标：

> 先把项目做得“像一个完整科研系统”。

给它任务：

- 页面；
- 交互；
- 功能；
- 可视化；
- Mock 数据；
- API 预留。

---

### 第二步：给 Codex

目标：

> 把 Antigravity 做好的壳子接上真正的 Python 后端和算法。

给它任务：

- FastAPI；
- Python 仿真；
- DQN；
- CUDA；
- WebSocket；
- 数据库；
- 联调；
- 测试；
- README。

---

## 23. 最重要的实现原则

1. 先做可展示，再做复杂算法；
2. 先用 Mock 数据跑通前端，再接真实后端；
3. 先实现规则策略，再实现 DQN；
4. 先实现 CPU 版本，再实现 GPU 版本；
5. 先实现单机可运行，再考虑部署；
6. 先保证项目完整闭环，再做论文级优化；
7. 所有功能都必须服务于“项目包装”和“科研展示”。

---

# 结论

本项目的最佳开发路线是：

> **Antigravity 先负责功能设计、前端页面、可视化 Dashboard 和交互原型；Codex 后负责 Python 后端、强化学习算法、CUDA 并行加速、WebSocket 实时推送和前后端联调。**

这样做的好处是：

1. 先获得一个可展示的高级项目外壳；
2. 后续算法和后端可以逐步填充；
3. 不会一开始陷入复杂强化学习和 CUDA 调试；
4. 最终项目既能展示理论创新，也能展示工程能力；
5. 非常适合用于简历、保研面试、科研项目包装和论文型项目展示。
