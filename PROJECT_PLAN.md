# Rivets Development Plan

## Overview

This document outlines the implementation strategy for building `riv` from scratch in Go. Follow these phases sequentially to build a working MVP.

## Phase 0: Project Setup (Day 1)

### Goals
- Initialize Go project
- Set up development environment
- Create basic project structure

### Tasks
```bash
# 1. Create project
mkdir rivets && cd rivets
go mod init github.com/yourusername/rivets

# 2. Create directory structure
mkdir -p {cmd/riv,internal/{toolchain,validator,generator,registry,executor},pkg/config}
mkdir -p {docs/specs,testdata,scripts}

# 3. Install dependencies
go get github.com/BurntSushi/toml
go get github.com/spf13/cobra
```

### Project Structure
```
rivets/
├── cmd/
│   └── riv/              # CLI entry point
│       └── main.go
├── internal/             # Private packages
│   ├── toolchain/        # Compiler detection
│   ├── validator/        # Project structure validation
│   ├── generator/        # CMake generation
│   ├── registry/         # Dependency management
│   └── executor/         # Build execution
├── pkg/                  # Public packages (if any)
│   └── config/          # Config structs
├── docs/
│   └── specs/           # Design docs (already created)
├── testdata/            # Test fixtures
├── scripts/             # Build/release scripts
├── go.mod
├── go.sum
├── README.md
└── LICENSE
```

### Acceptance Criteria
- [ ] `go build ./cmd/riv` succeeds
- [ ] Project follows standard Go layout
- [ ] All dependencies installed

---

## Phase 1: Doctor Command (Day 1-2)

### Goals
- Implement toolchain detection
- Create first working command
- Establish error handling patterns

### Implementation Order

#### 1.1 Toolchain Detection
**File:** `internal/toolchain/detect.go`

```go
package toolchain

type Compiler struct {
    Path    string
    Type    CompilerType
    Version string
}

type CompilerType int
const (
    CompilerClang CompilerType = iota
    CompilerGCC
)

func Detect() (*Compiler, error) {
    // 1. Try clang++
    // 2. Fall back to g++
    // 3. Parse version
    // 4. Return result
}
```

**Tests:** `internal/toolchain/detect_test.go`

#### 1.2 Doctor Command
**File:** `cmd/riv/doctor.go`

```go
func runDoctor(cmd *cobra.Command, args []string) error {
    // 1. Check OS
    // 2. Detect compiler
    // 3. Check cmake
    // 4. Run build test
    // 5. Pretty print results
}
```

#### 1.3 Config Storage
**File:** `internal/config/config.go`

```go
type Config struct {
    Toolchain ToolchainConfig
}

func Load() (*Config, error) {
    // Read from ~/.config/riv/config.toml
}

func (c *Config) Save() error {
    // Write to ~/.config/riv/config.toml
}
```

### Testing Strategy
```go
func TestDetectCompiler(t *testing.T) {
    compiler, err := toolchain.Detect()
    require.NoError(t, err)
    require.NotEmpty(t, compiler.Path)
}
```

### Acceptance Criteria
- [ ] `riv doctor` runs without errors
- [ ] Detects clang++ or g++
- [ ] Saves config to `~/.config/riv/config.toml`
- [ ] Shows helpful error if compiler missing

---

## Phase 2: Init Command (Day 2-3)

### Goals
- Generate project skeleton
- Create initial files (riv.toml, main.cpp, etc.)
- Establish project conventions

### Implementation Order

#### 2.1 Project Templates
**File:** `internal/generator/templates.go`

```go
var mainCppTemplate = `#include <iostream>

int main() {
    std::cout << "Hello from riv!\n";
    return 0;
}
`

var rivTomlTemplate = `name = "{{.Name}}"
version = "0.1.0"
standard = "c++20"
`

func GenerateProject(name, path string) error {
    // 1. Create directories
    // 2. Write templates
    // 3. Init git
}
```

#### 2.2 Init Command
**File:** `cmd/riv/init.go`

```go
func runInit(cmd *cobra.Command, args []string) error {
    name := args[0]
    
    // 1. Validate name
    // 2. Check directory doesn't exist
    // 3. Generate project
    // 4. Print success message
}
```

### Testing Strategy
```go
func TestInitCreatesProject(t *testing.T) {
    tmpDir := t.TempDir()
    
    err := runInit(tmpDir, "testproject")
    require.NoError(t, err)
    
    // Verify files exist
    require.FileExists(t, filepath.Join(tmpDir, "testproject/riv.toml"))
    require.FileExists(t, filepath.Join(tmpDir, "testproject/src/main.cpp"))
}
```

### Acceptance Criteria
- [ ] `riv init myproject` creates directory
- [ ] Generates all required files
- [ ] Created project has valid structure
- [ ] Can `cd myproject && riv build` (once build is implemented)

---

## Phase 3: Validator (Day 3-4)

### Goals
- Validate project structure
- Scan source files
- Detect libraries and headers

### Implementation Order

#### 3.1 Project Scanner
**File:** `internal/validator/scanner.go`

```go
type ProjectLayout struct {
    Root        string
    MainSource  string
    Libraries   []LibraryLayout
    Includes    []string
    External    []string
}

func ScanProject(root string) (*ProjectLayout, error) {
    // 1. Check src/main.cpp exists
    // 2. Scan lib/ for libraries
    // 3. Scan include/ for headers
    // 4. Scan external/ for deps
}
```

#### 3.2 Validation Rules
**File:** `internal/validator/validate.go`

```go
func Validate(layout *ProjectLayout) error {
    // 1. Enforce naming conventions
    // 2. Check directory structure
    // 3. Verify riv.toml exists
    // 4. Return detailed errors
}
```

### Testing Strategy
```go
func TestValidateValidProject(t *testing.T) {
    // Create test project
    layout, err := validator.ScanProject("testdata/valid_project")
    require.NoError(t, err)
    
    err = validator.Validate(layout)
    require.NoError(t, err)
}

func TestValidateInvalidProject(t *testing.T) {
    layout, err := validator.ScanProject("testdata/missing_main")
    require.Error(t, err)
}
```

### Acceptance Criteria
- [ ] Detects missing `src/main.cpp`
- [ ] Finds all libraries in `lib/`
- [ ] Validates directory structure
- [ ] Provides helpful error messages

---

## Phase 4: CMake Generator (Day 4-6)

### Goals
- Generate CMakeLists.txt from project layout
- Support libraries and executables
- Handle include paths correctly

### Implementation Order

#### 4.1 CMake Templates
**File:** `internal/generator/cmake.go`

```go
type CMakeProject struct {
    Name       string
    Standard   string
    Executable ExecutableTarget
    Libraries  []LibraryTarget
}

func Generate(layout *validator.ProjectLayout) (string, error) {
    // 1. Build CMakeProject from layout
    // 2. Execute template
    // 3. Return CMake string
}
```

#### 4.2 Template File
**File:** `internal/generator/templates/CMakeLists.txt.tmpl`

```cmake
cmake_minimum_required(VERSION 3.16)
project({{.Name}} LANGUAGES CXX)

set(CMAKE_CXX_STANDARD {{.Standard}})
set(CMAKE_CXX_STANDARD_REQUIRED ON)

{{range .Libraries}}
add_library({{.Name}} {{join .Sources " "}})
target_include_directories({{.Name}} PUBLIC {{join .Includes " "}})
{{end}}

add_executable({{.Name}} {{join .Executable.Sources " "}})
target_include_directories({{.Name}} PRIVATE include external)
{{range .Libraries}}
target_link_libraries({{.Name}} PRIVATE {{.Name}})
{{end}}
```

### Testing Strategy
```go
func TestGenerateCMake(t *testing.T) {
    layout := createTestLayout()
    
    cmake, err := generator.Generate(layout)
    require.NoError(t, err)
    
    // Verify CMake is valid
    require.Contains(t, cmake, "add_executable")
    require.Contains(t, cmake, "set(CMAKE_CXX_STANDARD")
}
```

### Acceptance Criteria
- [ ] Generates valid CMake
- [ ] Includes all source files
- [ ] Links libraries correctly
- [ ] Sets proper include paths

---

## Phase 5: Build & Run Commands (Day 6-7)

### Goals
- Execute CMake to build project
- Run compiled binary
- Stream output to user

### Implementation Order

#### 5.1 Executor
**File:** `internal/executor/cmake.go`

```go
func Configure(workDir string) error {
    cmd := exec.Command("cmake", "-S", ".riv", "-B", ".riv/build")
    cmd.Dir = workDir
    cmd.Stdout = os.Stdout
    cmd.Stderr = os.Stderr
    return cmd.Run()
}

func Build(workDir string, parallel int) error {
    cmd := exec.Command("cmake", "--build", ".riv/build", "-j", strconv.Itoa(parallel))
    cmd.Dir = workDir
    cmd.Stdout = os.Stdout
    cmd.Stderr = os.Stderr
    return cmd.Run()
}
```

#### 5.2 Build Command
**File:** `cmd/riv/build.go`

```go
func runBuild(cmd *cobra.Command, args []string) error {
    // 1. Validate project
    // 2. Generate CMake
    // 3. Configure
    // 4. Build
}
```

#### 5.3 Run Command
**File:** `cmd/riv/run.go`

```go
func runRun(cmd *cobra.Command, args []string) error {
    // 1. Build (if needed)
    // 2. Find binary
    // 3. Execute with stdin/stdout forwarding
}
```

### Testing Strategy
```go
func TestBuildSuccess(t *testing.T) {
    tmpDir := createTestProject(t)
    
    err := runBuild(tmpDir)
    require.NoError(t, err)
    
    // Verify binary exists
    binary := filepath.Join(tmpDir, ".riv/build/testproject")
    require.FileExists(t, binary)
}
```

### Acceptance Criteria
- [ ] `riv build` compiles project
- [ ] `riv run` executes binary
- [ ] Compiler output visible to user
- [ ] Handles build errors gracefully

---

## Phase 6: Registry System (Day 8-10)

### Goals
- Parse registry.toml
- Fetch packages
- Manage cache

### Implementation Order

#### 6.1 Registry Parser
**File:** `internal/registry/registry.go`

```go
type Registry struct {
    Version string
    Packages []Package
}

type Package struct {
    Name    string
    Version string
    Type    string
    Source  Source
}

func FetchRegistry(url string) (*Registry, error) {
    // 1. Download from GitHub
    // 2. Parse TOML
    // 3. Validate schema
    // 4. Cache locally
}
```

#### 6.2 Package Installer
**File:** `internal/registry/install.go`

```go
func InstallPackage(name string, projectRoot string) error {
    // 1. Find in registry
    // 2. Clone to cache
    // 3. Copy to external/
    // 4. Compute checksums
    // 5. Update riv.lock
}
```

#### 6.3 Add Command
**File:** `cmd/riv/add.go`

```go
func runAdd(cmd *cobra.Command, args []string) error {
    pkgName := args[0]
    
    // 1. Fetch registry
    // 2. Install package
    // 3. Update lockfile
    // 4. Regenerate CMake (if built)
}
```

### Testing Strategy
```go
func TestInstallPackage(t *testing.T) {
    tmpDir := t.TempDir()
    
    // Mock registry
    registry := &Registry{...}
    
    err := registry.InstallPackage("stb_image", tmpDir)
    require.NoError(t, err)
    
    // Verify files copied
    require.FileExists(t, filepath.Join(tmpDir, "external/stb_image/stb_image.h"))
}
```

### Acceptance Criteria
- [ ] `riv add stb_image` fetches package
- [ ] Files copied to `external/`
- [ ] `riv.lock` updated
- [ ] Subsequent builds include dependency

---

## Phase 7: Lockfile & Checksums (Day 11-12)

### Goals
- Generate lockfile after adding deps
- Verify checksums on build
- Ensure reproducible builds

### Implementation Order

#### 7.1 Lockfile Manager
**File:** `internal/registry/lockfile.go`

```go
type Lockfile struct {
    Version      string
    Dependencies []Dependency
}

type Dependency struct {
    Name     string
    Version  string
    Source   Source
    Files    []File
}

type File struct {
    Path     string
    Checksum string
}

func (l *Lockfile) Write(path string) error
func ReadLockfile(path string) (*Lockfile, error)
```

#### 7.2 Checksum Verification
**File:** `internal/registry/checksum.go`

```go
func VerifyChecksums(lock *Lockfile, projectRoot string) error {
    // For each dependency
    //   For each file
    //     Compute SHA256
    //     Compare with lockfile
    //     Fail if mismatch
}
```

### Testing Strategy
```go
func TestLockfileRoundTrip(t *testing.T) {
    lock := &Lockfile{...}
    
    err := lock.Write("test.lock")
    require.NoError(t, err)
    
    lock2, err := ReadLockfile("test.lock")
    require.NoError(t, err)
    require.Equal(t, lock, lock2)
}
```

### Acceptance Criteria
- [ ] `riv.lock` generated after `riv add`
- [ ] Checksums computed for all files
- [ ] Build verifies checksums
- [ ] Mismatch causes re-fetch

---

## Phase 8: Polish & Testing (Day 13-14)

### Goals
- Comprehensive testing
- Error message improvements
- Documentation

### Tasks

1. **Integration Tests**
```bash
# Test full workflows
./scripts/test-e2e.sh
```

2. **Error Handling Audit**
- Review all error paths
- Ensure messages are helpful
- Add hints for common issues

3. **Documentation**
- Write README.md
- Create tutorial
- Document registry format

4. **CI/CD Setup**
```yaml
# .github/workflows/test.yml
name: Test
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-go@v2
      - run: go test ./...
```

### Acceptance Criteria
- [ ] All tests pass
- [ ] Code coverage > 70%
- [ ] README complete
- [ ] CI/CD working

---

## Development Workflow

### Daily Routine
1. Read relevant spec from `docs/specs/`
2. Write failing test
3. Implement feature
4. Verify test passes
5. Manual testing with real project
6. Commit with descriptive message

### Testing Each Phase
```bash
# After each phase, test manually
riv init testproject
cd testproject

# Edit src/main.cpp to test features
riv build
riv run

# Clean up
cd ..
rm -rf testproject
```

### Code Review Checklist
- [ ] Follows Go idioms
- [ ] Errors are wrapped with context
- [ ] User-facing messages are helpful
- [ ] Tests cover happy and error paths
- [ ] No security issues
- [ ] Documentation updated

---

## Post-MVP Enhancements (Future)

### v0.2
- [ ] `riv remove` command
- [ ] `riv update` command
- [ ] `riv list` command
- [ ] `riv search` command

### v0.3
- [ ] Built-in libraries (riv-log, riv-net)
- [ ] Multiple compilation modes (debug/release)
- [ ] Custom build flags

### v0.4
- [ ] Windows support
- [ ] macOS support
- [ ] Private registries

### v1.0
- [ ] Stable API
- [ ] Comprehensive documentation
- [ ] Package manager submission (apt, brew, etc.)

---

## Success Metrics

### MVP Complete When:
- [ ] Can init a project
- [ ] Can build and run
- [ ] Can add dependencies
- [ ] Works on Ubuntu 24.04
- [ ] Documentation exists
- [ ] Tests cover core functionality

### Production Ready When:
- [ ] Used by 10+ real projects
- [ ] Zero critical bugs for 1 month
- [ ] Full test coverage
- [ ] Comprehensive docs
- [ ] Security audit passed
