# Claude Switch

Claude 中转服务器管理终端插件。轻松切换不同的 Claude 中转服务器，添加新配置，管理现有配置。

## 功能

| 功能 | 状态 |
|------|------|
| 列出所有配置的中转服务器 | ✅ |
| 选择要使用的中转服务器 | ✅ |
| 添加新的中转服务器 | ✅ |
| 删除现有的中转服务器 | ✅ |
| 显示当前中转服务器配置 | ✅ |
| 自动更新环境变量 | ✅ |

## 安装

```bash
# 克隆仓库
git clone https://github.com/yourusername/claude-switch.git
cd claude-switch

# 安装依赖
npm install

# 全局链接
npm link
```

## 初始化

首次使用需要初始化，在你的 Shell 配置文件中添加相关配置：

```bash
claude-switch init
```

然后重新加载配置：

```bash
source ~/.zshrc
# 或
source ~/.bashrc
```

初始化后会添加：
- `cs` 命令：快速切换中转站
- Shell 启动时自动加载当前配置的环境变量

## 使用方法

### 快捷切换（推荐）

```bash
cs              # 交互式选择中转站
cs <name>       # 切换到指定名称的中转站（如：cs aicodemirror）
```

切换后立即生效的环境变量：
- `ANTHROPIC_BASE_URL`
- `ANTHROPIC_AUTH_TOKEN`
- `ANTHROPIC_MODEL`（如果配置了）

### 列出所有中转服务器

```bash
claude-switch list
# 或
claude-switch
# 或
cs list
```

### 选择中转服务器

```bash
claude-switch select          # 交互式选择
claude-switch select aicodemirror  # 直接指定名称
```

### 添加新的中转服务器

```bash
claude-switch add
```

按提示输入：
- `Profile name` - 配置名称（如：my-relay）
- `Base URL` - 中转站地址
- `Auth Token` - 认证令牌
- `Model` - 模型名称（可选）

### 删除中转服务器

```bash
claude-switch remove <name>
# 或
claude-switch rm <name>
# 或交互式
claude-switch remove
```

### 显示当前中转服务器

```bash
claude-switch current
```

### 导出环境变量

```bash
claude-switch export
```

输出示例：
```bash
export ANTHROPIC_BASE_URL="https://api.aicodemirror.com/api/gemini"
export ANTHROPIC_AUTH_TOKEN="sk-ant-api03-xxx"
export ANTHROPIC_MODEL="GLM-4.7"
```

## 配置

配置文件存储在 `~/.config/claude-switch/config.json`

### 配置结构

```json
{
  "profiles": {
    "aicodemirror": {
      "url": "https://api.aicodemirror.com/api/gemini",
      "authToken": "sk-ant-api03-xxx",
      "model": "",
      "notes": "AuCodeMirror Claude"
    },
    "morethread": {
      "url": "https://coding-plan-endpoint.kuaecloud.net",
      "authToken": "sk-lwxmyzsxxxx",
      "model": "GLM-4.7",
      "notes": "摩尔线程 Claude"
    }
  },
  "current": "aicodemirror"
}
```

### 字段说明

| 字段 | 说明 | 必需 |
|------|------|------|
| `url` | 中转站地址（对应 `ANTHROPIC_BASE_URL`） | ✅ |
| `authToken` | 认证令牌（对应 `ANTHROPIC_AUTH_TOKEN`） | ✅ |
| `model` | 模型名称（对应 `ANTHROPIC_MODEL`） | ❌ |
| `notes` | 备注 | ❌ |

## 与 Claude Code 配合使用

### 切换中转站后

| 场景 | 是否需要重启 Claude Code |
|------|-------------------------|
| Claude Code 未启动 | ✅ 不需要，直接启动即可 |
| Claude Code 已在运行 | ❌ 需要 按 `Ctrl+C` 退出后重新启动 |

### 使用流程

```bash
# 1. 切换中转站
cs morethread

# 2. 验证当前配置
claude-switch current

# 3. 启动 Claude Code
claude  # 会使用新切换的中转站
```

**说明**：`cs` 命令会在当前 Shell 进程中设置环境变量，之后启动的子进程（如 Claude Code）会继承这些新的环境变量。如果 Claude Code 已经在运行，它使用的是启动时的旧环境变量，需要重启才能生效。

## 环境变量

切换中转站后会自动设置以下环境变量：

| 变量名 | 说明 |
|--------|------|
| `ANTHROPIC_BASE_URL` | Claude API 基础 URL |
| `ANTHROPIC_AUTH_TOKEN` | Claude API 认证令牌 |
| `ANTHROPIC_MODEL` | Claude 模型名称（可选） |

## 示例

```bash
# 1. 初始化
claude-switch init
source ~/.zshrc

# 2. 添加第一个中转站
claude-switch add
# 输入名称: aicodemirror
# 输入 URL: https://api.aicodemirror.com/api/gemini
# 输入 Token: sk-ant-api03-xxx

# 3. 再添加另一个中转站
claude-switch add
# 输入名称: morethread
# 输入 URL: https://coding-plan-endpoint.kuaecloud.net
# 输入 Token: sk-lwxmyzsxxx
# 输入 Model: GLM-4.7

# 4. 切换中转站
cs morethread

# 5. 验证当前配置
claude-switch current

# 6. 启动 Claude Code（使用新的中转站）
claude
```

## 命令速查

| 命令 | 别名 | 说明 |
|------|------|------|
| `claude-switch init` | - | 初始化 Shell 配置 |
| `claude-switch [list]` | `ls` | 列出所有中转站 |
| `claude-switch select [name]` | - | 选择中转站 |
| `claude-switch add` | - | 添加新中转站 |
| `claude-switch remove [name]` | `rm` | 删除中转站 |
| `claude-switch current` | - | 显示当前中转站 |
| `claude-switch export` | - | 导出环境变量 |
| `cs` | - | 快捷切换命令（alias） |

## 注意事项

- 请妥善保管中转站的认证令牌，配置文件包含敏感信息
- 切换中转站后环境变量立即生效，无需重启终端
- 新打开的终端会自动加载上次选择的中转站配置

## 许可证

MIT
