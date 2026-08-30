package main

import (
	"fmt"
	"os"
	"path/filepath"
	"runtime"
	"time"

	"github.com/rivets-cli/rivets/internal/executor"
	"github.com/rivets-cli/rivets/internal/generator"
	"github.com/rivets-cli/rivets/internal/validator"
	"github.com/spf13/cobra"
)

var buildJobs int
var verboseBuild bool
var flagRelease bool
var flagDebug bool
var flagClean bool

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
	buildCmd.Flags().BoolVar(&flagRelease, "release", false, "Build in Release mode (optimized)")
	buildCmd.Flags().BoolVar(&flagDebug, "debug", false, "Build in Debug mode (default)")
	buildCmd.Flags().BoolVar(&flagClean, "clean", false, "Clean before building")
}

func runBuild(cmd *cobra.Command, args []string) error {
	start := time.Now()
	workDir, err := os.Getwd()
	if err != nil {
		return fmt.Errorf("failed to get current directory: %w", err)
	}

	if flagClean {
		fmt.Println("Cleaning previous build...")
		if err := executor.Clean(workDir); err != nil {
			return err
		}
	}

	buildType := "Debug"
	if flagRelease {
		buildType = "Release"
	}
	if flagDebug && flagRelease {
		return fmt.Errorf("--debug and --release are mutually exclusive")
	}

	fmt.Println("Scanning project...")
	layout, err := validator.ScanProject(workDir)
	if err != nil {
		return fmt.Errorf("project scan failed: %w", err)
	}
	if err := validator.Validate(layout); err != nil {
		return fmt.Errorf("project validation failed: %w", err)
	}

	fmt.Println("Generating build configuration...")
	cmakeContent, err := generator.Generate(layout)
	if err != nil {
		return fmt.Errorf("cmake generation failed: %w", err)
	}
	rivDir := filepath.Join(workDir, ".riv")
	if err := os.MkdirAll(rivDir, 0755); err != nil {
		return fmt.Errorf("failed to create .riv directory: %w", err)
	}
	cmakePath := filepath.Join(rivDir, "CMakeLists.txt")
	if err := os.WriteFile(cmakePath, []byte(cmakeContent), 0644); err != nil {
		return fmt.Errorf("failed to write CMakeLists.txt: %w", err)
	}

	fmt.Printf("Configuring CMake (%s)...\n", buildType)
	if err := executor.Configure(workDir, buildType, verboseBuild); err != nil {
		return err
	}

	fmt.Println("Building...")
	if err := executor.Build(workDir, buildJobs, verboseBuild); err != nil {
		return err
	}

	elapsed := time.Since(start).Truncate(time.Millisecond)
	fmt.Printf("✅ Build complete in %s!\n", elapsed)
	fmt.Printf("Binary: .riv/build/%s\n", layout.Config.Name)
	fmt.Printf("Run with: riv run\n")
	return nil
}
