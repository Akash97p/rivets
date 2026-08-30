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
	MainSource string
	Libraries  []LibraryLayout
	Includes   []string
	External   []string
}

type LibraryLayout struct {
	Name        string
	SourceFiles []string
	IncludePath string
}

func ScanProject(root string) (*ProjectLayout, error) {
	cfgPath := filepath.Join(root, "riv.toml")
	cfg, err := config.LoadConfig(cfgPath)
	if err != nil {
		return nil, fmt.Errorf("failed to load riv.toml: %w", err)
	}
	layout := &ProjectLayout{
		Root:   root,
		Config: *cfg,
	}
	layout.MainSource = filepath.Join("src", "main.cpp")

	libDir := filepath.Join(root, "lib")
	entries, err := os.ReadDir(libDir)
	if err == nil {
		for _, entry := range entries {
			if !entry.IsDir() {
				continue
			}
			if isSymlink(filepath.Join(libDir, entry.Name())) {
				continue
			}
			libName := entry.Name()
			if strings.Contains(libName, " ") {
				continue
			}
			libLayout := LibraryLayout{
				Name:        libName,
				IncludePath: filepath.Join("lib", libName, "include"),
			}
			srcDir := filepath.Join(libDir, libName, "src")
			_ = filepath.WalkDir(srcDir, func(path string, d os.DirEntry, err error) error {
				if err != nil {
					return nil
				}
				if isSymlink(path) {
					if d.IsDir() {
						return filepath.SkipDir
					}
					return nil
				}
				if !d.IsDir() && strings.HasSuffix(d.Name(), ".cpp") {
					rel, _ := filepath.Rel(root, path)
					libLayout.SourceFiles = append(libLayout.SourceFiles, filepath.ToSlash(rel))
				}
				return nil
			})
			layout.Libraries = append(layout.Libraries, libLayout)
		}
	}

	includeDir := filepath.Join(root, "include")
	incEntries, err := os.ReadDir(includeDir)
	if err == nil {
		for _, entry := range incEntries {
			if entry.IsDir() && !isSymlink(filepath.Join(includeDir, entry.Name())) {
				layout.Includes = append(layout.Includes, filepath.Join("include", entry.Name()))
			}
		}
	}

	externalDir := filepath.Join(root, "external")
	extEntries, err := os.ReadDir(externalDir)
	if err == nil {
		for _, entry := range extEntries {
			if entry.IsDir() && !isSymlink(filepath.Join(externalDir, entry.Name())) {
				layout.External = append(layout.External, filepath.Join("external", entry.Name()))
			}
		}
	}

	return layout, nil
}

func isSymlink(path string) bool {
	fi, err := os.Lstat(path)
	if err != nil {
		return false
	}
	return fi.Mode()&os.ModeSymlink != 0
}
