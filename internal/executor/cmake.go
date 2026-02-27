package executor

import (
	"fmt"
	"os"
	"os/exec"
	"strconv"
)

// Configure runs cmake to configure the build
func Configure(workDir string) error {
	cmd := exec.Command("cmake", "-S", ".riv", "-B", ".riv/build")
	cmd.Dir = workDir
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr
	
	if err := cmd.Run(); err != nil {
		return fmt.Errorf("cmake configure failed: %w", err)
	}
	return nil
}

// Build runs cmake to build the project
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
		return fmt.Errorf("build failed: %w", err)
	}
	return nil
}
