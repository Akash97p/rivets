# Core Architecture Specification

## 1. High-Level Data Flow

```
User Command
    ↓
CLI Parser (cobra/stdlib flag)
    ↓
Command Handler
    ↓
┌─────────────┬──────────────┬─────────────┬─────────────┐
│   Doctor    │  Validator   │   Registry  │  Generator  │
│ (Toolchain) │ (Project)    │ (Deps)      │ (CMake)     │
└─────────────┴──────────────┴─────────────┴─────────────┘
    ↓
CMake Executor
    ↓
Build Output
```

### Detailed Flow

1. **CLI** → Parses arguments, validates flags
2. **Doctor** → Validates toolchain (clang++/g++, cmake)
3. **Validator** → Checks project layout (must have `src/main.cpp`)
4. **Registry** → Resolves package → Git clone (shallow) → Copy to `external/`
5. **Generator** → Scans `src/` + `lib/` + `external/` → Writes `.riv/CMakeLists.txt`
6. **Executor** → Runs `cmake -S .riv -B .riv/build` → `cmake --build .riv/build`

## 2. Module Responsibilities

### 2.1 `toolchain` Package

**Purpose:** Detect and validate C++ toolchain

**Input:** System environment
**Output:** `Compiler` struct

```go
type Compiler struct {
    Path    string  // e.g., "/usr/bin/clang++"
    Type    CompilerType  // Clang or GCC
    Version string  // e.g., "17.0.6"
}

type CompilerType int
const (
    CompilerClang CompilerType = iota
    CompilerGCC
)
```

**Logic:**
1. Check `clang++` first (priority 1)
2. Fall back to `g++` (priority 2)
3. Parse version from `--version` output
4. Verify compiler actually works (compile test program)

**Error Handling:**
* Return error if no compiler found (don't panic)
* Provide installation instructions in error message
* Check cmake separately

**Config Storage:** `~/.config/riv/config.toml`

```toml
[toolchain]
cxx = "clang++"
version = "17.0.6"
cmake = "/usr/bin/cmake"
cmake_version = "3.22.1"
detected_at = "2025-01-20T10:30:00Z"
```

### 2.2 `validator` Package

**Purpose:** Enforce project layout conventions

**Input:** Project root directory
**Output:** `ProjectLayout` struct or error

```go
type ProjectLayout struct {
    Root        string
    MainSource  string              // src/main.cpp
    Libraries   []LibraryLayout     // lib/*/
    Includes    []string            // include/*/
    External    []string            // external/*/
}

type LibraryLayout struct {
    Name         string
    SourceFiles  []string  // lib/name/src/*.cpp
    IncludePath  string    // lib/name/include/
}
```

**Validation Rules:**
* MUST have `src/main.cpp`
* MUST have `riv.toml` in root
* Each `lib/<name>/` MUST have `src/` and `include/` subdirs
* `include/<name>/` must be header-only (no .cpp files)
* No spaces in directory names
* No symlinks (security)

**Error Messages:**
```
Project validation failed:
  ✗ Missing required file: src/main.cpp
  ✓ Found riv.toml
  ✗ Library 'mylib' missing include directory: lib/mylib/include/
  
Run 'riv init <name>' to create a valid project structure.
```

### 2.3 `registry` Package

**Purpose:** Fetch and manage dependency metadata

**Input:** Package name and version (optional)
**Output:** Package metadata and local path

```go
type Package struct {
    Name     string
    Version  string
    Type     PackageType  // HeaderOnly or Library
    Source   Source
    Include  []string  // Files to copy
}

type PackageType string
const (
    PackageHeaderOnly PackageType = "header-only"
    PackageLibrary    PackageType = "library"
)

type Source struct {
    Git    string  // Repository URL
    Commit string  // Pinned commit hash
    Tag    string  // Or tag name
}
```

**Registry Location:**
* URL: `https://raw.githubusercontent.com/yourusername/riv-registry/main/registry.toml`
* Cache: `~/.cache/riv/registry.toml`
* TTL: 24 hours (configurable)

**Install Process:**
1. Download registry if cache expired
2. Find package by name
3. Clone repo to `~/.cache/riv/repos/<name>/<commit>/`
4. Copy specified files to `./external/<name>/`
5. Update `riv.lock` with commit hash and file checksums

**Security:**
* Verify HTTPS connections
* Validate commit hashes
* Compute SHA256 of copied files
* Never execute scripts during install

### 2.4 `generator` Package

**Purpose:** Generate CMakeLists.txt from project layout

**Input:** `ProjectLayout` struct
**Output:** CMakeLists.txt written to `.riv/CMakeLists.txt`

**Constraints:**
* NEVER edit user source files
* NEVER modify project structure
* Generated file is ephemeral (regenerated on every build)
* Must produce valid, human-readable CMake

**Generation Logic:**

1. **Scan Sources:**
```go
func ScanProject(layout ProjectLayout) (*CMakeProject, error) {
    project := &CMakeProject{
        Name:       layout.Config.Name,
        Standard:   layout.Config.Standard,
        Executable: ExecutableTarget{
            Name: layout.Config.Name,
            Sources: []string{"src/main.cpp"},
        },
    }
    
    // Scan lib/ for compiled libraries
    for _, lib := range layout.Libraries {
        project.Libraries = append(project.Libraries, LibraryTarget{
            Name:    lib.Name,
            Sources: lib.SourceFiles,
            Includes: []string{lib.IncludePath},
        })
    }
    
    return project, nil
}
```

2. **Generate CMake:**
```cmake
cmake_minimum_required(VERSION 3.16)
project(${PROJECT_NAME} LANGUAGES CXX)

set(CMAKE_CXX_STANDARD ${STANDARD})
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_EXPORT_COMPILE_COMMANDS ON)

# Libraries from lib/
add_library(mylib lib/mylib/src/mylib.cpp)
target_include_directories(mylib PUBLIC lib/mylib/include)

# Main executable
add_executable(${PROJECT_NAME} src/main.cpp)
target_include_directories(${PROJECT_NAME} PRIVATE include external)
target_link_libraries(${PROJECT_NAME} PRIVATE mylib)
```

**Template-Based Approach:**
* Use Go `text/template` for generation
* Keep templates in `internal/generator/templates/`
* Validate generated CMake with `cmake -P` (dry run)

### 2.5 `executor` Package

**Purpose:** Run CMake and build

**Input:** Generated CMakeLists.txt location
**Output:** Built executable or error

```go
func Configure(workDir string) error {
    cmd := exec.Command("cmake", "-S", ".riv", "-B", ".riv/build")
    cmd.Dir = workDir
    cmd.Stdout = os.Stdout
    cmd.Stderr = os.Stderr
    return cmd.Run()
}

func Build(workDir string) error {
    cmd := exec.Command("cmake", "--build", ".riv/build")
    cmd.Dir = workDir
    cmd.Stdout = os.Stdout
    cmd.Stderr = os.Stderr
    return cmd.Run()
}
```

**Features:**
* Stream output to user in real-time
* Capture error codes
* Support parallel builds (`-j`)
* Clean error messages on failure

## 3. Directory Layout (Internal)

### User-Facing Structure
```
myproject/
├── riv.toml           # User config
├── riv.lock           # Dependency lockfile (committed)
├── src/
│   └── main.cpp       # Entry point
├── lib/
│   └── mylib/
│       ├── include/mylib/
│       │   └── mylib.h
│       └── src/
│           └── mylib.cpp
├── include/           # Header-only libs
│   └── utils/
│       └── utils.h
├── external/          # Managed deps
│   └── stb_image/
│       └── stb_image.h
└── .riv/              # Generated (gitignored)
    ├── CMakeLists.txt
    └── build/
        └── myproject  # Final binary
```

### Internal Cache Structure
```
~/.cache/riv/
├── registry.toml                    # Cached registry
├── repos/                           # Git clones
│   └── stb_image/
│       └── 5c205738.../             # By commit hash
│           └── stb_image.h
└── toolchain.json                   # Compiler metadata

~/.config/riv/
└── config.toml                      # User settings
```

## 4. Configuration Files

### 4.1 `riv.toml` (Project Config)

```toml
name = "myproject"
version = "0.1.0"
standard = "c++20"

[build]
warnings = "all"      # -Wall -Wextra
optimization = "O2"   # -O2 (default for release)

[dependencies]
# Explicit only - no resolution
stb_image = "2.28"
```

### 4.2 `riv.lock` (Lockfile)

```toml
# Generated by riv - DO NOT EDIT MANUALLY

[[dependency]]
name = "stb_image"
version = "2.28"
source = "https://github.com/nothings/stb"
commit = "5c205738c191bcb0abc65c4febfa9bd25ff35234"

[[dependency.files]]
path = "stb_image.h"
checksum = "sha256:abc123..."
```

## 5. Error Handling Strategy

### Error Types
```go
type ErrType int
const (
    ErrToolchain ErrType = iota  // Missing compiler
    ErrLayout                     // Invalid project structure
    ErrBuild                      // Compilation failed
    ErrNetwork                    // Registry fetch failed
    ErrDependency                 // Package not found
)

type RivError struct {
    Type    ErrType
    Message string
    Hint    string  // User-actionable advice
    Err     error   // Wrapped error
}
```

### Error Display
```
Error: Toolchain validation failed

  Problem: No C++ compiler found in PATH
  
  Solution: Install a compiler:
    • Ubuntu/Debian: sudo apt install build-essential
    • Fedora: sudo dnf install gcc-c++
    
  Then run: riv doctor
```

## 6. Testing Strategy

### Unit Tests
* Test each package in isolation
* Mock filesystem with `afero` or `t.TempDir()`
* Test error paths explicitly

### Integration Tests
* Create real projects in temp directories
* Run full command flows
* Verify generated CMake compiles

### Example Test
```go
func TestInitBuildRun(t *testing.T) {
    tmpDir := t.TempDir()
    
    // riv init myproject
    err := cli.Init(tmpDir, "myproject")
    require.NoError(t, err)
    
    projDir := filepath.Join(tmpDir, "myproject")
    
    // riv build
    err = cli.Build(projDir)
    require.NoError(t, err)
    
    // Check binary exists
    binary := filepath.Join(projDir, ".riv/build/myproject")
    require.FileExists(t, binary)
}
```

## 7. Future Considerations

* **Incremental Builds:** Cache object files
* **Cross-Compilation:** Target multiple platforms
* **Plugin System:** Custom generators
* **LSP Integration:** Provide compile_commands.json
* **Benchmark Mode:** `riv bench` wrapper
