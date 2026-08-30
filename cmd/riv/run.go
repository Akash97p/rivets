package main

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"time"

	"github.com/rivets-cli/rivets/pkg/config"
	"github.com/spf13/cobra"
)

var flagNoBuild bool
var flagWatch bool
var runRelease bool

var runCmd = &cobra.Command{
	Use:   "run [-- args...]",
	Short: "Build and run the project",
	Long:  "Builds the project (if needed) and executes the binary. Pass arguments after --. Use --watch for auto-rebuild on save.",
	RunE:  runRun,
}

func init() {
	rootCmd.AddCommand(runCmd)
	runCmd.Flags().BoolVar(&flagNoBuild, "no-build", false, "Skip build step, run existing binary")
	runCmd.Flags().BoolVarP(&flagWatch, "watch", "w", false, "Watch for changes and re-run")
	runCmd.Flags().BoolVar(&runRelease, "release", false, "Run in release mode")
}

func runRun(cmd *cobra.Command, args []string) error {
	workDir, err := os.Getwd()
	if err != nil {
		return fmt.Errorf("failed to get current directory: %w", err)
	}
	cfgPath := filepath.Join(workDir, "riv.toml")
	cfg, err := config.LoadConfig(cfgPath)
	if err != nil {
		return fmt.Errorf("failed to load riv.toml: %w", err)
	}

	if flagWatch {
		return watchAndRun(workDir, cfg.Name, args)
	}

	if !flagNoBuild {
		fmt.Printf("Building %s (if needed)...\n", cfg.Name)
		origRelease := flagRelease
		flagRelease = runRelease
		err = runBuild(cmd, []string{})
		flagRelease = origRelease
		if err != nil {
			return err
		}
	}

	binaryPath := filepath.Join(workDir, ".riv", "build", cfg.Name)
	if _, err := os.Stat(binaryPath); err != nil {
		return fmt.Errorf("binary not found at %s\nHint: run 'riv build' first", binaryPath)
	}

	fmt.Printf("Running %s...\n", cfg.Name)
	fmt.Println("────────────────────────────")
	start := time.Now()
	execCmd := exec.Command(binaryPath, args...)
	execCmd.Stdin = os.Stdin
	execCmd.Stdout = os.Stdout
	execCmd.Stderr = os.Stderr
	if err := execCmd.Run(); err != nil {
		if exitErr, ok := err.(*exec.ExitError); ok {
			fmt.Printf("────────────────────────────\n⚠️  Exited with code %d in %s\n", exitErr.ExitCode(), time.Since(start).Truncate(time.Millisecond))
			os.Exit(exitErr.ExitCode())
		}
		return fmt.Errorf("execution failed: %w", err)
	}
	fmt.Printf("────────────────────────────\n✅ Exited with code 0 in %s\n", time.Since(start).Truncate(time.Millisecond))
	return nil
}

func watchAndRun(workDir, binName string, runArgs []string) error {
	fmt.Printf("👀 Watching %s (Ctrl+C to stop)...\n", workDir)
	binaryPath := filepath.Join(workDir, ".riv", "build", binName)
	var lastRun time.Time
	for {
		needsBuild := time.Since(lastRun) > 800*time.Millisecond
		if needsBuild {
			fmt.Println("\n🔄 Change detected — rebuilding...")
			if err := runBuild(nil, []string{}); err != nil {
				fmt.Printf("Build failed: %v — waiting for fix...\n", err)
			} else {
				fmt.Println("────────────────────────────")
				execCmd := exec.Command(binaryPath, runArgs...)
				execCmd.Stdin = os.Stdin
				execCmd.Stdout = os.Stdout
				execCmd.Stderr = os.Stderr
				_ = execCmd.Run()
				fmt.Println("────────────────────────────")
			}
			lastRun = time.Now()
		}
		time.Sleep(900 * time.Millisecond)
		if !pollChanged(workDir, lastRun) {
			time.Sleep(300 * time.Millisecond)
		}
	}
}

func pollChanged(root string, since time.Time) bool {
	changed := false
	_ = filepath.Walk(root, func(p string, fi os.FileInfo, err error) error {
		if err != nil {
			return nil
		}
		if filepath.Base(p) == ".riv" || filepath.Base(p) == ".git" {
			if fi.IsDir() {
				return filepath.SkipDir
			}
			return nil
		}
		if !fi.IsDir() && (filepath.Ext(p) == ".cpp" || filepath.Ext(p) == ".h" || filepath.Ext(p) == ".hpp") {
			if fi.ModTime().After(since) {
				changed = true
				return filepath.SkipDir
			}
		}
		return nil
	})
	return changed
}
