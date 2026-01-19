package main

import (
	"os"
	"path/filepath"
	"testing"
)

func TestInitCommand(t *testing.T) {
	// Setup temporary directory for tests
	tmpDir := t.TempDir()
	originalWd, _ := os.Getwd()
	if err := os.Chdir(tmpDir); err != nil {
		t.Fatal(err)
	}
	defer os.Chdir(originalWd)

	t.Run("ValidProject", func(t *testing.T) {
		projectName := "valid-project"
		
		// Reset/Set flags
		flagNoGit = true
		flagStd = "c++20"

		// Execute logic directly
		if err := runInit(initCmd, []string{projectName}); err != nil {
			t.Fatalf("Expected no error, got %v", err)
		}

		// Verify directory structure
		expectedFiles := []string{
			"riv.toml",
			"src/main.cpp",
			"lib/sample/include/sample/sample.h",
			"lib/sample/src/sample.cpp",
			"include/utils/utils.h",
			".gitignore",
		}

		for _, f := range expectedFiles {
			path := filepath.Join(projectName, f)
			if _, err := os.Stat(path); os.IsNotExist(err) {
				t.Errorf("Expected file %s to exist", path)
			}
		}
	})

	t.Run("InvalidName", func(t *testing.T) {
		projectName := "invalid name!"
		
		if err := runInit(initCmd, []string{projectName}); err == nil {
			t.Error("Expected error for invalid name, got nil")
		}
	})

	t.Run("ExistingDirectory", func(t *testing.T) {
		projectName := "existing-dir"
		if err := os.Mkdir(projectName, 0755); err != nil {
			t.Fatal(err)
		}

		if err := runInit(initCmd, []string{projectName}); err == nil {
			t.Error("Expected error for existing directory, got nil")
		}
	})
}