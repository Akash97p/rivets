package main

import (
	"fmt"
	"os"
	"strings"

	"github.com/rivets-cli/rivets/internal/registry"
	"github.com/spf13/cobra"
)

var searchCmd = &cobra.Command{
	Use:   "search [query]",
	Short: "Search available packages",
	RunE:  runSearch,
}

func init() {
	rootCmd.AddCommand(searchCmd)
}

func runSearch(cmd *cobra.Command, args []string) error {
	query := ""
	if len(args) > 0 {
		query = args[0]
	}
	workDir, _ := os.Getwd()
	_, reg, err := registry.FindRegistry(workDir)
	if err != nil {
		return err
	}
	results := registry.Search(reg, query)
	if len(results) == 0 {
		fmt.Printf("No packages found for '%s'\n", query)
		return nil
	}
	fmt.Printf("%-20s %-10s %-14s %s\n", "PACKAGE", "VERSION", "TYPE", "SOURCE")
	fmt.Println(strings.Repeat("-", 80))
	for _, p := range results {
		fmt.Printf("%-20s %-10s %-14s %s\n", p.Name, p.Version, p.Type, p.Source.Git)
	}
	return nil
}
