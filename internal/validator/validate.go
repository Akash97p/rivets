package validator

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"
)

func Validate(layout *ProjectLayout) error {
	mainPath := filepath.Join(layout.Root, layout.MainSource)
	if _, err := os.Stat(mainPath); err != nil {
		return fmt.Errorf("missing entry point: %s\nHint: create src/main.cpp — riv init does this for you", layout.MainSource)
	}
	if layout.Config.Name == "" {
		return fmt.Errorf("riv.toml: missing 'name'\nHint: set name = \"myapp\" in riv.toml")
	}
	if layout.Config.Standard == "" {
		return fmt.Errorf("riv.toml: missing 'standard'\nHint: set standard = \"c++20\" (options: c++17, c++20, c++23)")
	}
	if strings.Contains(layout.Config.Name, " ") {
		return fmt.Errorf("project name contains spaces: '%s'\nHint: use hyphens or underscores, e.g. my-project", layout.Config.Name)
	}
	for _, lib := range layout.Libraries {
		incPath := filepath.Join(layout.Root, lib.IncludePath)
		if _, err := os.Stat(incPath); err != nil {
			return fmt.Errorf("library '%s' missing include directory: %s\nHint: create %s and add headers under it", lib.Name, lib.IncludePath, lib.IncludePath)
		}
		srcPath := filepath.Join(layout.Root, "lib", lib.Name, "src")
		if _, err := os.Stat(srcPath); err != nil {
			return fmt.Errorf("library '%s' missing src directory: %s\nHint: create %s or move implementation there", lib.Name, srcPath, filepath.Join("lib", lib.Name, "src"))
		}
		if err := filepath.Walk(incPath, func(path string, info os.FileInfo, err error) error {
			if err != nil {
				return err
			}
			if !info.IsDir() && strings.HasSuffix(info.Name(), ".cpp") {
				return fmt.Errorf("found .cpp file in include directory: %s\nHint: move .cpp files to lib/%s/src/", path, lib.Name)
			}
			if info.Mode()&os.ModeSymlink != 0 {
				return fmt.Errorf("symlink not allowed: %s\nHint: copy the file instead of symlinking (security policy)", path)
			}
			return nil
		}); err != nil {
			return err
		}
		if strings.Contains(lib.Name, " ") {
			return fmt.Errorf("library name contains spaces: %s\nHint: rename to use hyphens/underscores", lib.Name)
		}
	}
	mainInfo, err := os.Lstat(filepath.Join(layout.Root, "src"))
	if err == nil && mainInfo.Mode()&os.ModeSymlink != 0 {
		return fmt.Errorf("symlink not allowed: src\nHint: src must be a regular directory")
	}
	return nil
}
