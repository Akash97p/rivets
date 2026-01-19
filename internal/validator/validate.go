package validator

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"
)

// Validate checks that the project structure follows riv conventions
func Validate(layout *ProjectLayout) error {
	// 1. Must have src/main.cpp
	mainPath := filepath.Join(layout.Root, layout.MainSource)
	if _, err := os.Stat(mainPath); err != nil {
		return fmt.Errorf("missing main entry point: %s", layout.MainSource)
	}

	// 2. riv.toml must exist and be valid
	if layout.Config.Name == "" {
		return fmt.Errorf("riv.toml missing project name")
	}
	if layout.Config.Standard == "" {
		return fmt.Errorf("riv.toml missing C++ standard version")
	}

	// 3. Each lib/*/ must have include/ and src/
	for _, lib := range layout.Libraries {
		// Check include directory
		incPath := filepath.Join(layout.Root, lib.IncludePath)
		if _, err := os.Stat(incPath); err != nil {
			return fmt.Errorf("library '%s' missing include directory: %s", lib.Name, lib.IncludePath)
		}

		// Check src directory
		srcPath := filepath.Join(layout.Root, "lib", lib.Name, "src")
		if _, err := os.Stat(srcPath); err != nil {
			return fmt.Errorf("library '%s' missing src directory: %s", lib.Name, srcPath)
		}

		// 4. No .cpp files in include/
		err := filepath.Walk(incPath, func(path string, info os.FileInfo, err error) error {
			if err != nil {
				return err
			}
			if !info.IsDir() && strings.HasSuffix(info.Name(), ".cpp") {
				return fmt.Errorf("found .cpp file in include directory: %s", path)
			}
			return nil
		})
		if err != nil {
			return err
		}

		// 5. No spaces in library names
		if strings.Contains(lib.Name, " ") {
			return fmt.Errorf("library name contains spaces: %s", lib.Name)
		}
	}

	return nil
}
