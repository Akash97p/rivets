package config

import (
	"fmt"

	"github.com/BurntSushi/toml"
)

type ProjectConfig struct {
	Name     string `toml:"name"`
	Version  string `toml:"version"`
	Standard string `toml:"standard"`
}

func LoadConfig(path string) (*ProjectConfig, error) {
	var config ProjectConfig
	if _, err := toml.DecodeFile(path, &config); err != nil {
		return nil, fmt.Errorf("failed to decode config file: %w", err)
	}
	return &config, nil
}
