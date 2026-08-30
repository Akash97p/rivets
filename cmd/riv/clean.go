package main

import (
	"fmt"
	"os"

	"github.com/rivets-cli/rivets/internal/executor"
	"github.com/spf13/cobra"
)

var cleanCmd = &cobra.Command{
	Use:   "clean",
	Short: "Remove build artifacts",
	Long:  `Removes .riv/ build directory and compile_commands symlink. Keeps your source untouched.`,
	RunE:  runClean,
}

func init() {
	rootCmd.AddCommand(cleanCmd)
}

func runClean(cmd *cobra.Command, args []string) error {
	workDir, err := os.Getwd()
	if err != nil {
		return fmt.Errorf("failed to get current directory: %w", err)
	}
	fmt.Println("Cleaning build artifacts...")
	if err := executor.Clean(workDir); err != nil {
		return err
	}
	fmt.Println("✅ Cleaned .riv/ and compile_commands.json")
	return nil
}
