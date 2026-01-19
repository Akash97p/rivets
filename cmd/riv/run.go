package main

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"

	"github.com/rivets-cli/rivets/pkg/config"
	"github.com/spf13/cobra"
)

var runCmd = &cobra.Command{
	Use:   "run [-- args...]",
	Short: "Build and run the project",
	Long:  "Builds the project (if needed) and executes the binary. Pass arguments after --",
	RunE:  runRun,
}

func init() {
	rootCmd.AddCommand(runCmd)
	runCmd.Flags().Bool("no-build", false, "Skip build step, run existing binary")
}

func runRun(cmd *cobra.Command, args []string) error {
	// 1. Get current directory
	workDir, err := os.Getwd()
	if err != nil {
		return fmt.Errorf("failed to get current directory: %w", err)
	}

	// 2. Parse riv.toml to get project name
	cfgPath := filepath.Join(workDir, "riv.toml")
	cfg, err := config.LoadConfig(cfgPath)
	if err != nil {
		return fmt.Errorf("failed to load riv.toml: %w", err)
	}

	// 3. If --no-build flag not set, run build first
	noBuild, _ := cmd.Flags().GetBool("no-build")
	if !noBuild {
		fmt.Printf("Building %s (if needed)...\n", cfg.Name)
		// Reuse runBuild from build.go.
		// Note: runBuild uses the global 'buildJobs' variable which is initialized in build.go.
		// Since runCmd doesn't modify it, it uses the default value.
		if err := runBuild(cmd, []string{}); err != nil {
			return err
		}
	}

	// 4. Find binary at .riv/build/<projectname>
	binaryPath := filepath.Join(workDir, ".riv", "build", cfg.Name)
	if _, err := os.Stat(binaryPath); err != nil {
		return fmt.Errorf("binary not found at %s. Run 'riv build' first", binaryPath)
	}

	fmt.Printf("Running %s...\n", cfg.Name)

	// 5. Execute with os/exec, forwarding stdin/stdout/stderr
	execCmd := exec.Command(binaryPath, args...)
	execCmd.Stdin = os.Stdin
	execCmd.Stdout = os.Stdout
	execCmd.Stderr = os.Stderr

	// 6. Return exit code from binary
	if err := execCmd.Run(); err != nil {
		if exitErr, ok := err.(*exec.ExitError); ok {
			// Propagate the exit code
			os.Exit(exitErr.ExitCode())
		}
		return fmt.Errorf("execution failed: %w", err)
	}

	return nil
}
