# Contributing to Rivets

First off, thank you for considering contributing to Rivets! We welcome help from everyone, regardless of experience level.

## Getting Started

1.  **Fork the repository** on GitHub.
2.  **Clone your fork** locally:
    ```bash
    git clone https://github.com/YOUR_USERNAME/rivets.git
    cd rivets
    ```
3.  **Create a branch** for your feature or bug fix:
    ```bash
    git checkout -b feature/amazing-feature
    ```

## Development Workflow

Rivets is written in Go (1.23+).

1.  **Read the Docs:** Check `docs/specs/` to understand the architecture.
2.  **Run Tests:**
    ```bash
    go test ./...
    ```
3.  **Build:**
    ```bash
    go build -o riv ./cmd/riv
    ```

## Code Style

*   We follow standard Go idioms.
*   Run `go fmt ./...` before committing.
*   Check `GEMINI.md` for specific project conventions (like error handling).

## Submitting a Pull Request

1.  Push your branch to GitHub.
2.  Open a Pull Request against the `main` branch.
3.  Describe your changes clearly.
4.  Link to any relevant issues.

## Code of Conduct

Please be respectful and kind. We are a community focused on learning. Harassment of any kind will not be tolerated.
