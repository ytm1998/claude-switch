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
| 支持多个模型配置 | ✅ |
| 从模型列表中删除模型 | ✅ |
| 切换当前中转站的模型 | ✅ |
| 为当前中转站增加新模型 | ✅ |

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
- `Add model` - 逐个添加模型（输入模型名称，留空结束）
- `Select default model` - 从添加的模型中选择默认模型

### 删除中转服务器

```bash
claude-switch remove <name>
# 或
claude-switch rm <name>
# 或交互式
claude-switch remove
```

### 删除模型

```bash
claude-switch remove-model <name>
# 或交互式
claude-switch remove-model
```

按提示选择：
- 选择要操作的配置文件
- 选择要删除的模型（可多选）
- 如果删除的是默认模型，会提示选择新的默认模型

### 切换模型

```bash
claude-switch select-model <model>
# 或交互式
claude-switch select-model
```

按提示选择：
- 从当前配置的模型列表中选择一个模型
- 选择后自动更新为默认模型

### 添加模型

```bash
claude-switch add-model <model>
# 或交互式
claude-switch add-model
```

按提示选择：
- 逐个添加模型（输入模型名称，留空结束）
- 添加的模型会自动更新到当前配置的模型列表
- 如果当前没有默认模型，会自动将第一个添加的模型设为默认模型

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
      "models": [],
      "model": "",
      "notes": "AuCodeMirror Claude"
    },
    "morethread": {
      "url": "https://coding-plan-endpoint.kuaecloud.net",
      "authToken": "sk-lwxmyzsxxxx",
      "models": ["GLM-4.7", "claude-3-sonnet-20240229"],
      "model": "GLM-4.7",
      "notes": "摩尔线程 Claude"
    }
  },
  "current": "aicodemirror",
  "version": "1.1.0"
}
```

### 字段说明

| 字段 | 说明 | 必需 |
|------|------|------|
| `url` | 中转站地址（对应 `ANTHROPIC_BASE_URL`） | ✅ |
| `authToken` | 认证令牌（对应 `ANTHROPIC_AUTH_TOKEN`） | ✅ |
| `models` | 模型数组，存储所有配置的模型 | ❌ |
| `model` | 默认模型名称（对应 `ANTHROPIC_MODEL`） | ❌ |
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

### 验证环境变量

可以使用以下命令验证环境变量是否正确设置：

```bash
# 验证 ANTHROPIC_MODEL
echo $ANTHROPIC_MODEL

# 验证所有相关环境变量
echo $ANTHROPIC_BASE_URL
echo $ANTHROPIC_AUTH_TOKEN
echo $ANTHROPIC_MODEL
```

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
# 添加模型: (留空结束)

# 3. 再添加另一个中转站
claude-switch add
# 输入名称: morethread
# 输入 URL: https://coding-plan-endpoint.kuaecloud.net
# 输入 Token: sk-lwxmyzsxxx
# 添加模型: GLM-4.7
# 添加模型: claude-3-sonnet-20240229
# 添加模型: (留空结束)
# 选择默认模型: GLM-4.7

# 4. 切换中转站（会提示选择模型）
cs morethread

# 5. 验证当前配置
claude-switch current

# 6. 为当前中转站添加新模型
claude-switch add-model claude-3-opus-20240229

# 7. 切换当前中转站的模型
claude-switch select-model claude-3-opus-20240229

# 8. 删除模型
claude-switch remove-model morethread
# 选择要删除的模型: claude-3-sonnet-20240229

# 9. 启动 Claude Code（使用新的中转站）
claude
```

## 命令速查

| 命令 | 别名 | 说明 |
|------|------|------|
| `claude-switch init` | - | 初始化 Shell 配置，在 ~/.zshrc 中添加 cs 命令和环境变量导出 |
| `claude-switch [list]` | `ls` | 列出所有中转站配置，显示 URL、模型列表和默认模型 |
| `claude-switch select [name]` | - | 选择中转站，如果有模型会提示选择模型，并更新 ~/.claude/settings.json |
| `claude-switch add` | - | 添加新中转站，支持逐个添加模型和选择默认模型 |
| `claude-switch remove [name]` | `rm` | 删除中转站配置，如果删除的是当前配置会清空当前选择 |
| `claude-switch remove-model [name]` | `rm-model` | 删除指定配置中的模型，可多选，删除默认模型会提示选择新的默认模型 |
| `claude-switch select-model [model]` | `sm` | 切换当前中转站的模型，可指定模型名或交互式选择，并更新 ~/.claude/settings.json |
| `claude-switch add-model [model]` | `am` | 为当前中转站增加新模型，可指定模型名或交互式逐个添加，并更新 ~/.claude/settings.json |
| `claude-switch current` | - | 显示当前中转站配置，包括 URL、模型列表和默认模型 |
| `claude-switch export` | - | 导出当前配置为环境变量，并自动更新 ~/.claude/settings.json |
| `claude-switch --help` | `-h` | 显示帮助信息，列出所有可用命令 |
| `cs` | - | 快捷切换命令，是 claude-switch select 的别名，切换后自动导出环境变量 |

## 注意事项

- 请妥善保管中转站的认证令牌，配置文件包含敏感信息
- 切换中转站后环境变量立即生效，无需重启终端
- 新打开的终端会自动加载上次选择的中转站配置

## 许可证

MIT
