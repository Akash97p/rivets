# CLI Command Specification

## 1. Global Flags

| Flag | Short | Description | Default |
|------|-------|-------------|---------|
| `--verbose` | `-v` | Enable debug logging | `false` |
| `--quiet` | `-q` | Suppress non-error output | `false` |
| `--color` | | Force colored output | auto-detect |
| `--no-color` | | Disable colored output | `false` |

**Verbosity Levels:**
* Default: Progress indicators, warnings, errors
* `--verbose`: + Debug logs, CMake output, compiler commands
* `--quiet`: Errors only

## 2. Command Reference

### 2.1 `riv init <name>`

**Purpose:** Create a new C++ project with standard structure

**Usage:**
```bash
riv init myproject
cd myproject
riv
```

**Options:**
| Flag | Description | Default |
|------|-------------|---------|
| `--std=<n>` | C++ standard (11, 14, 17, 20, 23) | `20` |
| `--git` | Initialize git repository | `true` |
| `--no-git` | Skip git initialization | - |

**Generated Structure:**
```
myproject/
├── riv.toml
├── .gitignore
├── src/
│   └── main.cpp
├── lib/
│   └── sample/
│       ├── include/sample/
│       │   └── sample.h
│       └── src/
│           └── sample.cpp
└── include/
    └── utils/
        └── utils.h
```

**Generated Files:**

**`riv.toml`:**
```toml
name = "myproject"
version = "0.1.0"
standard = "c++20"

[build]
warnings = "all"
```

**`src/main.cpp`:**
```cpp
#include <iostream>
#include "sample/sample.h"
#include "utils/utils.h"

int main() {
    std::cout << "Hello from riv!\n";
    std::cout << "2 + 3 = " << add(2, 3) << "\n";
    print_utils_message();
    return 0;
}
```

**`.gitignore`:**
```
.riv/
*.o
*.a
.vscode/
.idea/
```

**Error Conditions:**
* Directory already exists → Fail with error
* Invalid project name (spaces, special chars) → Fail with error
* No write permissions → Fail with error

---

### 2.2 `riv doctor`

**Purpose:** Validate development environment and toolchain

**Usage:**
```bash
riv doctor
```

**Checks Performed:**

1. **Operating System**
   - ✓ Linux (native or WSL)
   - ⚠ macOS (experimental)
   - ✗ Windows native (unsupported)

2. **CMake**
   - Check: `cmake --version`
   - Minimum: 3.16
   - Recommended: 3.22+

3. **C++ Compiler**
   - Priority: `clang++` → `g++`
   - Check: `clang++ --version` or `g++ --version`
   - Minimum: clang 10, gcc 9
   - Recommended: clang 14+, gcc 11+

4. **Build Essentials** (Functional test)
   - Compile test program:
   ```cpp
   #include <iostream>
   int main() { std::cout << "OK\n"; }
   ```
   - Link test (ensures `ld` works)

5. **Git** (For dependency management)
   - Check: `git --version`
   - Minimum: 2.25

**Output Example:**

**Success:**
```
Checking development environment...

✓ Operating System: Linux (Ubuntu 24.04)
✓ CMake: 3.22.1 (OK)
✓ Compiler: clang++ 17.0.6 (Excellent)
✓ Build Test: Passed
✓ Git: 2.39.2 (OK)

Your system is ready for C++ development with riv!
```

**Failure:**
```
Checking development environment...

✓ Operating System: Linux (Ubuntu 24.04)
✗ CMake: Not found
✗ Compiler: Not found
⚠ Git: 2.20.1 (Old, but OK)

Missing required tools:

  1. CMake is not installed
     Install: sudo apt install cmake
  
  2. No C++ compiler found
     Install: sudo apt install build-essential
     
After installing, rerun: riv doctor
```

**Options:**
| Flag | Description |
|------|-------------|
| `--fix` | Attempt to install missing tools (interactive) |
| `--json` | Output results in JSON format |

---

### 2.3 `riv build`

**Purpose:** Compile the project

**Usage:**
```bash
riv build
```

**Pipeline:**
1. Validate project structure
2. Scan dependencies (`riv.lock`)
3. Verify checksums of `external/` files
4. Generate `.riv/CMakeLists.txt`
5. Configure CMake: `cmake -S .riv -B .riv/build`
6. Build: `cmake --build .riv/build`

**Options:**
| Flag | Description | Default |
|------|-------------|---------|
| `-j <n>` | Parallel jobs | CPU cores |
| `--release` | Release mode (optimized) | Debug |
| `--debug` | Debug mode (symbols, no opt) | ✓ |
| `--clean` | Clean before building | `false` |

**Output Example:**

**Success:**
```
Building myproject...

[1/4] Scanning project
[2/4] Generating CMake
[3/4] Configuring build
[4/4] Compiling

✓ Built successfully in 2.3s

Binary: .riv/build/myproject
Run with: riv run
```

**Failure:**
```
Building myproject...

[1/4] Scanning project
[2/4] Generating CMake
[3/4] Configuring build
[4/4] Compiling

✗ Build failed

Error in src/main.cpp:5:
  undefined reference to 'missing_function'
  
Hint: Did you forget to link a library?
      Check your riv.toml dependencies.
```

**Error Conditions:**
* Missing `src/main.cpp` → Fail with validation error
* Compiler error → Show compiler output
* Checksum mismatch → Re-fetch dependency

---

### 2.4 `riv run`

**Purpose:** Build and execute the project

**Usage:**
```bash
riv run
riv run -- arg1 arg2  # Pass arguments to program
```

**Pipeline:**
1. Run `riv build` (if out of date)
2. Execute binary from `.riv/build/<n>`
3. Forward `stdin`, `stdout`, `stderr`

**Options:**
| Flag | Description |
|------|-------------|
| `--no-build` | Skip build, run existing binary |
| `--release` | Build in release mode before running |

**Output Example:**
```
Building myproject (if needed)...
✓ Up to date

Running myproject...
────────────────────────────
Hello from riv!
2 + 3 = 5
────────────────────────────
✓ Exited with code 0
```

**Error Conditions:**
* Build fails → Don't run
* Binary not found → Suggest `riv build`
* Segfault → Show exit code

---

### 2.5 `riv clean`

**Purpose:** Remove build artifacts

**Usage:**
```bash
riv clean
```

**What Gets Deleted:**
* `.riv/build/` directory
* `.riv/CMakeLists.txt`
* `.riv/cmake_cache/`

**What Stays:**
* `external/` (dependencies)
* `riv.lock`
* User source files

**Options:**
| Flag | Description |
|------|-------------|
| `--all` | Also remove `external/` dependencies |
| `--cache` | Clean global cache (`~/.cache/riv/`) |

---

### 2.6 `riv add <package>`

**Purpose:** Add a dependency to the project

**Usage:**
```bash
riv add stb_image
riv add paho_mqtt_c --version 1.3.13
```

**Pipeline:**
1. Fetch registry (`~/.cache/riv/registry.toml`)
2. Resolve package name → git repo + commit
3. Clone to `~/.cache/riv/repos/<n>/<commit>/`
4. Copy files to `./external/<n>/`
5. Compute checksums
6. Update `riv.lock`
7. Regenerate CMake (if already built)

**Options:**
| Flag | Description | Default |
|------|-------------|---------|
| `--version <v>` | Specific version | Latest |
| `--update` | Update existing dependency | - |

**Output Example:**

**Success:**
```
Adding stb_image...

[1/3] Fetching registry
[2/3] Cloning repository
[3/3] Installing to external/

✓ Added stb_image v2.28

Files installed:
  external/stb_image/stb_image.h

Usage:
  #include "stb_image/stb_image.h"
  
  // In ONE source file:
  #define STB_IMAGE_IMPLEMENTATION
  #include "stb_image/stb_image.h"
  
Updated: riv.lock
```

**Failure:**
```
Adding unknown_lib...

✗ Package not found in registry

Available packages:
  • stb_image - Image loading
  • paho_mqtt_c - MQTT client
  • ... (show top 10)
  
Search: riv search mqtt
```

**Error Conditions:**
* Package not in registry → Suggest similar names
* Network error → Use cached registry if available
* Git clone fails → Show git error

---

### 2.7 `riv remove <package>`

**Purpose:** Remove a dependency

**Usage:**
```bash
riv remove stb_image
```

**Pipeline:**
1. Find package in `riv.lock`
2. Delete from `external/<n>/`
3. Remove from `riv.lock`
4. Regenerate CMake

**Options:**
| Flag | Description |
|------|-------------|
| `--force` | Don't ask for confirmation |

---

### 2.8 `riv list`

**Purpose:** Show installed dependencies

**Usage:**
```bash
riv list
riv list --available  # Show registry
```

**Output Example:**
```
Installed dependencies:

  stb_image      v2.28   (header-only)
  paho_mqtt_c    v1.3.13 (library)
  
Total: 2 packages
```

---

### 2.9 `riv search <query>`

**Purpose:** Search registry for packages

**Usage:**
```bash
riv search mqtt
riv search image
```

**Output Example:**
```
Found 2 packages matching "mqtt":

  paho_mqtt_c - Eclipse Paho MQTT C client
    Version: 1.3.13
    License: EPL-2.0
    Type: library
    
  mosquitto - Mosquitto MQTT broker library
    Version: 2.0.15
    License: EPL-2.0
    Type: library
```

---

### 2.10 `riv update`

**Purpose:** Update all dependencies to latest versions

**Usage:**
```bash
riv update
riv update stb_image  # Update specific package
```

**Options:**
| Flag | Description |
|------|-------------|
| `--dry-run` | Show what would be updated |
| `--major` | Allow major version updates |

---

### 2.11 `riv cache`

**Purpose:** Manage local cache

**Usage:**
```bash
riv cache list      # Show cached repos
riv cache clean     # Remove unused repos
riv cache clear     # Delete entire cache
```

---

## 3. Exit Codes

| Code | Meaning |
|------|---------|
| 0 | Success |
| 1 | General error |
| 2 | Validation error (bad project structure) |
| 3 | Toolchain error (missing compiler) |
| 4 | Build error (compilation failed) |
| 5 | Network error (registry fetch failed) |
| 6 | Dependency error (package not found) |

---

## 4. Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `RIV_HOME` | Config directory | `~/.config/riv` |
| `RIV_CACHE` | Cache directory | `~/.cache/riv` |
| `RIV_REGISTRY` | Registry URL | (built-in) |
| `RIV_COMPILER` | Force specific compiler | auto-detect |
| `RIV_NO_COLOR` | Disable colors | `false` |

---

## 5. Interactive Features

### 5.1 Progress Indicators

Use spinners for long operations:
```
⠋ Cloning repository...
⠙ Cloning repository...
⠹ Cloning repository...
✓ Cloning repository... Done (2.3s)
```

### 5.2 Confirmation Prompts

For destructive operations:
```
Remove stb_image from project?
This will delete external/stb_image/ and update riv.lock.

[y/N]: _
```

### 5.3 Help Messages

```bash
riv --help
riv init --help
riv add --help
```

Show context-sensitive help with examples.

---

## 6. Shell Integration

### 6.1 Completion Scripts

```bash
# Generate completion
riv completion bash > /etc/bash_completion.d/riv
riv completion zsh > ~/.zsh/completions/_riv
riv completion fish > ~/.config/fish/completions/riv.fish
```

### 6.2 Aliases (Suggested)

```bash
alias r='riv'
alias rr='riv run'
alias rb='riv build'
alias ra='riv add'
```

---

## 7. Error Message Guidelines

### Good Error Messages

**Bad:**
```
Error: build failed
```

**Good:**
```
Build failed in src/main.cpp:12

  error: 'add' was not declared in this scope
  
Possible causes:
  1. Missing #include "sample/sample.h"
  2. Function not defined in library
  
Fix: Add the header or check the function exists
```

### Actionable Hints

Every error should suggest next steps:
* Missing compiler → Installation command
* Missing file → Expected location
* Syntax error → Link to C++ docs

---

## 8. Testing Commands

### 8.1 Integration Test Scenarios

```bash
# Scenario 1: Init → Build → Run
riv init test1
cd test1
riv build
riv run
cd ..

# Scenario 2: Add dependency
riv init test2
cd test2
riv add stb_image
# Edit src/main.cpp to use stb_image
riv build
cd ..

# Scenario 3: Error handling
riv init test3
cd test3
rm src/main.cpp  # Break project
riv build  # Should fail gracefully
```

### 8.2 Manual Test Checklist

- [ ] `riv doctor` detects compiler correctly
- [ ] `riv init` creates valid project
- [ ] `riv build` compiles successfully
- [ ] `riv run` passes stdin/stdout correctly
- [ ] `riv add` fetches and installs dependency
- [ ] `riv remove` cleans up properly
- [ ] Error messages are helpful
- [ ] `--verbose` shows debug info
- [ ] `--quiet` suppresses output
- [ ] `Ctrl+C` cancels gracefully
