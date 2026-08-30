package main

import (
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"

	"github.com/rivets-cli/rivets/internal/validator"
	"github.com/rivets-cli/rivets/pkg/config"
	"github.com/spf13/cobra"
)

var flagInfoJSON bool

var infoCmd = &cobra.Command{
	Use:   "info",
	Short: "Show project information and layout",
	Long:  `Prints riv.toml, discovered libraries, include dirs and external deps. Useful for debugging.`,
	RunE:  runInfo,
}

func init() {
	infoCmd.Flags().BoolVar(&flagInfoJSON, "json", false, "Output as JSON")
	rootCmd.AddCommand(infoCmd)
}

func runInfo(cmd *cobra.Command, args []string) error {
	workDir, err := os.Getwd()
	if err != nil {
		return err
	}
	cfg, err := config.LoadConfig(filepath.Join(workDir, "riv.toml"))
	if err != nil {
		return err
	}
	layout, err := validator.ScanProject(workDir)
	if err != nil {
		return err
	}
	_ = validator.Validate(layout)

	if flagInfoJSON {
		out := map[string]interface{}{
			"root":       workDir,
			"config":     cfg,
			"main":       layout.MainSource,
			"libraries":  layout.Libraries,
			"includes":   layout.Includes,
			"external":   layout.External,
		}
		enc := json.NewEncoder(os.Stdout)
		enc.SetIndent("", "  ")
		return enc.Encode(out)
	}

	fmt.Printf("Project: %s v%s (%s)\n", cfg.Name, cfg.Version, cfg.Standard)
	fmt.Printf("Root:    %s\n", workDir)
	fmt.Printf("Entry:   %s\n", layout.MainSource)
	fmt.Println()
	fmt.Printf("Libraries (%d):\n", len(layout.Libraries))
	if len(layout.Libraries) == 0 {
		fmt.Println("  (none) — add code under lib/<name>/src + headers in lib/<name>/include/<name>/")
	}
	for _, lib := range layout.Libraries {
		fmt.Printf("  • %s  include=%s  sources=%d\n", lib.Name, lib.IncludePath, len(lib.SourceFiles))
		for _, s := range lib.SourceFiles {
			fmt.Printf("      - %s\n", s)
		}
	}
	fmt.Printf("\nHeader-only includes (%d):\n", len(layout.Includes))
	for _, inc := range layout.Includes {
		fmt.Printf("  • %s\n", inc)
	}
	fmt.Printf("\nExternal deps (%d):\n", len(layout.External))
	for _, e := range layout.External {
		fmt.Printf("  • %s\n", e)
	}
	if len(cfg.Dependencies) > 0 {
		fmt.Printf("\nDependencies from riv.toml:\n")
		for k, v := range cfg.Dependencies {
			fmt.Printf("  • %s = \"%s\"\n", k, v)
		}
	}
	fmt.Printf("\nBuild output: .riv/build/%s\n", cfg.Name)
	fmt.Printf("Compile DB:   .riv/build/compile_commands.json (symlinked to ./compile_commands.json)\n")
	return nil
}
