package main

import (
	"fmt"
	"os"
	"path/filepath"

	"github.com/rivets-cli/rivets/internal/registry"
	"github.com/rivets-cli/rivets/pkg/config"
	"github.com/spf13/cobra"
)

var removeCmd = &cobra.Command{
	Use:   "remove [package]",
	Short: "Remove a dependency",
	Args:  cobra.ExactArgs(1),
	RunE:  runRemove,
}

func init() {
	rootCmd.AddCommand(removeCmd)
}

func runRemove(cmd *cobra.Command, args []string) error {
	pkgName := args[0]
	workDir, err := os.Getwd()
	if err != nil {
		return err
	}
	if err := registry.Remove(pkgName, workDir); err != nil {
		return err
	}
	cfgPath := filepath.Join(workDir, "riv.toml")
	if cfg, err := config.LoadConfig(cfgPath); err == nil {
		if cfg.Dependencies != nil {
			delete(cfg.Dependencies, pkgName)
			_ = config.SaveConfig(cfgPath, cfg)
		}
	}
	fmt.Printf("Removed %s\n", pkgName)
	return nil
}
