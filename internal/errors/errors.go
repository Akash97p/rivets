package errors

import (
	"fmt"
)

type ErrType int

const (
	ErrToolchain ErrType = iota
	ErrLayout
	ErrConfig
	ErrBuild
	ErrDependency
)

type RivError struct {
	Type    ErrType
	Message string
	Hint    string
	Err     error
}

func (e *RivError) Error() string {
	if e.Hint != "" {
		return fmt.Sprintf("%s\n\nHint: %s", e.Message, e.Hint)
	}
	if e.Err != nil {
		return fmt.Sprintf("%s: %v", e.Message, e.Err)
	}
	return e.Message
}

func (e *RivError) Unwrap() error { return e.Err }

func New(t ErrType, msg, hint string) *RivError {
	return &RivError{Type: t, Message: msg, Hint: hint}
}

func Wrap(t ErrType, msg, hint string, err error) *RivError {
	return &RivError{Type: t, Message: msg, Hint: hint, Err: err}
}
