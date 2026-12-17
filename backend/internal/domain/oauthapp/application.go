package oauthapp

import (
	"context"
	"errors"
	"time"
)

type Settings struct {
	Name        string   `json:"name"`
	Description string   `json:"description"`
	Redirect    string   `json:"redirect_uri"`
	Scope       string   `json:"scope"`
	Members     []string `json:"members"`
	Roles       []string `json:"roles"`
}
type Application struct {
	Settings
	ID         string `json:"client_id"`
	Revision   int64  `json:"revision"`
	Enabled    bool   `json:"enabled"`
	Managed    bool   `json:"system,omitempty"`
	Tenant     string `json:"-"`
	Digest     string `json:"-"`
	Permission string `json:"-"`
}
type Event struct {
	Client string    `json:"client_id"`
	Actor  string    `json:"actor"`
	Action string    `json:"action"`
	At     time.Time `json:"at"`
}

var ErrConflict = errors.New("application revision conflict")

type Registry interface {
	Find(context.Context, string) (Application, bool, error)
	List(context.Context, string) ([]Application, error)
	Change(context.Context, Application, string, string) error
	Events(context.Context, string, string) ([]Event, error)
	Decide(context.Context, string, Event, string, string, []byte) (bool, error)
}
