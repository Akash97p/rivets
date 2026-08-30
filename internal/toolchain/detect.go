package toolchain

import (
	"os/exec"
	"regexp"
	"strconv"
	"strings"
)

type CompilerType int

const (
	CompilerClang CompilerType = iota
	CompilerGCC
	CompilerMSVC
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
		{"cl", CompilerMSVC},
	}
	for _, c := range compilers {
		if path, err := exec.LookPath(c.name); err == nil {
			version := getCompilerVersion(path)
			return &Compiler{Path: path, Type: c.kind, Version: version}
		}
	}
	return nil
}

func getCompilerVersion(path string) string {
	out, err := exec.Command(path, "--version").Output()
	if err != nil {
		return "unknown"
	}
	re := regexp.MustCompile(`(\d+\.\d+\.\d+)`)
	matches := re.FindStringSubmatch(string(out))
	if len(matches) > 1 {
		return matches[1]
	}
	re2 := regexp.MustCompile(`(\d+\.\d+)`)
	m2 := re2.FindStringSubmatch(string(out))
	if len(m2) > 1 {
		return m2[1] + ".0"
	}
	return "unknown"
}

func detectCMake() *CMake {
	if path, err := exec.LookPath("cmake"); err == nil {
		version := getCMakeVersion(path)
		return &CMake{Path: path, Version: version}
	}
	return nil
}

func getCMakeVersion(path string) string {
	out, err := exec.Command(path, "--version").Output()
	if err != nil {
		return "unknown"
	}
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
	case CompilerMSVC:
		compilerType = "cl (MSVC)"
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

func (c *Compiler) MeetsMinimum() bool {
	if c == nil || c.Version == "unknown" {
		return false
	}
	maj := parseMajor(c.Version)
	switch c.Type {
	case CompilerClang:
		return maj >= 10
	case CompilerGCC:
		return maj >= 9
	case CompilerMSVC:
		return maj >= 19
	}
	return true
}

func (c *CMake) MeetsMinimum() bool {
	if c == nil || c.Version == "unknown" {
		return false
	}
	return parseMajor(c.Version) >= 3 && parseMinor(c.Version) >= 0 || parseMajor(c.Version) > 3
}

func (c *CMake) IsAtLeast(major, minor int) bool {
	if c == nil {
		return false
	}
	maj := parseMajor(c.Version)
	min := parseMinor(c.Version)
	if maj > major {
		return true
	}
	if maj == major && min >= minor {
		return true
	}
	return false
}

func parseMajor(v string) int {
	parts := strings.Split(v, ".")
	n, _ := strconv.Atoi(parts[0])
	return n
}
func parseMinor(v string) int {
	parts := strings.Split(v, ".")
	if len(parts) < 2 {
		return 0
	}
	n, _ := strconv.Atoi(parts[1])
	return n
}
