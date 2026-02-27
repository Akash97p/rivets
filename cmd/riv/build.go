package main

import (
	"fmt"
	"os"
	"path/filepath"
	"runtime"

	"github.com/rivets-cli/rivets/internal/executor"
	"github.com/rivets-cli/rivets/internal/generator"
	"github.com/rivets-cli/rivets/internal/validator"
	"github.com/spf13/cobra"
)

var buildJobs int
var verboseBuild bool

var buildCmd = &cobra.Command{
	Use:   "build",
	Short: "Build the current project",
	Long:  `Scans the project, generates CMake configuration, and compiles the project.`,
	RunE:  runBuild,
}

func init() {
	rootCmd.AddCommand(buildCmd)
	buildCmd.Flags().IntVarP(&buildJobs, "jobs", "j", runtime.NumCPU(), "Number of parallel jobs")
	buildCmd.Flags().BoolVarP(&verboseBuild, "verbose", "v", false, "Show verbose output")
}

func runBuild(cmd *cobra.Command, args []string) error {
	// 1. Get current directory
	workDir, err := os.Getwd()
	if err != nil {
		return fmt.Errorf("failed to get current directory: %w", err)
	}

	// 2. Scan project
	fmt.Println("Scanning project...")
	layout, err := validator.ScanProject(workDir)
	if err != nil {
		return fmt.Errorf("project scan failed: %w", err)
	}

	// 3. Validate project
	if err := validator.Validate(layout); err != nil {
		return fmt.Errorf("project validation failed: %w", err)
	}

	// 4. Generate CMake
	fmt.Println("Generating build configuration...")
	cmakeContent, err := generator.Generate(layout)
	if err != nil {
		return fmt.Errorf("cmake generation failed: %w", err)
	}

	// 5. Write to .riv/CMakeLists.txt
	rivDir := filepath.Join(workDir, ".riv")
	if err := os.MkdirAll(rivDir, 0755); err != nil {
		return fmt.Errorf("failed to create .riv directory: %w", err)
	}

	cmakePath := filepath.Join(rivDir, "CMakeLists.txt")
	if err := os.WriteFile(cmakePath, []byte(cmakeContent), 0644); err != nil {
		return fmt.Errorf("failed to write CMakeLists.txt: %w", err)
	}

	// 6. Configure build
	fmt.Println("Configuring CMake...")
	if err := executor.Configure(workDir); err != nil {
		return err
	}

	// 7. Build
	fmt.Println("Building...")
	if err := executor.Build(workDir, buildJobs, verboseBuild); err != nil {
		return err
	}

	// 8. Print success message
	fmt.Println("Build complete!")
	return nil
}
