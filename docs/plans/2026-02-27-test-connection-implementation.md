# Test Connection Feature Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add a `test` command to verify Claude relay server configurations with simple validation and deep API testing.

**Architecture:** Modular command structure following existing patterns. New test command uses URL validator and connection tester modules. Results formatted via logger utilities.

**Tech Stack:** Node.js, Commander.js, Inquirer, Chalk, Conf, node-fetch (new dependency)

---

### Task 1: Add node-fetch dependency

**Files:**
- Modify: `package.json`

**Step 1: Add dependency**

Run:
```bash
npm install node-fetch
```

**Step 2: Verify dependency added**

Run: `cat package.json | grep "node-fetch"`

Expected: `"node-fetch": "^3.x.x"` in dependencies section

**Step 3: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: add node-fetch dependency for API testing"
```

---

### Task 2: Create URL validator module

**Files:**
- Create: `src/validators/url.js`

**Step 1: Create URL validator**

```js
/**
 * URL Validator Module
 */

/**
 * Validate if a string is a valid HTTP/HTTPS URL
 * @param {string} url - URL to validate
 * @returns {Object} { valid: boolean, error: string | null }
 */
export function validateUrl(url) {
  if (!url || typeof url !== 'string') {
    return { valid: false, error: 'URL is required' };
  }

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { valid: false, error: 'URL must use HTTP or HTTPS protocol' };
    }
    if (!parsed.hostname) {
      return { valid: false, error: 'URL must have a valid hostname' };
    }
    return { valid: true, error: null };
  } catch (e) {
    return { valid: false, error: `Invalid URL format: ${e.message}` };
  }
}
```

**Step 2: Create test for URL validator**

```js
import { validateUrl } from '../src/validators/url.js';

console.log('Testing URL validator...');

// Test 1: Valid HTTPS URL
const test1 = validateUrl('https://api.example.com/v1');
console.assert(test1.valid === true, 'Valid HTTPS URL should pass');
console.assert(test1.error === null, 'Valid URL should have no error');
console.log('✓ Test 1 passed: Valid HTTPS URL');

// Test 2: Valid HTTP URL
const test2 = validateUrl('http://localhost:8080/api');
console.assert(test2.valid === true, 'Valid HTTP URL should pass');
console.log('✓ Test 2 passed: Valid HTTP URL');

// Test 3: Invalid protocol
const test3 = validateUrl('ftp://api.example.com');
console.assert(test3.valid === false, 'FTP protocol should fail');
console.assert(test3.error.includes('HTTP or HTTPS'), 'Should mention HTTP/HTTPS');
console.log('✓ Test 3 passed: Invalid protocol rejected');

// Test 4: Missing URL
const test4 = validateUrl('');
console.assert(test4.valid === false, 'Empty URL should fail');
console.log('✓ Test 4 passed: Empty URL rejected');

// Test 5: Invalid format
const test5 = validateUrl('not-a-url');
console.assert(test5.valid === false, 'Invalid format should fail');
console.log('✓ Test 5 passed: Invalid format rejected');

console.log('All URL validator tests passed!');
```

**Step 3: Run test to verify it works**

Run: `node src/validators/url.test.js`

Expected: `All URL validator tests passed!`

**Step 4: Commit**

```bash
git add src/validators/url.js
git add src/validators/url.test.js
git commit -m "feat: add URL validator module with tests"
```

---

### Task 3: Create connection tester module

**Files:**
- Create: `src/testers/connection.js`

**Step 1: Create connection tester**

```js
import { validateUrl } from '../validators/url.js';
import fetch from 'node-fetch';

const TIMEOUT_MS = 10000;

/**
 * Simple validation check
 * @param {Object} profile - Profile configuration
 * @returns {Object} { passed: boolean, error: string | null }
 */
export function simpleCheck(profile) {
  // Validate URL
  const urlResult = validateUrl(profile.url);
  if (!urlResult.valid) {
    return { passed: false, error: urlResult.error };
  }

  // Check token
  if (!profile.authToken || profile.authToken.trim() === '') {
    return { passed: false, error: 'Auth token is required' };
  }

  return { passed: true, error: null };
}

/**
 * Deep API test
 * @param {Object} profile - Profile configuration
 * @returns {Promise<Object>} { passed: boolean, error: string | null, latency: number, models: string[] }
 */
export async function deepTest(profile) {
  // First do simple check
  const simpleResult = simpleCheck(profile);
  if (!simpleResult.passed) {
    return simpleResult;
  }

  const startTime = Date.now();

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

    const response = await fetch(`${profile.url}/v1/models`, {
      method: 'GET',
      headers: {
        'x-api-key': profile.authToken,
        'authorization': `Bearer ${profile.authToken}`,
        'anthropic-version': '2023-06-01'
      },
      signal: controller.signal
    });

    clearTimeout(timeoutId);
    const latency = Date.now() - startTime;

    if (!response.ok) {
      const errorText = await response.text();
      let errorMsg = `HTTP ${response.status}`;

      if (response.status === 401) {
        errorMsg = 'Authentication failed';
      } else if (response.status === 403) {
        errorMsg = 'Access forbidden';
      } else if (response.status === 404) {
        errorMsg = 'Endpoint not found';
      } else if (response.status >= 500) {
        errorMsg = 'Server error';
      }

      return {
        passed: false,
        error: `${errorMsg} (${response.status})${errorText ? ': ' + errorText.substring(0, 100) : ''}`,
        latency
      };
    }

    const data = await response.json();
    const modelNames = [];

    // Parse models from response
    if (data.data && Array.isArray(data.data)) {
      data.data.forEach(model => {
        if (model.id) {
          modelNames.push(model.id);
        }
      });
    }

    return {
      passed: true,
      error: null,
      latency,
      models: modelNames.slice(0, 5) // Limit to first 5 models
    };

  } catch (error) {
    return {
      passed: false,
      error: error.name === 'AbortError' ? 'Connection timeout' : error.message,
      latency: Date.now() - startTime
    };
  }
}
```

**Step 2: Commit**

```bash
git add src/testers/connection.js
git commit -m "feat: add connection tester module"
```

---

### Task 4: Extend logger for test output

**Files:**
- Modify: `src/utils/logger.js`

**Step 1: Read existing logger**

Run: `cat src/utils/logger.js`

**Step 2: Add test output functions**

Add these functions to existing logger module:

```js
/**
 * Print test success result
 */
export function printTestSuccess(name, details) {
  console.log(chalk.green('✓'), chalk.bold(name));
  if (details.url) {
    console.log(chalk.gray('  URL:'), details.url);
  }
  if (details.status) {
    console.log(chalk.gray('  Status:'), details.status);
  }
  if (details.latency) {
    console.log(chalk.gray('  Latency:'), `${details.latency}ms`);
  }
  if (details.models && details.models.length > 0) {
    console.log(chalk.gray('  Available models:'), details.models.join(', '));
  }
  console.log();
}

/**
 * Print test failure result
 */
export function printTestFailure(name, details) {
  console.log(chalk.red('✗'), chalk.bold(name));
  if (details.url) {
    console.log(chalk.gray('  URL:'), details.url);
  }
  if (details.status) {
    console.log(chalk.gray('  Status:'), details.status);
  }
  if (details.error) {
    console.log(chalk.gray('  Error:'), details.error);
  }
  console.log();
}

/**
 * Print test summary
 */
export function printTestSummary(passed, failed) {
  const total = passed + failed;
  if (failed === 0) {
    printSuccess(`All ${total} profile(s) passed!`);
  } else if (passed === 0) {
    printError(`All ${total} profile(s) failed!`);
  } else {
    console.log();
    console.log(chalk.green(`${passed} passed`), chalk.red(`${failed} failed`));
  }
}
```

**Step 3: Commit**

```bash
git add src/utils/logger.js
git commit -m "feat: add test output formatting to logger"
```

---

### Task 5: Create test command

**Files:**
- Create: `src/commands/test.js`

**Step 1: Create test command implementation**

```js
import inquirer from 'inquirer';
import chalk from 'chalk';
import {
  getProfiles,
  getProfileNames,
  getCurrentProfileName,
  getProfile
} from '../config/manager.js';
import { simpleCheck, deepTest } from '../testers/connection.js';
import {
  printHeader,
  printTestSuccess,
  printTestFailure,
  printTestSummary,
  printError,
  printInfo
} from '../utils/logger.js';

/**
 * Test relay profiles
 */
export async function test(options = {}) {
  const { name: targetName, all: testAll, deep: useDeepTest } = options;

  const profileNames = getProfileNames();

  if (profileNames.length === 0) {
    printError('No relay profiles configured.');
    console.log(chalk.dim('  Add a profile: claude-switch add'));
    return;
  }

  // Determine which profiles to test
  let profilesToTest = [];

  if (targetName) {
    // Test specific profile
    if (!getProfiles()[targetName]) {
      printError(`Profile "${targetName}" not found.`);
      printInfo('Available profiles:');
      profileNames.forEach(name => console.log(chalk.dim(`  - ${name}`)));
      return;
    }
    profilesToTest = [targetName];
  } else if (testAll) {
    // Test all profiles
    profilesToTest = profileNames;
  } else {
    // Test current profile
    const currentName = getCurrentProfileName();
    if (!currentName) {
      printError('No active relay profile.');
      printInfo('Select a profile first: claude-switch select');
      printInfo('Or specify a profile: claude-switch test <name>');
      return;
    }
    profilesToTest = [currentName];
  }

  // Run tests
  const results = [];
  const isBatch = profilesToTest.length > 1;

  if (isBatch) {
    console.log(chalk.dim(`Testing ${profilesToTest.length} profile(s)...`));
    console.log();
  }

  for (const profileName of profilesToTest) {
    const profile = getProfiles()[profileName];
    const isCurrent = profileName === getCurrentProfileName();

    try {
      if (useDeepTest) {
        const result = await deepTest(profile);
        results.push({ name: profileName, isCurrent, ...result });

        if (result.passed) {
          printTestSuccess(
            profileName + (isCurrent ? ' ' + chalk.yellow('[current]') : ''),
            {
              url: profile.url,
              status: `Connection successful`,
              latency: result.latency,
              models: result.models
            }
          );
        } else {
          printTestFailure(
            profileName + (isCurrent ? ' ' + chalk.yellow('[current]') : ''),
            {
              url: profile.url,
              status: 'Connection failed',
              error: result.error,
              latency: result.latency
            }
          );
        }
      } else {
        const result = simpleCheck(profile);
        results.push({ name: profileName, isCurrent, ...result });

        if (result.passed) {
          printTestSuccess(
            profileName + (isCurrent ? ' ' + chalk.yellow('[current]') : ''),
            {
              url: profile.url,
              status: 'Simple check passed'
            }
          );
        } else {
          printTestFailure(
            profileName + (isCurrent ? ' ' + chalk.yellow('[current]') : ''),
            {
              url: profile.url,
              status: 'Validation failed',
              error: result.error
            }
          );
        }
      }
    } catch (error) {
      results.push({
        name: profileName,
        isCurrent,
        passed: false,
        error: `Test error: ${error.message}`
      });
      printTestFailure(
        profileName + (isCurrent ? ' ' + chalk.yellow('[current]') : ''),
        {
          url: profile.url,
          status: 'Test error',
          error: error.message
        }
      );
    }
  }

  // Print summary for batch tests
  if (isBatch) {
    const passed = results.filter(r => r.passed).length;
    const failed = results.filter(r => !r.passed).length;
    printTestSummary(passed, failed);
  }
}
```

**Step 2: Commit**

```bash
git add src/commands/test.js
git commit -m "feat: add test command implementation"
```

---

### Task 6: Register test command in CLI

**Files:**
- Modify: `bin/cli.js`

**Step 1: Import test command**

Add import at top of file:
```js
import { test } from '../src/commands/test.js';
```

**Step 2: Register test command**

Add before default command:
```js
program
  .command('test [name]')
  .description('Test relay profile connectivity')
  .option('--all', 'Test all profiles')
  .option('--deep', 'Perform deep API test')
  .action((name, options) => {
    test({ name, all: options.all, deep: options.deep });
  });
```

**Step 3: Verify command registration**

Run: `node bin/cli.js test --help`

Expected: Shows help for test command with options

**Step 4: Commit**

```bash
git add bin/cli.js
git commit -m "feat: register test command in CLI"
```

---

### Task 7: Update README documentation

**Files:**
- Modify: `README.md`

**Step 1: Add test command to feature table**

Update the features table:
```markdown
| 测试中转服务器连接 | ✅ |
```

**Step 2: Add test command section**

Add new section after "导出环境变量":
```markdown
### 测试中转服务器连接

#### 简单检查（默认）

```bash
claude-switch test              # 测试当前配置
claude-switch test aicodemirror # 测试指定配置
claude-switch test --all        # 测试所有配置
```

简单检查会验证：
- URL 格式是否正确
- Auth Token 是否存在

#### 深度测试（真实 API 调用）

```bash
claude-switch test --deep              # 测试当前配置
claude-switch test aicodemirror --deep # 测试指定配置
claude-switch test --all --deep        # 测试所有配置
```

深度测试会：
- 发送真实的 API 请求
- 验证认证是否成功
- 显示可用模型列表
- 显示响应延迟
```

**Step 3: Add test command to quick reference table**

Add row to command table:
```markdown
| `claude-switch test [name]` | - | 测试中转服务器连接 |
```

**Step 4: Commit**

```bash
git add README.md
git commit -m "docs: add test command documentation"
```

---

### Task 8: Manual testing & verification

**Step 1: Add a test profile**

Run:
```bash
claude-switch add
# Enter name: test-profile
# Enter URL: https://api.example.com/v1
# Enter Token: sk-test-123456
# Enter Model: (press Enter to skip)
```

**Step 2: Test simple validation**

Run: `claude-switch test test-profile`

Expected: Shows simple check passed (if valid inputs) or error details

**Step 3: Test with invalid URL**

Run:
```bash
claude-switch add
# Enter name: invalid-url
# Enter URL: not-a-url
# Enter Token: sk-test
```

Run: `claude-switch test invalid-url`

Expected: Shows validation failed with "Invalid URL format"

**Step 4: Test current profile**

Run:
```bash
claude-switch select test-profile
claude-switch test
```

Expected: Tests the currently selected profile

**Step 5: Test all profiles**

Run: `claude-switch test --all`

Expected: Shows results for all configured profiles with summary

**Step 6: Test deep API call mode**

Run: `claude-switch test test-profile --deep`

Expected: Shows connection results with latency and/or error details

**Step 7: Verify help**

Run: `claude-switch test --help`

Expected: Shows command help with --all and --deep options

---

## Testing Checklist

- [ ] Simple validation works for valid URLs
- [ ] Simple validation rejects invalid URLs
- [ ] Simple validation requires non-empty token
- [ ] Deep test handles successful API responses
- [ ] Deep test handles authentication failures
- [ ] Deep test handles network timeouts
- [ ] Test command works with profile name argument
- [ ] Test command works with --all flag
- [ ] Test command works with no args (tests current)
- [ ] Test command handles missing current profile
- [ ] Test command handles non-existent profile name
- [ ] Output formatting is clear and readable

---

## Success Criteria

✅ All automated tests pass
✅ Manual testing verifies all scenarios
✅ Documentation is complete and accurate
✅ Code follows existing project patterns
✅ Error messages are clear and actionable
