package validator

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"

	"github.com/rivets-cli/rivets/pkg/config"
)

type ProjectLayout struct {
	Root       string
	Config     config.ProjectConfig
	MainSource string          // src/main.cpp relative to Root
	Libraries  []LibraryLayout
	Includes   []string // include/*/ relative to Root
	External   []string // external/*/ relative to Root
}

type LibraryLayout struct {
	Name        string
	SourceFiles []string // lib/name/src/*.cpp relative to Root
	IncludePath string   // lib/name/include/ relative to Root
}

// ScanProject walks the project directory and builds a layout
func ScanProject(root string) (*ProjectLayout, error) {
	// 1. Read and parse riv.toml
	cfgPath := filepath.Join(root, "riv.toml")
	cfg, err := config.LoadConfig(cfgPath)
	if err != nil {
		return nil, fmt.Errorf("failed to load riv.toml: %w", err)
	}

	layout := &ProjectLayout{
		Root:   root,
		Config: *cfg,
	}

	// 2. Check src/main.cpp exists
	// We just set the expected path here, Validate will check existence/correctness
	layout.MainSource = filepath.Join("src", "main.cpp")

	// 3. Scan lib/*/ directories
	libDir := filepath.Join(root, "lib")
	entries, err := os.ReadDir(libDir)
	if err == nil {
		for _, entry := range entries {
			if entry.IsDir() {
				libName := entry.Name()
				libLayout := LibraryLayout{
					Name:        libName,
					IncludePath: filepath.Join("lib", libName, "include"),
				}

				// Find sources
				srcDir := filepath.Join(libDir, libName, "src")
				srcEntries, err := os.ReadDir(srcDir)
				if err == nil {
					for _, srcEntry := range srcEntries {
						if !srcEntry.IsDir() && strings.HasSuffix(srcEntry.Name(), ".cpp") {
							libLayout.SourceFiles = append(libLayout.SourceFiles, filepath.Join("lib", libName, "src", srcEntry.Name()))
						}
					}
				}
				layout.Libraries = append(layout.Libraries, libLayout)
			}
		}
	}

	// 4. Scan include/*/ directories
	includeDir := filepath.Join(root, "include")
	incEntries, err := os.ReadDir(includeDir)
	if err == nil {
		for _, entry := range incEntries {
			if entry.IsDir() {
				layout.Includes = append(layout.Includes, filepath.Join("include", entry.Name()))
			}
		}
	}

	// 5. Scan external/*/ directories
	externalDir := filepath.Join(root, "external")
	extEntries, err := os.ReadDir(externalDir)
	if err == nil {
		for _, entry := range extEntries {
			if entry.IsDir() {
				layout.External = append(layout.External, filepath.Join("external", entry.Name()))
			}
		}
	}

	return layout, nil
}
