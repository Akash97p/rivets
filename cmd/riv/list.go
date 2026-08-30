package main

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"

	"github.com/rivets-cli/rivets/internal/registry"
	"github.com/rivets-cli/rivets/pkg/config"
	"github.com/spf13/cobra"
)

var listCmd = &cobra.Command{
	Use:   "list",
	Short: "List installed dependencies",
	RunE:  runList,
}

func init() {
	rootCmd.AddCommand(listCmd)
}

func runList(cmd *cobra.Command, args []string) error {
	workDir, err := os.Getwd()
	if err != nil {
		return err
	}
	cfgPath := filepath.Join(workDir, "riv.toml")
	cfg, err := config.LoadConfig(cfgPath)
	if err != nil {
		return err
	}
	if len(cfg.Dependencies) == 0 {
		fmt.Println("No dependencies installed.")
		fmt.Println("Hint: riv add <package> or riv search to discover packages")
		return nil
	}
	fmt.Printf("%-20s %-12s %s\n", "PACKAGE", "VERSION", "TYPE")
	fmt.Println(strings.Repeat("-", 50))
	regPath, reg, _ := registry.FindRegistry(workDir)
	_ = regPath
	for name, ver := range cfg.Dependencies {
		typ := "unknown"
		if reg != nil {
			for _, p := range reg.Packages {
				if p.Name == name {
					typ = p.Type
					break
				}
			}
		}
		fmt.Printf("%-20s %-12s %s\n", name, ver, typ)
	}
	lockPath := filepath.Join(workDir, "riv.lock")
	if _, err := os.Stat(lockPath); err == nil {
		fmt.Printf("\nLockfile: %s\n", lockPath)
	}
	return nil
}
