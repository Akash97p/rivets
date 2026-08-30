package registry

import (
	"crypto/sha256"
	"fmt"
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"strings"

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
	Checksum string `toml:"checksum"`
}

func LoadRegistry(path string) (*Registry, error) {
	var reg Registry
	if _, err := toml.DecodeFile(path, &reg); err != nil {
		return nil, fmt.Errorf("failed to decode registry file: %w", err)
	}
	return &reg, nil
}

func FindRegistry(startDir string) (string, *Registry, error) {
	candidates := []string{
		filepath.Join(startDir, "registry.toml"),
		filepath.Join(filepath.Dir(startDir), "registry.toml"),
		"registry.toml",
		"../registry.toml",
	}
	for _, p := range candidates {
		if _, err := os.Stat(p); err == nil {
			r, err := LoadRegistry(p)
			if err == nil {
				return p, r, nil
			}
		}
	}
	return "", nil, fmt.Errorf("registry.toml not found (checked %s)", strings.Join(candidates, ", "))
}

func Search(reg *Registry, query string) []Package {
	if query == "" {
		return reg.Packages
	}
	q := strings.ToLower(query)
	var out []Package
	for _, p := range reg.Packages {
		if strings.Contains(strings.ToLower(p.Name), q) || strings.Contains(strings.ToLower(p.Type), q) {
			out = append(out, p)
		}
	}
	return out
}

func Install(pkgName string, projectRoot string, reg *Registry) (*Package, error) {
	var targetPkg *Package
	for _, p := range reg.Packages {
		if p.Name == pkgName {
			targetPkg = &p
			break
		}
	}
	if targetPkg == nil {
		return nil, fmt.Errorf("package '%s' not found in registry\nHint: run 'riv search' to list available packages", pkgName)
	}
	homeDir, err := os.UserHomeDir()
	if err != nil {
		return nil, fmt.Errorf("failed to get user home dir: %w", err)
	}
	cacheDir := filepath.Join(homeDir, ".cache", "riv", "repos", targetPkg.Name)
	if err := os.MkdirAll(cacheDir, 0755); err != nil {
		return nil, fmt.Errorf("failed to create cache dir: %w", err)
	}
	fmt.Printf("Fetching %s from %s...\n", targetPkg.Name, targetPkg.Source.Git)
	gitDir := filepath.Join(cacheDir, ".git")
	if _, err := os.Stat(gitDir); os.IsNotExist(err) {
		cmd := exec.Command("git", "clone", targetPkg.Source.Git, ".")
		cmd.Dir = cacheDir
		if out, err := cmd.CombinedOutput(); err != nil {
			return nil, fmt.Errorf("git clone failed: %s\n%w", string(out), err)
		}
	} else {
		cmd := exec.Command("git", "fetch")
		cmd.Dir = cacheDir
		if out, err := cmd.CombinedOutput(); err != nil {
			return nil, fmt.Errorf("git fetch failed: %s\n%w", string(out), err)
		}
	}
	cmd := exec.Command("git", "checkout", targetPkg.Source.Commit)
	cmd.Dir = cacheDir
	if out, err := cmd.CombinedOutput(); err != nil {
		return nil, fmt.Errorf("git checkout failed: %s\n%w", string(out), err)
	}
	destDir := filepath.Join(projectRoot, "external", targetPkg.Name)
	if err := os.MkdirAll(destDir, 0755); err != nil {
		return nil, fmt.Errorf("failed to create destination dir: %w", err)
	}
	var lockFiles []LockFileEntry
	for _, file := range targetPkg.Include {
		srcPath := filepath.Join(cacheDir, file)
		dstPath := filepath.Join(destDir, file)
		if err := os.MkdirAll(filepath.Dir(dstPath), 0755); err != nil {
			return nil, fmt.Errorf("failed to create parent dir for file: %w", err)
		}
		if err := copyFile(srcPath, dstPath); err != nil {
			return nil, fmt.Errorf("failed to copy file %s: %w", file, err)
		}
		sum, _ := fileSHA256(dstPath)
		lockFiles = append(lockFiles, LockFileEntry{Path: file, Checksum: sum})
	}
	lockPath := filepath.Join(projectRoot, "riv.lock")
	var lockFile LockFile
	if _, err := os.Stat(lockPath); err == nil {
		if _, err := toml.DecodeFile(lockPath, &lockFile); err != nil {
			return nil, fmt.Errorf("failed to parse existing riv.lock: %w", err)
		}
	}
	newDeps := []LockDependency{}
	for _, d := range lockFile.Dependencies {
		if d.Name != targetPkg.Name {
			newDeps = append(newDeps, d)
		}
	}
	newDeps = append(newDeps, LockDependency{
		Name: targetPkg.Name, Version: targetPkg.Version,
		Source: targetPkg.Source.Git, Commit: targetPkg.Source.Commit, Files: lockFiles,
	})
	lockFile.Dependencies = newDeps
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

func Remove(pkgName string, projectRoot string) error {
	depDir := filepath.Join(projectRoot, "external", pkgName)
	if _, err := os.Stat(depDir); os.IsNotExist(err) {
		return fmt.Errorf("package '%s' not installed (no external/%s)", pkgName, pkgName)
	}
	if err := os.RemoveAll(depDir); err != nil {
		return fmt.Errorf("failed to remove %s: %w", depDir, err)
	}
	lockPath := filepath.Join(projectRoot, "riv.lock")
	if _, err := os.Stat(lockPath); err == nil {
		var lf LockFile
		if _, err := toml.DecodeFile(lockPath, &lf); err == nil {
			newDeps := []LockDependency{}
			for _, d := range lf.Dependencies {
				if d.Name != pkgName {
					newDeps = append(newDeps, d)
				}
			}
			lf.Dependencies = newDeps
			f, err := os.Create(lockPath)
			if err == nil {
				defer f.Close()
				_ = toml.NewEncoder(f).Encode(lf)
			}
		}
	}
	return nil
}

func fileSHA256(path string) (string, error) {
	f, err := os.Open(path)
	if err != nil {
		return "", err
	}
	defer f.Close()
	h := sha256.New()
	if _, err := io.Copy(h, f); err != nil {
		return "", err
	}
	return fmt.Sprintf("sha256:%x", h.Sum(nil)), nil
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
	_, err = io.Copy(destFile, sourceFile)
	return err
}
