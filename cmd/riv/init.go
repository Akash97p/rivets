package main

import (
	"fmt"
	"os"
	"os/exec"
	"regexp"

	"github.com/rivets-cli/rivets/internal/generator"
	"github.com/spf13/cobra"
)

var (
	flagStd   string
	flagNoGit bool
)

func init() {
	initCmd.Flags().StringVar(&flagStd, "std", "c++20", "C++ standard (e.g., c++17, c++20)")
	initCmd.Flags().BoolVar(&flagNoGit, "no-git", false, "Skip git initialization")
	rootCmd.AddCommand(initCmd)
}

var initCmd = &cobra.Command{
	Use:   "init [name]",
	Short: "Initialize a new C++ project",
	Args:  cobra.ExactArgs(1),
	RunE:  runInit,
}

var validStandards = map[string]bool{
	"c++11": true,
	"c++14": true,
	"c++17": true,
	"c++20": true,
	"c++23": true,
}

func runInit(cmd *cobra.Command, args []string) error {
	projectName := args[0]

	// 1. Validate project name
	if !isValidProjectName(projectName) {
		return fmt.Errorf("invalid project name '%s'. Name must contain only alphanumeric characters, hyphens, and underscores", projectName)
	}

	// 1b. Validate C++ standard
	if !validStandards[flagStd] {
		return fmt.Errorf("unsupported C++ standard '%s'. Valid options: c++11, c++14, c++17, c++20, c++23", flagStd)
	}

	// 2. Check if directory already exists
	if _, err := os.Stat(projectName); err == nil {
		return fmt.Errorf("directory '%s' already exists. Please choose a different name or remove the existing directory", projectName)
	} else if !os.IsNotExist(err) {
		return fmt.Errorf("failed to check directory '%s': %w", projectName, err)
	}

	// 3. Generate project
	config := generator.ProjectConfig{
		Name:     projectName,
		Standard: flagStd,
	}

	if err := generator.GenerateProject(config, "."); err != nil {
		return fmt.Errorf("failed to generate project: %w", err)
	}

	// 4. Initialize Git
	if !flagNoGit {
		if err := initGit(projectName); err != nil {
			fmt.Printf("⚠️  Failed to initialize git: %v\n", err)
		} else {
			fmt.Printf("Git repository initialized... ✅\n")
		}
	}

	// 5. Success Message
	fmt.Printf("✅ Project '%s' created successfully.\n", projectName)
	fmt.Printf("To get started, run:\n\n")
	fmt.Printf("  cd %s\n", projectName)
	fmt.Printf("  riv build\n")
	fmt.Printf("  riv run\n\n")

	return nil
}

var projectNameRegex = regexp.MustCompile(`^[a-zA-Z0-9_-]+$`)

func isValidProjectName(name string) bool {
	return projectNameRegex.MatchString(name)
}

func initGit(path string) error {
	// Check if git is installed
	if _, err := exec.LookPath("git"); err != nil {
		return fmt.Errorf("git not found in PATH")
	}

	cmd := exec.Command("git", "init")
	cmd.Dir = path
	// Suppress output unless error
	if out, err := cmd.CombinedOutput(); err != nil {
		return fmt.Errorf("%w: %s", err, string(out))
	}
	return nil
}