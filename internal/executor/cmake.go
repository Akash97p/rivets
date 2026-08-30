package executor

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"strconv"
)

func Configure(workDir string, buildType string, verbose bool) error {
	args := []string{"-S", ".riv", "-B", ".riv/build"}
	if buildType != "" {
		args = append(args, fmt.Sprintf("-DCMAKE_BUILD_TYPE=%s", buildType))
	}
	if verbose {
		args = append(args, "--log-level=VERBOSE")
	}
	cmd := exec.Command("cmake", args...)
	cmd.Dir = workDir
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr
	if err := cmd.Run(); err != nil {
		return fmt.Errorf("cmake configure failed: %w\nHint: run 'riv doctor' to check CMake and compiler", err)
	}
	_ = symlinkCompileCommands(workDir)
	return nil
}

func Build(workDir string, parallel int, verbose bool) error {
	args := []string{"--build", ".riv/build"}
	if parallel > 0 {
		args = append(args, "-j", strconv.Itoa(parallel))
	}
	if verbose {
		args = append(args, "--verbose")
	}
	cmd := exec.Command("cmake", args...)
	cmd.Dir = workDir
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr
	if err := cmd.Run(); err != nil {
		return fmt.Errorf("build failed: %w\nHint: check compiler errors above — often a missing header or typo in src/main.cpp", err)
	}
	return nil
}

func Clean(workDir string) error {
	rivDir := filepath.Join(workDir, ".riv")
	if err := os.RemoveAll(rivDir); err != nil {
		return fmt.Errorf("clean failed: %w", err)
	}
	link := filepath.Join(workDir, "compile_commands.json")
	if fi, err := os.Lstat(link); err == nil && fi.Mode()&os.ModeSymlink != 0 {
		_ = os.Remove(link)
	}
	return nil
}

func symlinkCompileCommands(workDir string) error {
	src := filepath.Join(workDir, ".riv", "build", "compile_commands.json")
	dst := filepath.Join(workDir, "compile_commands.json")
	if _, err := os.Stat(src); err != nil {
		return nil
	}
	_ = os.Remove(dst)
	if err := os.Symlink(src, dst); err != nil {
		return nil
	}
	return nil
}
