package main

import (
	"fmt"
	"os"
	"os/exec"
	"regexp"
	"strings"

	"github.com/rivets-cli/rivets/internal/generator"
	"github.com/rivets-cli/rivets/pkg/config"
	"github.com/spf13/cobra"
)

var (
	flagStd      string
	flagNoGit    bool
	flagTemplate string
	flagMinimal  bool
)

func init() {
	initCmd.Flags().StringVar(&flagStd, "std", "c++20", "C++ standard (c++17, c++20, c++23)")
	initCmd.Flags().BoolVar(&flagNoGit, "no-git", false, "Skip git initialization")
	initCmd.Flags().StringVar(&flagTemplate, "template", "full", "Template: full | minimal | lib")
	initCmd.Flags().BoolVar(&flagMinimal, "minimal", false, "Minimal project without sample lib (shorthand for --template minimal)")
	rootCmd.AddCommand(initCmd)
	rootCmd.AddCommand(newCmd)
}

var initCmd = &cobra.Command{
	Use:   "init [name]",
	Short: "Initialize a new C++ project",
	Long:  `Create a new Rivets project with riv.toml, src/main.cpp and a clean folder layout.`,
	Args:  cobra.ExactArgs(1),
	RunE:  runInit,
}

var newCmd = &cobra.Command{
	Use:   "new [name]",
	Short: "Alias for 'riv init'",
	Args:  cobra.ExactArgs(1),
	RunE:  runInit,
}

func runInit(cmd *cobra.Command, args []string) error {
	projectName := args[0]
	if !isValidProjectName(projectName) {
		return fmt.Errorf("invalid project name '%s'\nHint: use only letters, numbers, hyphens and underscores, e.g. my-project", projectName)
	}
	if strings.Contains(projectName, " ") {
		return fmt.Errorf("project name must not contain spaces")
	}
	if _, err := os.Stat(projectName); !os.IsNotExist(err) {
		return fmt.Errorf("directory '%s' already exists\nHint: choose a different name or remove the existing directory", projectName)
	}
	stdLower := strings.ToLower(strings.TrimSpace(flagStd))
	if !isValidStd(stdLower) {
		return fmt.Errorf("unsupported standard '%s'\nHint: use c++17, c++20, or c++23", flagStd)
	}
	tmpl := flagTemplate
	if flagMinimal {
		tmpl = "minimal"
	}
	if tmpl != "full" && tmpl != "minimal" && tmpl != "lib" {
		return fmt.Errorf("unknown template '%s'\nHint: use --template full|minimal|lib", tmpl)
	}
	cfg := generator.ProjectConfig{
		Name:     projectName,
		Standard: config.NormalizeStandard(stdLower),
	}
	withSample := tmpl == "full"
	if tmpl == "lib" {
		withSample = true
	}
	flagStdNorm := stdLower
	if !strings.HasPrefix(flagStdNorm, "c++") {
		flagStdNorm = "c++" + flagStdNorm
	}
	cfg.Standard = flagStdNorm

	if err := generator.GenerateProjectWithOptions(cfg, ".", generator.Options{Minimal: !withSample}); err != nil {
		return fmt.Errorf("failed to generate project: %w", err)
	}

	if !flagNoGit {
		if err := initGit(projectName); err != nil {
			fmt.Printf("⚠️  Failed to initialize git: %v\n", err)
		} else {
			fmt.Printf("Git repository initialized ✅\n")
		}
	}
	fmt.Printf("✅ Project '%s' created (%s, %s)\n", projectName, tmpl, flagStdNorm)
	fmt.Printf("To get started:\n\n")
	fmt.Printf("  cd %s\n", projectName)
	fmt.Printf("  riv build\n")
	fmt.Printf("  riv run\n\n")
	return nil
}

func isValidProjectName(name string) bool {
	if name == "." || name == ".." || strings.Contains(name, "/") || strings.Contains(name, "\\") {
		return false
	}
	re := regexp.MustCompile(`^[a-zA-Z0-9_-]+$`)
	return re.MatchString(name)
}

func isValidStd(s string) bool {
	s = strings.ToLower(strings.TrimSpace(s))
	s = strings.TrimPrefix(s, "c++")
	return s == "17" || s == "20" || s == "23"
}

func initGit(path string) error {
	if _, err := exec.LookPath("git"); err != nil {
		return fmt.Errorf("git not found in PATH")
	}
	cmd := exec.Command("git", "init")
	cmd.Dir = path
	if out, err := cmd.CombinedOutput(); err != nil {
		return fmt.Errorf("%w: %s", err, string(out))
	}
	return nil
}
