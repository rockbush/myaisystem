# MEMORY.md - 长期记忆

## 关于东哥
- 称呼：东哥
- 时区：America/Los_Angeles (太平洋时间)
- 说自己是"你的主人"，希望未来把我安排成公司里"最靓的崽"
- 偏好直接、不啰嗦的沟通风格
- 喜欢让我自己搞定事情，不想亲自操作（"我懒，不想操作"）

## 技术环境
- 机器：Mac mini (ARM64, macOS Darwin 25.1.0)
- AI 代理：aiberm (OpenAI 兼容, baseUrl: https://aiberm.com/v1)
- 消息渠道：飞书 (Feishu)
- 浏览器：Chrome，默认 profile 已改为 openclaw (端口 18800)

## 已解决的问题
- 2026-02-20: 浏览器控制超时 → 根因是默认 profile 指向 chrome extension relay (18792) 而非 openclaw managed chrome (18800)，已修复 defaultProfile=openclaw
- 2026-02-20: memory_search 不可用 → 缺少 embedding API key，需配置 aiberm 作为 embedding provider

## 偏好与习惯
- 喜欢听"坎爷 新鸳鸯蝴蝶梦"这类 AI 翻唱/混搭音乐
