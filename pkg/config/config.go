package config

import (
	"fmt"
	"os"

	"github.com/BurntSushi/toml"
)

// ProjectConfig represents the riv.toml configuration file.
type ProjectConfig struct {
	Name         string            `toml:"name"`
	Version      string            `toml:"version"`
	Standard     string            `toml:"standard"`
	Build        BuildConfig       `toml:"build"`
	Dependencies map[string]string `toml:"dependencies"`
}

// BuildConfig holds build-related settings.
type BuildConfig struct {
	Warnings string `toml:"warnings"`
}

// LoadConfig reads and parses a riv.toml file at the given path.
func LoadConfig(path string) (*ProjectConfig, error) {
	var cfg ProjectConfig
	if _, err := toml.DecodeFile(path, &cfg); err != nil {
		return nil, fmt.Errorf("failed to decode %s: %w", path, err)
	}
	return &cfg, nil
}

// SaveConfig writes a ProjectConfig back to the given path in TOML format.
func SaveConfig(path string, cfg *ProjectConfig) error {
	f, err := os.Create(path)
	if err != nil {
		return fmt.Errorf("failed to open %s for writing: %w", path, err)
	}
	defer f.Close()

	encoder := toml.NewEncoder(f)
	if err := encoder.Encode(cfg); err != nil {
		return fmt.Errorf("failed to encode config: %w", err)
	}
	return nil
}
