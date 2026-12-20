# 参与贡献

欢迎向 **Mintry** 提 Issue、分享试用体验或提交 Pull Request！

## 提交反馈与建议

- **安全漏洞**请按[私密报告流程](./SECURITY.md)提交。
- **报告问题 / 功能建议**：前往 [GitHub Issues](https://github.com/41Mint/mintry/issues/new/choose) 选择对应模板提交。
- **报告 Bug 时**：尽量附上版本号或提交号、操作系统与浏览器版本、复现步骤（个人工作区 / 测试工作区 / 在线样例）以及截图或报错信息。

## 本地开发与验证

需要 **Node.js 24** 与 Git（详见 [本地环境指南](./docs/SETUP.md)）：

```bash
npm ci
npm run dev -- --port 5185 --strictPort --open
```

PR 会自动运行 **Lint and build** 和 **Browser regression**。在本机可用下面的命令复现检查。

```bash
npm run lint
npm run build
npm run test:e2e -- --grep "@pr"
```

浏览器检查运行标有 `@pr` 的用例，覆盖页面入口、旧备份恢复、写入失败回退和智能体的模型连接。[浏览器测试环境](./docs/SETUP.md#开发验证)

若改动涉及页面交互或持久化逻辑，请补跑对应的 Playwright 浏览器回归测试（`npm run test:e2e -- tests/<对应文件>.spec.ts`），并将结果附在 PR 说明中。

## 提交 PR 与审查

请以 `master` 为目标，按 [PR 模板](./.github/pull_request_template.md)填写适用部分。说明哪些操作发生了变化、如何复现和验证，以及尚未验证的范围。涉及新表单或浮层挂载位置变化时，请附使用样例数据的运行截图。提交前检查截图和日志，避免公开个人记录或密钥。

Mintry 使用 AI 辅助开发和审查。涉及数据兼容、共享交互等风险时，维护者会安排针对性复核。收到[审查意见](./docs/ENGINEERING_PLAYBOOK.md#审查意见分级)后，请在原 PR 回复处理结果，附修订提交和验证证据。有异议可以说明依据。P0、P1 问题解决且两项 CI 通过后，由维护者确认合并。P2、P3 建议可后续处理。贡献者无需配置 AI 服务。

## 开发参考文档

为了保持文档单一事实来源，设计与协作约定维护在 `docs/` 目录：

- [架构设计](./docs/ARCHITECTURE.md)：模块边界、数据流、本地存储键与备份兼容约定
- [前端样式与交互约定](./docs/FRONTEND_GUIDE.md)：四种外观风格、明暗切换、共享样式边界与无障碍聚焦规则
- [工程工作约定](./docs/ENGINEERING_PLAYBOOK.md)：小步闭环、文档同步、多分支协作与版本发布约定
- [待办事项](./docs/TODO.md)：当前已知的试用反馈与后续候选方向

## 提交范围建议

- 一次 PR 尽量聚焦一个清晰的小闭环（单个修复、单个功能或独立的纯结构整理），避免把大范围重构与新功能混在同一次提交里。
- 改动用户可见行为时，同步更新 [CHANGELOG.md](./CHANGELOG.md) 的 `## [未发布]` 及相关使用说明。
- 改动存储结构、数据流或兼容性约定时，同步更新 [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)，不要擅自修改已有浏览器存储键前缀（`learning-assistant:*`）以免影响现有用户的本地数据。
