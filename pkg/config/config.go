package config

import (
	"fmt"
	"os"
	"strings"

	"github.com/BurntSushi/toml"
)

var allowedStandards = map[string]bool{
	"c++17": true, "c++20": true, "c++23": true,
	"17": true, "20": true, "23": true,
}

type ProjectConfig struct {
	Name         string            `toml:"name"`
	Version      string            `toml:"version"`
	Standard     string            `toml:"standard"`
	Dependencies map[string]string `toml:"dependencies,omitempty"`
	Build        BuildConfig       `toml:"build,omitempty"`
}

type BuildConfig struct {
	Warnings     string `toml:"warnings,omitempty"`
	Optimization string `toml:"optimization,omitempty"`
}

func LoadConfig(path string) (*ProjectConfig, error) {
	var config ProjectConfig
	if _, err := toml.DecodeFile(path, &config); err != nil {
		return nil, fmt.Errorf("failed to decode config file: %w", err)
	}
	if config.Name == "" {
		return nil, fmt.Errorf("riv.toml: missing 'name' (e.g. name = \"myapp\")")
	}
	if config.Standard == "" {
		return nil, fmt.Errorf("riv.toml: missing 'standard' (e.g. standard = \"c++20\")\nHint: use c++17, c++20, or c++23")
	}
	if !allowedStandards[strings.ToLower(strings.TrimSpace(config.Standard))] {
		return nil, fmt.Errorf("riv.toml: unsupported standard '%s' — use c++17, c++20, or c++23", config.Standard)
	}
	return &config, nil
}

func SaveConfig(path string, config *ProjectConfig) error {
	f, err := os.Create(path)
	if err != nil {
		return fmt.Errorf("failed to create config file: %w", err)
	}
	defer f.Close()
	if err := toml.NewEncoder(f).Encode(config); err != nil {
		return fmt.Errorf("failed to encode config file: %w", err)
	}
	return nil
}

func NormalizeStandard(s string) string {
	s = strings.ToLower(strings.TrimSpace(s))
	s = strings.TrimPrefix(s, "c++")
	return s
}
