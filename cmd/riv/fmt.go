package main

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"

	"github.com/spf13/cobra"
)

var flagFmtCheck bool

var fmtCmd = &cobra.Command{
	Use:   "fmt",
	Short: "Format C++ sources with clang-format",
	Long:  `Runs clang-format -i on src/, lib/ and include/. Requires clang-format in PATH.`,
	RunE:  runFmt,
}

func init() {
	fmtCmd.Flags().BoolVar(&flagFmtCheck, "check", false, "Check if files need formatting (no write)")
	rootCmd.AddCommand(fmtCmd)
}

func runFmt(cmd *cobra.Command, args []string) error {
	workDir, err := os.Getwd()
	if err != nil {
		return err
	}
	bin, err := exec.LookPath("clang-format")
	if err != nil {
		return fmt.Errorf("clang-format not found in PATH\nHint: sudo apt install clang-format  |  brew install clang-format")
	}
	var files []string
	for _, dir := range []string{"src", "lib", "include"} {
		_ = filepath.Walk(filepath.Join(workDir, dir), func(p string, fi os.FileInfo, err error) error {
			if err != nil {
				return nil
			}
			if !fi.IsDir() && (filepath.Ext(p) == ".cpp" || filepath.Ext(p) == ".h" || filepath.Ext(p) == ".hpp" || filepath.Ext(p) == ".cc") {
				files = append(files, p)
			}
			return nil
		})
	}
	if len(files) == 0 {
		fmt.Println("No C++ files found to format.")
		return nil
	}
	if flagFmtCheck {
		args := append([]string{"--dry-run", "--Werror"}, files...)
		c := exec.Command(bin, args...)
		c.Stdout = os.Stdout
		c.Stderr = os.Stderr
		if err := c.Run(); err != nil {
			return fmt.Errorf("some files need formatting — run 'riv fmt'")
		}
		fmt.Println("✅ All files formatted correctly.")
		return nil
	}
	args2 := append([]string{"-i"}, files...)
	c := exec.Command(bin, args2...)
	c.Stdout = os.Stdout
	c.Stderr = os.Stderr
	if err := c.Run(); err != nil {
		return fmt.Errorf("clang-format failed: %w", err)
	}
	fmt.Printf("✅ Formatted %d file(s)\n", len(files))
	return nil
}
