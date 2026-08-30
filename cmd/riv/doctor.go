package main

import (
	"encoding/json"
	"fmt"
	"io/ioutil"
	"os"
	"os/exec"
	"runtime"

	"github.com/rivets-cli/rivets/internal/toolchain"
	"github.com/spf13/cobra"
)

var flagDoctorJSON bool

func init() {
	doctorCmd.Flags().BoolVar(&flagDoctorJSON, "json", false, "Output results as JSON")
	rootCmd.AddCommand(doctorCmd)
}

var doctorCmd = &cobra.Command{
	Use:   "doctor",
	Short: "Check for required dependencies and configuration",
	RunE:  runDoctor,
}

type doctorResult struct {
	OS       string  `json:"os"`
	Arch     string  `json:"arch"`
	Compiler *string `json:"compiler"`
	CMake    *string `json:"cmake"`
	BuildOK  bool    `json:"build_ok"`
	Ready    bool    `json:"ready"`
	Hints    []string `json:"hints,omitempty"`
}

func runDoctor(cmd *cobra.Command, args []string) error {
	tc := toolchain.Detect()
	var hints []string

	sysReady := true
	compilerStr := ""
	if tc.Compiler != nil {
		compilerStr = tc.Compiler.String()
		if !tc.Compiler.MeetsMinimum() {
			hints = append(hints, fmt.Sprintf("Compiler %s is below minimum (clang>=10, gcc>=9). Please upgrade.", compilerStr))
			sysReady = false
		}
		if !verifyCompiler(tc.Compiler) {
			hints = append(hints, "Compiler verification build failed — check that build-essential / Xcode CLT is installed.")
			sysReady = false
		}
	} else {
		hints = append(hints, "No C++ compiler found. Install: sudo apt install build-essential  |  brew install llvm  |  Visual Studio Build Tools")
		sysReady = false
	}

	cmakeStr := ""
	if tc.CMake != nil {
		cmakeStr = tc.CMake.String()
		if !tc.CMake.IsAtLeast(3, 16) {
			hints = append(hints, fmt.Sprintf("CMake %s is below minimum 3.16. Upgrade: sudo apt install cmake / brew install cmake", cmakeStr))
			sysReady = false
		} else if !tc.CMake.IsAtLeast(3, 22) {
			hints = append(hints, "CMake 3.22+ recommended for best experience")
		}
	} else {
		hints = append(hints, "CMake not found. Install: sudo apt install cmake  |  brew install cmake  |  https://cmake.org/download/")
		sysReady = false
	}

	buildOK := tc.Compiler != nil && verifyCompiler(tc.Compiler) && tc.CMake != nil

	if flagDoctorJSON {
		var cPtr, mPtr *string
		if tc.Compiler != nil {
			s := tc.Compiler.String()
			cPtr = &s
		}
		if tc.CMake != nil {
			s := tc.CMake.String()
			mPtr = &s
		}
		res := doctorResult{
			OS:       runtime.GOOS,
			Arch:     runtime.GOARCH,
			Compiler: cPtr,
			CMake:    mPtr,
			BuildOK:  buildOK,
			Ready:    sysReady && buildOK,
			Hints:    hints,
		}
		enc := json.NewEncoder(os.Stdout)
		enc.SetIndent("", "  ")
		return enc.Encode(res)
	}

	fmt.Println("Rivet Doctor 🩺")
	fmt.Println("Checking your system for potential problems...")
	fmt.Printf("OS: %s/%s ", runtime.GOOS, runtime.GOARCH)
	if runtime.GOOS == "linux" {
		fmt.Println("✅")
	} else if runtime.GOOS == "darwin" {
		fmt.Println("⚠️  macOS — experimental, but should work")
	} else if runtime.GOOS == "windows" {
		fmt.Println("⚠️  Windows native — use WSL for best experience")
	} else {
		fmt.Println("⚠️  Unknown — may work")
	}

	if tc.Compiler != nil {
		status := "✅"
		if !tc.Compiler.MeetsMinimum() {
			status = "⚠️  version low"
		}
		fmt.Printf("C++ Compiler: %s %s\n", tc.Compiler, status)
		if verifyCompiler(tc.Compiler) {
			fmt.Println("Compiler verification: Build successful ✅")
		} else {
			fmt.Println("Compiler verification: Build failed ❌")
		}
	} else {
		fmt.Println("C++ Compiler: Not found ❌")
	}

	if tc.CMake != nil {
		status := "✅"
		if !tc.CMake.IsAtLeast(3, 22) {
			status = "⚠️  3.22+ recommended"
		}
		if !tc.CMake.IsAtLeast(3, 16) {
			status = "❌ below 3.16"
		}
		fmt.Printf("CMake: %s %s\n", tc.CMake, status)
	} else {
		fmt.Println("CMake: Not found ❌")
	}

	if len(hints) > 0 {
		fmt.Println("\nHints:")
		for _, h := range hints {
			fmt.Printf("  • %s\n", h)
		}
	}

	if sysReady && buildOK {
		fmt.Println("\n✅ Your system is ready for C++ development with riv!")
	} else {
		fmt.Println("\n❌ Some checks failed — see hints above, then rerun: riv doctor")
	}
	return nil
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
	if _, err := os.Stat(outputFile); err != nil {
		return false
	}
	return true
}
