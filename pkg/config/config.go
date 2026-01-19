package config

import (
	"fmt"
	"os"

	"github.com/BurntSushi/toml"
)

type ProjectConfig struct {
	Name         string            `toml:"name"`
	Version      string            `toml:"version"`
	Standard     string            `toml:"standard"`
	Dependencies map[string]string `toml:"dependencies,omitempty"`
}

func LoadConfig(path string) (*ProjectConfig, error) {
	var config ProjectConfig
	if _, err := toml.DecodeFile(path, &config); err != nil {
		return nil, fmt.Errorf("failed to decode config file: %w", err)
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