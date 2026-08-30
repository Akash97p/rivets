package main

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"

	"github.com/rivets-cli/rivets/internal/validator"
	"github.com/spf13/cobra"
)

var checkCmd = &cobra.Command{
	Use:   "check",
	Short: "Lint and validate project without building",
	Long:  `Validates layout and optionally runs clang-tidy if available.`,
	RunE:  runCheck,
}

func init() {
	rootCmd.AddCommand(checkCmd)
}

func runCheck(cmd *cobra.Command, args []string) error {
	workDir, err := os.Getwd()
	if err != nil {
		return err
	}
	layout, err := validator.ScanProject(workDir)
	if err != nil {
		return err
	}
	if err := validator.Validate(layout); err != nil {
		return err
	}
	fmt.Println("✅ Layout valid")

	if bin, err := exec.LookPath("clang-tidy"); err == nil {
		fmt.Printf("Running clang-tidy (%s)...\n", bin)
		compileDB := filepath.Join(workDir, ".riv", "build", "compile_commands.json")
		if _, err := os.Stat(compileDB); err != nil {
			fmt.Println("No compile_commands.json — run 'riv build' first for full clang-tidy analysis")
			fmt.Println("✅ Check passed (layout only)")
			return nil
		}
		var srcs []string
		srcs = append(srcs, filepath.Join(layout.Root, layout.MainSource))
		for _, lib := range layout.Libraries {
			for _, s := range lib.SourceFiles {
				srcs = append(srcs, filepath.Join(workDir, s))
			}
		}
		tidyArgs := append([]string{"-p", filepath.Join(workDir, ".riv", "build")}, srcs...)
		c := exec.Command(bin, tidyArgs...)
		c.Stdout = os.Stdout
		c.Stderr = os.Stderr
		if err := c.Run(); err != nil {
			return fmt.Errorf("clang-tidy found issues")
		}
		fmt.Println("✅ clang-tidy clean")
	} else {
		fmt.Println("clang-tidy not found — skipping lint (install: sudo apt install clang-tidy)")
		fmt.Println("✅ Check passed")
	}
	return nil
}
