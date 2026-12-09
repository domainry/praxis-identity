package main

import (
	"context"
	"fmt"
	"os"
	"os/signal"
	"syscall"

	"github.com/domainry/praxis-identity/internal/composition"
)

func main() {
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	config, err := composition.ConfigFromEnvironment()
	if err == nil {
		err = composition.Run(ctx, config)
	}
	if err != nil {
		_, _ = fmt.Fprintln(os.Stderr, "praxis-identity failed:", err)
		os.Exit(1)
	}
}
