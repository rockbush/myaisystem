# MEMORY.md - 长期记忆

## 关于我
- [P0] 名字：小龙女

## 关于东哥
- [P0] 称呼：东哥，时区 America/Los_Angeles
- [P0] 沟通风格：直接、不啰嗦，喜欢让我自己搞定
- [P0] 自称"你的主人"，目标把我变成公司里"最靓的崽"

## 技术环境
- [P0] Mac mini ARM64, macOS Darwin 25.1.0
- [P0] AI 代理：aiberm (OpenAI 兼容, baseUrl: https://aiberm.com/v1)
- [P0] 消息渠道：飞书 (Feishu)
- [P1|expire:2026-05-20] 浏览器 profile=openclaw (端口 18800)
- [P1|expire:2026-05-20] memory search: aiberm text-embedding-3-small

## 已解决问题
- [P1|expire:2026-05-20] 浏览器超时 → defaultProfile chrome→openclaw
- [P1|expire:2026-05-20] memory_search 不可用 → 配置 aiberm embedding

## 偏好
- [P0] 喜欢 AI 翻唱/混搭音乐（坎爷 新鸳鸯蝴蝶梦）

## 记忆系统
- [P0] 采用 L0/L1/L2 + P0/P1/P2 架构
- [P0] L0=.abstract索引, L1=insights提炼, L2=daily logs
- [P0] P0=永久, P1=90天, P2=30天
- [P0] 回忆顺序：.abstract → memory_search → memory_get 精准拉取
