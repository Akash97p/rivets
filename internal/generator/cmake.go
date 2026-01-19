package generator

import (
	"bytes"
	_ "embed"
	"fmt"
	"path/filepath"
	"strings"
	"text/template"

	"github.com/rivets-cli/rivets/internal/validator"
)

//go:embed templates/CMakeLists.txt.tmpl
var cmakeTemplate string

type CMakeProject struct {
	Name             string
	Standard         string
	Executable       ExecutableTarget
	Libraries        []LibraryTarget
	ExternalIncludes []string
}

type ExecutableTarget struct {
	Name    string
	Sources []string
}

type LibraryTarget struct {
	Name     string
	Sources  []string
	Includes []string
}

// Generate creates CMakeLists.txt content from project layout
func Generate(layout *validator.ProjectLayout) (string, error) {
	// Clean standard (e.g. "c++20" -> "20")
	std := strings.TrimPrefix(strings.ToLower(layout.Config.Standard), "c++")

	// 1. Convert ProjectLayout to CMakeProject
	// All paths must be relative to .riv/ directory, so we prepend ../
	
	mainSrc := filepath.Join("..", layout.MainSource)
	// normalize separators to forward slash for CMake
	mainSrc = filepath.ToSlash(mainSrc)

	// Build external includes list
	var extIncludes []string
	extIncludes = append(extIncludes, "../include")   // Default local include
	extIncludes = append(extIncludes, "../external")  // Default external root
	
	for _, ext := range layout.External {
		path := filepath.Join("..", ext)
		extIncludes = append(extIncludes, filepath.ToSlash(path))
	}

	cmakeProj := CMakeProject{
		Name:     layout.Config.Name,
		Standard: std,
		Executable: ExecutableTarget{
			Name:    layout.Config.Name,
			Sources: []string{mainSrc},
		},
		ExternalIncludes: extIncludes,
	}

	for _, lib := range layout.Libraries {
		var sources []string
		for _, src := range lib.SourceFiles {
			path := filepath.Join("..", src)
			sources = append(sources, filepath.ToSlash(path))
		}
		
		var includes []string
		path := filepath.Join("..", lib.IncludePath)
		includes = append(includes, filepath.ToSlash(path))

		libTarget := LibraryTarget{
			Name:     lib.Name,
			Sources:  sources,
			Includes: includes,
		}
		cmakeProj.Libraries = append(cmakeProj.Libraries, libTarget)
	}

	// 2. Execute CMakeLists.txt template
	funcMap := template.FuncMap{
		"join": strings.Join,
	}

	tmpl, err := template.New("CMakeLists.txt").Funcs(funcMap).Parse(cmakeTemplate)
	if err != nil {
		return "", fmt.Errorf("failed to parse cmake template: %w", err)
	}

	var buf bytes.Buffer
	if err := tmpl.Execute(&buf, cmakeProj); err != nil {
		return "", fmt.Errorf("failed to execute cmake template: %w", err)
	}

	// 3. Return generated CMake string
	return buf.String(), nil
}