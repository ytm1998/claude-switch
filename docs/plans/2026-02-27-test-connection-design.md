# Test Connection Feature Design

**Date:** 2026-02-27
**Topic:** Claude Switch - Test Connection Feature

## Overview

Add a `test` command to verify relay server configurations. Supports testing single, all, or current profiles with both simple validation and deep API testing.

## Requirements

### Functional

- Test a single profile by name
- Test all configured profiles
- Test the currently selected profile
- Simple validation: URL format, token presence
- Deep testing: Actual API request to verify connectivity

### Interface

```bash
# Basic usage (simple check)
claude-switch test              # Test current profile
claude-switch test <name>       # Test specified profile
claude-switch test --all        # Test all profiles

# Deep testing (real API call)
claude-switch test --deep              # Test current profile
claude-switch test <name> --deep       # Test specified profile
claude-switch test --all --deep        # Test all profiles
```

## Architecture

### Components

1. **CLI Argument Parser** - Parse test target and mode
2. **URL Validator** - Validate URL format
3. **Connection Tester** - Execute tests (simple and deep)
4. **Result Reporter** - Format and display results

### Data Flow

```
User Input
    ↓
CLI Parse (target + mode)
    ↓
Get Profiles to Test
    ↓
For Each Profile:
  ├─ Simple: URL format + token existence
  └─ Deep: API request to /v1/models endpoint
    ↓
Aggregate Results
    ↓
Formatted Output
```

## Test Strategies

### Simple Check

- URL must be valid HTTP/HTTPS format
- Token must not be empty
- Model field (if present) must not be empty

### Deep Testing

- Send GET request to `/v1/models` endpoint
- Verify HTTP 200 status
- Verify response contains model list
- Timeout: 10 seconds

## Error Handling

| Scenario | Treatment |
|----------|-----------|
| No profiles configured | Prompt user to add profile first |
| No current profile | Prompt user to select one or specify name |
| Specified profile not found | List available profiles |
| Invalid URL format | Mark failed, show specific error |
| Deep test timeout | Mark unavailable after 10s |
| Network error | Mark failed, show error reason |
| Auth failure | Mark failed, show authentication error |

## Output Format

### Single Profile (Simple)

```
✓ aicodemirror
  URL: https://api.aicodemirror.com/api/gemini
  Status: Simple check passed
```

### Single Profile (Deep Success)

```
✓ aicodemirror
  URL: https://api.aicodemirror.com/api/gemini
  Status: Connection successful (HTTP 200)
  Latency: 234ms
  Available models: GLM-4.7, Claude-3.5-Sonnet
```

### Single Profile (Deep Failure)

```
✗ aicodemirror
  URL: https://api.aicodemirror.com/api/gemini
  Status: Authentication failed (HTTP 401)
  Error: Invalid auth token
```

### Batch Summary

```
Testing 3 profiles...

✓ aicodemirror  [OK]
✗ morethread    [Connection timeout]
✓ other-relay   [OK]

2 passed, 1 failed
```

## Code Structure

### New Files

```
src/
├── commands/
│   └── test.js           # Test command implementation
├── validators/
│   └── url.js            # URL validation logic
└── testers/
    └── connection.js     # Connection testing logic
```

### Modified Files

```
src/
└── utils/
    └── logger.js         # Add test result formatting functions

bin/
└── cli.js                # Register test command

README.md                 # Document test command
```

### Dependencies

Add to `package.json`:
- `node-fetch` or `axios` - For HTTP requests (deep testing)

## Implementation Steps

1. Create `validators/url.js` - URL format validation
2. Create `testers/connection.js` - Connection testing (simple + deep)
3. Create `commands/test.js` - Command logic with argument parsing
4. Register `test` command in `cli.js`
5. Update `utils/logger.js` - Add test result formatting
6. Update README.md - Document the test command

## Success Criteria

- All three test modes work (current, single, all)
- Simple validation correctly identifies invalid URLs
- Deep testing accurately reports API status
- Error messages are clear and actionable
- Output is clean and readable
