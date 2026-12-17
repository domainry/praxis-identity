package composition

import (
	"context"
	"errors"
	"net/http"
	"slices"

	sdk "github.com/domainry/domainry-identity-sdk"
	"github.com/domainry/praxis-identity/internal/httpapi/oauth"
)

func mountOAuth(root *http.ServeMux, config Config, binding sdk.Binding, store oauth.GrantStore) error {
	if config.OAuthOrigin == "" && config.OAuthClientsFile == "" {
		return nil
	}
	if !slices.Contains(config.ManagementOrigins, config.OAuthOrigin) {
		return errors.New("OAuth requires a trusted Console origin")
	}
	routes, err := oauth.New(config.OAuthOrigin, config.OAuthClientsFile, store, func(ctx context.Context, token string) (sdk.SessionView, error) {
		// The application-scoped binding verifies the Identity audience and the live session.
		return binding.Authentication().CurrentSession(ctx, sdk.CurrentSessionRequest{AccessToken: token})
	})
	if err != nil {
		return err
	}
	root.Handle("/oauth2/", routes)
	root.Handle(oauth.ManagementPath, routes)
	return nil
}
