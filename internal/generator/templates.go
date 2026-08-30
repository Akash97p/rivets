package generator

import (
	"fmt"
	"os"
	"path/filepath"
	"text/template"
)

type ProjectConfig struct {
	Name     string
	Standard string
}

type Options struct {
	Minimal bool
}

var rivTomlTemplate = `name = "{{.Name}}"
version = "0.1.0"
standard = "{{.Standard}}"

[build]
warnings = "all"
`

var mainCppTemplateFull = `#include <iostream>
#include "sample/sample.h"
#include "utils/utils.h"

int main() {
    std::cout << "Hello from riv!\n";
    std::cout << "2 + 3 = " << add(2, 3) << "\n";
    print_utils_message();
    return 0;
}
`

var mainCppTemplateMinimal = `#include <iostream>

int main() {
    std::cout << "Hello from riv!\n";
    return 0;
}
`

var sampleHeaderTemplate = `#pragma once

int add(int a, int b);
`

var sampleCppTemplate = `#include "sample/sample.h"

int add(int a, int b) {
    return a + b;
}
`

var utilsHeaderTemplate = `#pragma once
#include <iostream>

inline void print_utils_message() {
    std::cout << "Utils library loaded!\n";
}
`

var gitignoreTemplate = `.riv/
compile_commands.json
*.o
*.a
.vscode/
.idea/
`

var clangFormatTemplate = `BasedOnStyle: Google
IndentWidth: 4
ColumnLimit: 100
`

type FileEntry struct {
	Path     string
	Template string
}

func GenerateProject(config ProjectConfig, rootPath string) error {
	return GenerateProjectWithOptions(config, rootPath, Options{Minimal: false})
}

func GenerateProjectWithOptions(config ProjectConfig, rootPath string, opts Options) error {
	projectRoot := filepath.Join(rootPath, config.Name)
	dirs := []string{
		filepath.Join(projectRoot, "src"),
	}
	if !opts.Minimal {
		dirs = append(dirs,
			filepath.Join(projectRoot, "lib", "sample", "include", "sample"),
			filepath.Join(projectRoot, "lib", "sample", "src"),
			filepath.Join(projectRoot, "include", "utils"),
		)
	} else {
		dirs = append(dirs, filepath.Join(projectRoot, "include"))
	}
	for _, dir := range dirs {
		if err := os.MkdirAll(dir, 0755); err != nil {
			return fmt.Errorf("failed to create directory %s: %w", dir, err)
		}
	}
	mainTpl := mainCppTemplateFull
	if opts.Minimal {
		mainTpl = mainCppTemplateMinimal
	}
	files := []FileEntry{
		{Path: filepath.Join(projectRoot, "riv.toml"), Template: rivTomlTemplate},
		{Path: filepath.Join(projectRoot, "src", "main.cpp"), Template: mainTpl},
		{Path: filepath.Join(projectRoot, ".gitignore"), Template: gitignoreTemplate},
		{Path: filepath.Join(projectRoot, ".clang-format"), Template: clangFormatTemplate},
	}
	if !opts.Minimal {
		files = append(files,
			FileEntry{Path: filepath.Join(projectRoot, "lib", "sample", "include", "sample", "sample.h"), Template: sampleHeaderTemplate},
			FileEntry{Path: filepath.Join(projectRoot, "lib", "sample", "src", "sample.cpp"), Template: sampleCppTemplate},
			FileEntry{Path: filepath.Join(projectRoot, "include", "utils", "utils.h"), Template: utilsHeaderTemplate},
		)
	}
	for _, file := range files {
		if err := writeTemplate(file.Path, file.Template, config); err != nil {
			return fmt.Errorf("failed to write file %s: %w", file.Path, err)
		}
	}
	return nil
}

func writeTemplate(path string, tmplContent string, data interface{}) error {
	t, err := template.New(filepath.Base(path)).Parse(tmplContent)
	if err != nil {
		return fmt.Errorf("failed to parse template: %w", err)
	}
	f, err := os.Create(path)
	if err != nil {
		return fmt.Errorf("failed to create file: %w", err)
	}
	defer f.Close()
	if err := t.Execute(f, data); err != nil {
		return fmt.Errorf("failed to execute template: %w", err)
	}
	return nil
}
