# MARL-ParallelSim

`MARL-ParallelSim` 是一个前后端分离的 2D 多智能体强化学习与并行仿真项目。当前仓库已经包含：

- React + TypeScript 前端可视化界面
- FastAPI 后端服务
- 2D 多智能体仿真环境
- 规则策略、A*、DQN、Q-Learning
- CPU 串行 / CPU 多线程 / GPU Tensor 并行 benchmark
- WebSocket 实时状态推送

## 目录

```text
frontend/   React 可视化前端
backend/    FastAPI 后端与仿真核心
experiments/ 训练与对比实验脚本
data/       模型、日志、结果
```

## 后端启动

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python run.py
```

服务默认运行在 `http://localhost:8000`。

## 前端启动

```bash
cd frontend
npm install
npm run dev
```

前端默认通过 `VITE_API_BASE_URL` 和 `VITE_WS_BASE_URL` 连接后端；未配置时会回退到 `http://localhost:8000` 与 `ws://localhost:8000`。

## 关键接口

- `POST /api/simulation/create`
- `POST /api/simulation/start`
- `POST /api/simulation/pause`
- `POST /api/simulation/reset`
- `GET /api/simulation/state/{simulation_id}`
- `POST /api/train/start`
- `GET /api/train/metrics`
- `GET /api/performance/benchmark`
- `GET /api/experiments/results`
- `WS /api/simulation/ws/simulation/{simulation_id}`

## 实验脚本

```bash
python experiments/train_dqn.py
python experiments/train_qlearning.py
python experiments/compare_cpu_gpu.py
python experiments/compare_rule_rl.py
python experiments/ablation_experiment.py
```
