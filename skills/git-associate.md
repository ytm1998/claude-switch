# Git 关联远程仓库技能

## 触发条件
- 用户说："关联远程"、"associate remote"、"添加远程仓库"、"/git-associate <url>"
- 用户需要将本地仓库连接到远程仓库

## 执行流程

### 步骤 1：获取远程 URL
**如果用户提供了 URL（如 /git-associate <url>）**：
- 直接使用用户提供的 URL

**如果用户未提供 URL**：
- 询问用户："请提供远程仓库 URL："
- 支持 GitHub、GitLab、Gitee 等平台
- URL 格式示例：
  - `https://github.com/username/repo.git`
  - `git@github.com:username/repo.git`
  - `https://gitee.com/username/repo.git`

### 步骤 2：验证 URL 格式
检查 URL 是否符合 Git 仓库 URL 格式

**验证逻辑：**
- 必须以 `http://`、`https://` 或 `git@` 开头
- 必须是 `.git` 结尾或包含域名路径

**如果格式无效：**
- 提示用户："URL 格式无效，请提供有效的 Git 仓库 URL"
- 重新询问用户输入

### 步骤 3：检查是否已配置远程
运行命令：`git remote -v`

**判断逻辑：**
- 如果已有 `origin` 远程：
  - 询问用户："已存在 origin 远程，是否要更新？"
  - 如果确认 → 删除旧的并添加新的
  - 如果取消 → 重新输入 URL

### 步骤 4：添加远程仓库
运行命令：
```bash
# 如果是 SSH 格式（git@...）
git remote add origin <url>

# 或更新现有远程
git remote set-url origin <url>
```

### 步骤 5：获取当前分支
运行命令：`git branch --show-current`

### 步骤 6：设置上游分支
运行命令：
```bash
git branch --set-upstream-to=origin/<branch> <branch>
```

### 步骤 7：验证配置
运行命令：`git remote -v`

显示配置的远程仓库信息：
```
✓ 远程仓库已关联
  origin  <url> (fetch)
  origin  <url> (push)
  当前分支: <branch>
  上游分支: origin/<branch>
```

## 错误处理

| 错误情况 | 处理方式 |
|---------|---------|
| 不是 Git 仓库 | "当前目录不是 Git 仓库" |
| URL 格式无效 | 提示提供有效的 Git 仓库 URL |
| 网络错误（如果是 HTTPS） | "无法访问远程仓库，请检查 URL 和网络" |
| 权限不足 | "无权限访问该仓库，请检查认证" |
| 远程已存在配置 | 询问用户是否更新 |

## 安全规则
- 不删除用户的本地 commit
- 不删除远程仓库的内容
- 不强制覆盖已有配置，需要用户确认
