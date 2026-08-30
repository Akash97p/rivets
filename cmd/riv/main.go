package main

import (
	"fmt"
	"os"

	"github.com/spf13/cobra"
)

var version = "v0.1.0-dev"

var rootCmd = &cobra.Command{
	Use:   "riv",
	Short: "riv is a C++ project bootstrapper",
	Long:  `Rivets (riv) — C++ for beginners. Handles the first 30 minutes of setup so you can write code, not CMake.`,
	SilenceUsage:  true,
	SilenceErrors: true,
}

func init() {
	rootCmd.Version = version
	rootCmd.SetVersionTemplate("riv {{.Version}}\n")
}

func main() {
	if err := rootCmd.Execute(); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
	if len(os.Args) == 1 {
		_ = rootCmd.Help()
	}
}
