package toolchain

import (
	"os/exec"
	"regexp"
)

type CompilerType int

const (
	CompilerClang CompilerType = iota
	CompilerGCC
)

type Compiler struct {
	Path    string
	Type    CompilerType
	Version string
}

type Toolchain struct {
	Compiler *Compiler
	CMake    *CMake
}

type CMake struct {
	Path    string
	Version string
}

func Detect() *Toolchain {
	tc := &Toolchain{}
	tc.Compiler = detectCompiler()
	tc.CMake = detectCMake()
	return tc
}

func detectCompiler() *Compiler {
	compilers := []struct {
		name string
		kind CompilerType
	}{
		{"clang++", CompilerClang},
		{"g++", CompilerGCC},
	}

	for _, c := range compilers {
		if path, err := exec.LookPath(c.name); err == nil {
			version := getCompilerVersion(path)
			return &Compiler{
				Path:    path,
				Type:    c.kind,
				Version: version,
			}
		}
	}
	return nil
}

func getCompilerVersion(path string) string {
	out, err := exec.Command(path, "--version").Output()
	if err != nil {
		return "unknown"
	}
	// clang version 14.0.0 (...)
	// g++ (Ubuntu 11.2.0-19ubuntu1) 11.2.0
	re := regexp.MustCompile(`(\d+\.\d+\.\d+)`)
	matches := re.FindStringSubmatch(string(out))
	if len(matches) > 1 {
		return matches[1]
	}
	return "unknown"
}

func detectCMake() *CMake {
	if path, err := exec.LookPath("cmake"); err == nil {
		version := getCMakeVersion(path)
		return &CMake{
			Path:    path,
			Version: version,
		}
	}
	return nil
}

func getCMakeVersion(path string) string {
	out, err := exec.Command(path, "--version").Output()
	if err != nil {
		return "unknown"
	}
	// cmake version 3.22.1
	re := regexp.MustCompile(`(\d+\.\d+\.\d+)`)
	matches := re.FindStringSubmatch(string(out))
	if len(matches) > 1 {
		return matches[1]
	}
	return "unknown"
}

func (c *Compiler) String() string {
    if c == nil {
        return "Not found"
    }
    var compilerType string
    switch c.Type {
    case CompilerClang:
        compilerType = "clang++"
    case CompilerGCC:
        compilerType = "g++"
    default:
        compilerType = "unknown"
    }
    return compilerType + " " + c.Version
}

func (c *CMake) String() string {
    if c == nil {
        return "Not found"
    }
    return "cmake " + c.Version
}
