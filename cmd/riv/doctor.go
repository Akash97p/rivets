package main

import (
	"fmt"
	"io/ioutil"
	"os"
	"os/exec"
	"runtime"

	"github.com/rivets-cli/rivets/internal/toolchain"
	"github.com/spf13/cobra"
)

func init() {
	rootCmd.AddCommand(doctorCmd)
}

var doctorCmd = &cobra.Command{
	Use:   "doctor",
	Short: "Check for required dependencies and configuration",
	Run:   runDoctor,
}

func runDoctor(cmd *cobra.Command, args []string) {
	fmt.Println("Rivet Doctor 🩺")
	fmt.Println("Checking your system for potential problems...")

	tc := toolchain.Detect()

	// Check OS
	fmt.Printf("OS: %s/%s... ✅\n", runtime.GOOS, runtime.GOARCH)

	// Check Compiler
	if tc.Compiler != nil {
		fmt.Printf("C++ Compiler: %s... ✅\n", tc.Compiler)
		if verifyCompiler(tc.Compiler) {
			fmt.Println("Compiler verification: Build successful... ✅")
		} else {
			fmt.Println("Compiler verification: Build failed... ❌")
		}
	} else {
		fmt.Println("C++ Compiler: Not found... ❌")
	}

	// Check CMake
	if tc.CMake != nil {
		fmt.Printf("CMake: %s... ✅\n", tc.CMake)
	} else {
		fmt.Println("CMake: Not found... ❌")
	}
}

func verifyCompiler(compiler *toolchain.Compiler) bool {
	tempDir, err := ioutil.TempDir("", "riv-doctor-")
	if err != nil {
		return false
	}
	defer os.RemoveAll(tempDir)

	cppSource := "\n#include <iostream>\nint main() {\n    std::cout << \"hello\" << std::endl;\n    return 0;\n}\n"
	sourceFile := tempDir + "/main.cpp"
	outputFile := tempDir + "/a.out"
	if err := ioutil.WriteFile(sourceFile, []byte(cppSource), 0644); err != nil {
		return false
	}

	cmd := exec.Command(compiler.Path, sourceFile, "-o", outputFile)
	if err := cmd.Run(); err != nil {
		return false
	}

	// Check if the output file exists and is executable
	if _, err := os.Stat(outputFile); err != nil {
		return false
	}

	return true
}
