package registry

import (
	"fmt"
	"io"
	"os"
	"os/exec"
	"path/filepath"

	"github.com/BurntSushi/toml"
)

type Registry struct {
	Packages []Package `toml:"package"`
}

type Package struct {
	Name    string   `toml:"name"`
	Version string   `toml:"version"`
	Type    string   `toml:"type"`
	Source  Source   `toml:"source"`
	Include []string `toml:"include"`
}

type Source struct {
	Git    string `toml:"git"`
	Commit string `toml:"commit"`
}

// LockFile represents riv.lock
type LockFile struct {
	Dependencies []LockDependency `toml:"dependency"`
}

type LockDependency struct {
	Name    string          `toml:"name"`
	Version string          `toml:"version"`
	Source  string          `toml:"source"`
	Commit  string          `toml:"commit"`
	Files   []LockFileEntry `toml:"files"`
}

type LockFileEntry struct {
	Path     string `toml:"path"`
	Checksum string `toml:"checksum"` // Placeholder for now
}

// LoadRegistry parses the registry TOML file
func LoadRegistry(path string) (*Registry, error) {
	var reg Registry
	if _, err := toml.DecodeFile(path, &reg); err != nil {
		return nil, fmt.Errorf("failed to decode registry file: %w", err)
	}
	return &reg, nil
}

// Install finds a package and installs it into projectRoot
func Install(pkgName string, projectRoot string, reg *Registry) (*Package, error) {
	// 1. Find package
	var targetPkg *Package
	for i := range reg.Packages {
		if reg.Packages[i].Name == pkgName {
			targetPkg = &reg.Packages[i]
			break
		}
	}
	if targetPkg == nil {
		return nil, fmt.Errorf("package '%s' not found in registry", pkgName)
	}

	// 2. Setup Cache (~/.cache/riv/repos/<name>)
	homeDir, err := os.UserHomeDir()
	if err != nil {
		return nil, fmt.Errorf("failed to get user home dir: %w", err)
	}
	cacheDir := filepath.Join(homeDir, ".cache", "riv", "repos", targetPkg.Name)
	if err := os.MkdirAll(cacheDir, 0755); err != nil {
		return nil, fmt.Errorf("failed to create cache dir: %w", err)
	}

	// 3. Git Clone/Checkout
	// For MVP: Check if .git exists. If not, clone. If yes, fetch. Then checkout commit.
	fmt.Printf("Fetching %s from %s...\n", targetPkg.Name, targetPkg.Source.Git)

	gitDir := filepath.Join(cacheDir, ".git")
	if _, err := os.Stat(gitDir); os.IsNotExist(err) {
		// Clone
		cmd := exec.Command("git", "clone", targetPkg.Source.Git, ".")
		cmd.Dir = cacheDir
		if out, err := cmd.CombinedOutput(); err != nil {
			return nil, fmt.Errorf("git clone failed: %s\n%w", string(out), err)
		}
	} else {
		// Fetch (to ensure we have the commit)
		cmd := exec.Command("git", "fetch")
		cmd.Dir = cacheDir
		if out, err := cmd.CombinedOutput(); err != nil {
			return nil, fmt.Errorf("git fetch failed: %s\n%w", string(out), err)
		}
	}

	// Checkout specific commit
	cmd := exec.Command("git", "checkout", targetPkg.Source.Commit)
	cmd.Dir = cacheDir
	if out, err := cmd.CombinedOutput(); err != nil {
		return nil, fmt.Errorf("git checkout failed: %s\n%w", string(out), err)
	}

	// 4. Copy files to external/<name>/
	destDir := filepath.Join(projectRoot, "external", targetPkg.Name)
	if err := os.MkdirAll(destDir, 0755); err != nil {
		return nil, fmt.Errorf("failed to create destination dir: %w", err)
	}

	var lockFiles []LockFileEntry

	for _, file := range targetPkg.Include {
		srcPath := filepath.Join(cacheDir, file)
		dstPath := filepath.Join(destDir, file)

		// Create parent dir if needed (handling includes with subdirs)
		if err := os.MkdirAll(filepath.Dir(dstPath), 0755); err != nil {
			return nil, fmt.Errorf("failed to create parent dir for file: %w", err)
		}

		if err := copyFile(srcPath, dstPath); err != nil {
			return nil, fmt.Errorf("failed to copy file %s: %w", file, err)
		}
		
		lockFiles = append(lockFiles, LockFileEntry{
			Path: file,
			Checksum: "sha256:TODO", // skipping implementation for MVP
		})
	}

	// 5. Update riv.lock
	lockPath := filepath.Join(projectRoot, "riv.lock")
	var lockFile LockFile
	
	// Read existing if exists
	if _, err := os.Stat(lockPath); err == nil {
		if _, err := toml.DecodeFile(lockPath, &lockFile); err != nil {
			return nil, fmt.Errorf("failed to parse existing riv.lock: %w", err)
		}
	}

	// Remove existing entry for this package if present
	newDeps := []LockDependency{}
	for _, d := range lockFile.Dependencies {
		if d.Name != targetPkg.Name {
			newDeps = append(newDeps, d)
		}
	}

	// Add new entry
	newDeps = append(newDeps, LockDependency{
		Name:    targetPkg.Name,
		Version: targetPkg.Version,
		Source:  targetPkg.Source.Git,
		Commit:  targetPkg.Source.Commit,
		Files:   lockFiles,
	})
	lockFile.Dependencies = newDeps

	// Write lockfile
	f, err := os.Create(lockPath)
	if err != nil {
		return nil, fmt.Errorf("failed to create riv.lock: %w", err)
	}
	defer f.Close()
	
	encoder := toml.NewEncoder(f)
	if err := encoder.Encode(lockFile); err != nil {
		return nil, fmt.Errorf("failed to write riv.lock: %w", err)
	}

	return targetPkg, nil
}

func copyFile(src, dst string) error {
	sourceFile, err := os.Open(src)
	if err != nil {
		return err
	}
	defer sourceFile.Close()

	destFile, err := os.Create(dst)
	if err != nil {
		return err
	}
	defer destFile.Close()

	if _, err = io.Copy(destFile, sourceFile); err != nil {
		return err
	}
	return destFile.Sync()
}