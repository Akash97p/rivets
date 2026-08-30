package main

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"

	"github.com/spf13/cobra"
)

var testCmd = &cobra.Command{
	Use:   "test",
	Short: "Run CTest / tests",
	Long:  `If tests/ or .riv/build has CTest, runs ctest. Otherwise reports no tests found.`,
	RunE:  runTest,
}

func init() {
	rootCmd.AddCommand(testCmd)
}

func runTest(cmd *cobra.Command, args []string) error {
	workDir, err := os.Getwd()
	if err != nil {
		return err
	}
	buildDir := filepath.Join(workDir, ".riv", "build")
	if _, err := os.Stat(buildDir); os.IsNotExist(err) {
		return fmt.Errorf("no build found at %s\nHint: run 'riv build' first", buildDir)
	}
	if _, err := exec.LookPath("ctest"); err == nil {
		c := exec.Command("ctest", append([]string{"--test-dir", buildDir, "--output-on-failure"}, args...)...)
		c.Stdout = os.Stdout
		c.Stderr = os.Stderr
		c.Dir = workDir
		if err := c.Run(); err != nil {
			return fmt.Errorf("tests failed: %w", err)
		}
		fmt.Println("✅ Tests passed")
		return nil
	}
	fmt.Println("No CTest found — if you have tests/ with CMake add_test, install ctest via cmake")
	fmt.Println("Hint: add a tests/ folder with a CMakeLists.txt or use your own test runner")
	return nil
}
