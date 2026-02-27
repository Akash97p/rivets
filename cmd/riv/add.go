package main

import (
	"fmt"
	"os"
	"path/filepath"

	"github.com/rivets-cli/rivets/internal/registry"
	"github.com/rivets-cli/rivets/pkg/config"
	"github.com/spf13/cobra"
)

var addCmd = &cobra.Command{
	Use:   "add [package]",
	Short: "Add a dependency to the project",
	Args:  cobra.ExactArgs(1),
	RunE:  runAdd,
}

func init() {
	rootCmd.AddCommand(addCmd)
}

func runAdd(cmd *cobra.Command, args []string) error {
	pkgName := args[0]
	workDir, err := os.Getwd()
	if err != nil {
		return err
	}

	// Locate registry.toml (try current dir then parent dir)
	regPath := "registry.toml"
	if _, err := os.Stat(regPath); os.IsNotExist(err) {
		regPath = "../registry.toml"
		if _, err := os.Stat(regPath); os.IsNotExist(err) {
			return fmt.Errorf("local registry.toml not found (checked ./registry.toml and ../registry.toml)")
		}
	}

	// Load registry
	reg, err := registry.LoadRegistry(regPath)
	if err != nil {
		return err
	}

	// Install package
	fmt.Printf("Installing %s...\n", pkgName)
	installedPkg, err := registry.Install(pkgName, workDir, reg)
	if err != nil {
		return err
	}

	// Update riv.toml
	cfgPath := filepath.Join(workDir, "riv.toml")
	cfg, err := config.LoadConfig(cfgPath)
	if err != nil {
		return fmt.Errorf("failed to load riv.toml: %w", err)
	}

	if cfg.Dependencies == nil {
		cfg.Dependencies = make(map[string]string)
	}
	cfg.Dependencies[pkgName] = installedPkg.Version

	if err := config.SaveConfig(cfgPath, cfg); err != nil {
		return fmt.Errorf("failed to save riv.toml: %w", err)
	}

	fmt.Printf("Added %s v%s to project.\n", pkgName, installedPkg.Version)
	return nil
}
