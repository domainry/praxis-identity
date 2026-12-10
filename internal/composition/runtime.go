package composition

import (
	"context"
	"errors"
	"fmt"
	"net"
	"net/http"
	"net/url"
	"os"
	"strings"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	identitybrowser "github.com/domainry/domainry-identity-sdk/browsergateway"
	identityhttpmiddleware "github.com/domainry/domainry-identity-sdk/httpmiddleware"
	"github.com/domainry/praxis-identity/internal/composition/databasehost"
	browseridentity "github.com/domainry/praxis-identity/internal/httpapi/browseridentity"
	frontendhttp "github.com/domainry/praxis-identity/internal/httpapi/frontendmodule"
	identityhttp "github.com/domainry/praxis-identity/internal/httpapi/identitymodule"
	runtimehttp "github.com/domainry/praxis-identity/internal/httpapi/runtimeidentity"
	servicehttp "github.com/domainry/praxis-identity/internal/httpapi/serviceidentity"
	runtimebindings "github.com/domainry/praxis-identity/internal/runtimebindings/runtimeidentity"
	servicebindings "github.com/domainry/praxis-identity/internal/runtimebindings/serviceidentity"
)

const identityApplicationKey = identitysdk.ApplicationKey("praxis-identity")

type Config struct {
	Address                       string
	Environment                   string
	Database                      databasehost.Config
	IdentityTenant                identitysdk.TenantID
	InitialTenant                 InitialTenantConfig
	SigningKeyFile                string
	PreviousRuntimePublicKeyFiles []string
	RuntimeIssuer                 string
	RuntimeTokenTTL               time.Duration
	RuntimePublicOrigin           string
	RuntimeDevelopmentHTTPHost    string
	RuntimeAudienceTokenTTL       time.Duration
	ServiceTokenTTL               time.Duration
	ServiceWorkloadsFile          string
	ManagementOrigins             []string
}

func ConfigFromEnvironment() (Config, error) {
	host := environment("HTTP_BIND_HOST", "127.0.0.1")
	port := environment("PORT", "8081")
	applicationEnvironment := strings.ToLower(environment("APP_ENV", environment("GO_ENV", environment("NODE_ENV", "development"))))
	tokenTTL, err := time.ParseDuration(environment("PRAXIS_RUNTIME_TOKEN_TTL", "15m"))
	if err != nil || tokenTTL <= 0 || tokenTTL > time.Hour {
		return Config{}, errors.New("PRAXIS_RUNTIME_TOKEN_TTL must be between zero and one hour")
	}
	audienceTokenTTL, err := time.ParseDuration(environment("PRAXIS_RUNTIME_AUDIENCE_TOKEN_TTL", "15m"))
	if err != nil || audienceTokenTTL <= 0 || audienceTokenTTL > tokenTTL {
		return Config{}, errors.New("PRAXIS_RUNTIME_AUDIENCE_TOKEN_TTL must not exceed the Runtime token TTL")
	}
	serviceTokenTTL, err := time.ParseDuration(environment("PRAXIS_SERVICE_TOKEN_TTL", "5m"))
	if err != nil || serviceTokenTTL <= 0 || serviceTokenTTL > 5*time.Minute {
		return Config{}, errors.New("PRAXIS_SERVICE_TOKEN_TTL must be between zero and five minutes")
	}
	issuer := strings.TrimRight(strings.TrimSpace(os.Getenv("PRAXIS_IDENTITY_RUNTIME_ISSUER")), "/")
	parsedIssuer, err := url.Parse(issuer)
	if err != nil || parsedIssuer.Host == "" || parsedIssuer.User != nil || parsedIssuer.RawQuery != "" || parsedIssuer.Fragment != "" ||
		(parsedIssuer.Scheme != "https" && !(parsedIssuer.Scheme == "http" && localHost(parsedIssuer.Hostname()))) {
		return Config{}, errors.New("PRAXIS_IDENTITY_RUNTIME_ISSUER must be an HTTPS issuer or local HTTP issuer")
	}
	runtimePublicOrigin := strings.TrimRight(strings.TrimSpace(environment("PRAXIS_IDENTITY_RUNTIME_PUBLIC_ORIGIN", parsedIssuer.Scheme+"://"+parsedIssuer.Host)), "/")
	parsedPublicOrigin, err := url.Parse(runtimePublicOrigin)
	developmentHTTPHost := strings.ToLower(strings.TrimSuffix(strings.TrimSpace(os.Getenv("PRAXIS_IDENTITY_RUNTIME_DEVELOPMENT_PUBLIC_HOST")), "."))
	development := applicationEnvironment != "prod" && applicationEnvironment != "production"
	if err != nil || parsedPublicOrigin.Host == "" || parsedPublicOrigin.User != nil || parsedPublicOrigin.Path != "" || parsedPublicOrigin.RawPath != "" ||
		parsedPublicOrigin.RawQuery != "" || parsedPublicOrigin.Fragment != "" ||
		(parsedPublicOrigin.Scheme != "https" && !(development && parsedPublicOrigin.Scheme == "http" &&
			(localHost(parsedPublicOrigin.Hostname()) || strings.EqualFold(parsedPublicOrigin.Hostname(), developmentHTTPHost)))) {
		return Config{}, errors.New("PRAXIS_IDENTITY_RUNTIME_PUBLIC_ORIGIN must be HTTPS or an explicit development HTTP origin")
	}
	managementOrigins := []string{parsedIssuer.Scheme + "://" + parsedIssuer.Host}
	managementOrigins = append(managementOrigins, commaSeparatedValues(os.Getenv("PRAXIS_IDENTITY_MANAGEMENT_ORIGINS"))...)
	database, err := databasehost.ConfigFromEnvironment()
	if err != nil {
		return Config{}, err
	}
	if (applicationEnvironment == "prod" || applicationEnvironment == "production") &&
		(strings.TrimSpace(os.Getenv("IDENTITY_GLOBAL_BROWSER_APPLICATIONS")) == "" || !environmentValueOrFileConfigured("IDENTITY_GLOBAL_BROWSER_CREDENTIALS") || strings.TrimSpace(os.Getenv("IDENTITY_GLOBAL_CATALOG_SOURCE_OWNERS")) == "") {
		return Config{}, errors.New("production Identity browser applications and credentials are required")
	}
	identityTenant := identitysdk.TenantID(environment("PRAXIS_IDENTITY_TENANT_ID", "tenant-default"))
	initialTenant, err := initialTenantConfigFromEnvironment(identityTenant, applicationEnvironment)
	if err != nil {
		return Config{}, err
	}
	config := Config{
		Address: net.JoinHostPort(host, port), Environment: applicationEnvironment, Database: database,
		IdentityTenant: identityTenant, InitialTenant: initialTenant,
		SigningKeyFile:                strings.TrimSpace(os.Getenv("PRAXIS_RUNTIME_SIGNING_KEY_FILE")),
		PreviousRuntimePublicKeyFiles: commaSeparatedPaths(os.Getenv("PRAXIS_RUNTIME_PREVIOUS_PUBLIC_KEY_FILES")), RuntimeIssuer: issuer,
		RuntimeTokenTTL: tokenTTL, RuntimePublicOrigin: runtimePublicOrigin, RuntimeDevelopmentHTTPHost: developmentHTTPHost,
		RuntimeAudienceTokenTTL: audienceTokenTTL,
		ServiceTokenTTL:         serviceTokenTTL, ServiceWorkloadsFile: strings.TrimSpace(os.Getenv("PRAXIS_SERVICE_WORKLOADS_FILE")),
		ManagementOrigins: managementOrigins,
	}
	if !config.IdentityTenant.Valid() {
		return Config{}, errors.New("PRAXIS_IDENTITY_TENANT_ID is invalid")
	}
	if config.SigningKeyFile == "" {
		return Config{}, errors.New("PRAXIS_RUNTIME_SIGNING_KEY_FILE is required")
	}
	return config, nil
}

func commaSeparatedPaths(value string) []string {
	return commaSeparatedValues(value)
}

func commaSeparatedValues(value string) []string {
	if strings.TrimSpace(value) == "" {
		return nil
	}
	parts := strings.Split(value, ",")
	paths := make([]string, 0, len(parts))
	for _, part := range parts {
		path := strings.TrimSpace(part)
		if path != "" {
			paths = append(paths, path)
		}
	}
	return paths
}

func Run(ctx context.Context, config Config) error {
	if ctx == nil {
		return errors.New("runtime context is required")
	}
	database, err := databasehost.Open(ctx, config.Database)
	if err != nil {
		return fmt.Errorf("open Praxis Identity database: %w", err)
	}
	defer database.Close()
	migrations, err := databasehost.NewMigrationCoordinator(database)
	if err != nil {
		return err
	}
	tenants, err := databasehost.NewTenantCatalog(database)
	if err != nil {
		return err
	}
	if err := tenants.Prepare(ctx, migrations); err != nil {
		return fmt.Errorf("prepare Praxis Identity tenant catalog: %w", err)
	}
	restoreIdentityEnvironment, err := configureIdentityModuleEnvironment(config.InitialTenant, config.Environment)
	if err != nil {
		return err
	}
	defer restoreIdentityEnvironment()
	factory := newIdentityFactory()
	if err := ensureInitialTenant(ctx, factory, database, migrations, tenants, config.InitialTenant); err != nil {
		return fmt.Errorf("bootstrap initial Praxis Identity tenant: %w", err)
	}
	binding, err := factory.OpenWithDatabase(ctx, identitysdk.ApplicationRef{
		TenantID: config.IdentityTenant, ApplicationKey: identityApplicationKey,
	}, identityDatabaseHandle(database, migrations, tenants))
	if err != nil {
		return fmt.Errorf("open embedded Identity module: %w", err)
	}
	defer binding.Close(context.WithoutCancel(ctx))
	restoreIdentityEnvironment()
	if binding.Descriptor().Mode != identitysdk.DeploymentModeModule {
		return fmt.Errorf("embedded Identity returned deployment mode %q", binding.Descriptor().Mode)
	}
	if operations, ok := binding.(interface{ BindOperationsPersistence() error }); ok {
		if err := operations.BindOperationsPersistence(); err != nil {
			return fmt.Errorf("bind Identity operations persistence: %w", err)
		}
	}
	managementActions, err := servicehttp.ManagementActions()
	if err != nil {
		return fmt.Errorf("build Praxis Identity management Action registry: %w", err)
	}
	managementPermissions, err := servicehttp.ManagementPermissionDefinitions(managementActions)
	if err != nil {
		return err
	}
	if err := publishPraxisIdentityPermissions(ctx, binding, servicehttp.ManagementPermissionSourceOwner(), managementPermissions); err != nil {
		return fmt.Errorf("publish Praxis Identity management Permissions: %w", err)
	}
	if err := publishIdentityAdministratorRole(ctx, binding, servicehttp.ManagementPermissionKeys(managementActions)); err != nil {
		return fmt.Errorf("publish Praxis Identity administrator role: %w", err)
	}
	store, err := runtimebindings.NewSQLStore(database.Database(), database.Profile(), database.Renderer())
	if err != nil {
		return err
	}
	if err := store.Prepare(ctx, migrations); err != nil {
		return fmt.Errorf("prepare Runtime Identity persistence: %w", err)
	}
	authorization, err := runtimebindings.NewPrincipalAuthorizationResolver(binding.Principals())
	if err != nil {
		return fmt.Errorf("open Runtime Identity authorization resolver: %w", err)
	}
	signer, err := runtimebindings.LoadEd25519Signer(config.SigningKeyFile, config.PreviousRuntimePublicKeyFiles...)
	if err != nil {
		return fmt.Errorf("open Runtime Identity signer: %w", err)
	}
	serviceStore, err := servicebindings.NewSQLStore(database.Database(), database.Profile(), database.Renderer())
	if err != nil {
		return err
	}
	if err := serviceStore.Prepare(ctx, migrations); err != nil {
		return fmt.Errorf("prepare Service Identity persistence: %w", err)
	}
	if err := registerServiceWorkloads(ctx, config.ServiceWorkloadsFile, tenants, serviceStore, time.Now().UTC()); err != nil {
		return fmt.Errorf("register Service Identity workloads: %w", err)
	}
	serviceSigner, err := servicebindings.LoadEd25519Signer(config.SigningKeyFile, config.PreviousRuntimePublicKeyFiles...)
	if err != nil {
		return fmt.Errorf("open Service Identity signer: %w", err)
	}
	development := config.Environment != "prod" && config.Environment != "production"
	runtimeRoutes, err := runtimehttp.NewRoutes(store, authorization, signer, serviceSigner, config.RuntimeIssuer, config.RuntimeTokenTTL, runtimehttp.AudienceExchangeConfig{
		PublicOrigin: config.RuntimePublicOrigin, Development: development,
		DevelopmentHTTPHosts: commaSeparatedValues(config.RuntimeDevelopmentHTTPHost), TokenTTL: config.RuntimeAudienceTokenTTL,
	})
	if err != nil {
		return err
	}
	serviceRoutes, err := servicehttp.NewRoutes(serviceStore, serviceSigner, config.RuntimeIssuer, config.ServiceTokenTTL)
	if err != nil {
		return err
	}
	permissionCatalogRoutes, err := servicehttp.NewPermissionCatalogRoutes(
		binding.Permissions(), serviceSigner, config.RuntimeIssuer, string(config.IdentityTenant),
	)
	if err != nil {
		return err
	}
	identityMiddleware, err := identityhttp.NewMiddleware(
		binding,
		identityhttpmiddleware.WithErrorWriter(servicehttp.ManagementIdentityErrorWriter(serviceStore, func() time.Time { return time.Now().UTC() })),
	)
	if err != nil {
		return err
	}
	managementRoutes, err := servicehttp.NewManagementRoutes(serviceStore, identityMiddleware, config.ManagementOrigins)
	if err != nil {
		return err
	}
	frontendRoutes, err := frontendhttp.NewRoutes()
	if err != nil {
		return fmt.Errorf("open Praxis Identity frontend module: %w", err)
	}
	browserGateway, err := identitybrowser.New(binding, identitybrowser.Config{
		AllowGlobalApplication: true,
		ApplicationKey:         identityApplicationKey,
		Cookie: identitybrowser.CookieConfig{
			Name: "praxis_identity_refresh", Path: browseridentity.BasePath, Secure: config.Environment == "prod" || config.Environment == "production", SameSite: http.SameSiteLaxMode,
		},
	})
	if err != nil {
		return fmt.Errorf("open Praxis Identity browser session: %w", err)
	}
	browserRoutes, err := browseridentity.NewRoutes(browserGateway)
	if err != nil {
		return err
	}
	praxisRoutes := http.NewServeMux()
	praxisRoutes.Handle(frontendhttp.ModuleBasePath+"/", frontendRoutes)
	praxisRoutes.Handle(browseridentity.BasePath+"/", browserRoutes)
	praxisRoutes.Handle("/praxis/public/service-principals/exchange", serviceRoutes)
	praxisRoutes.Handle("/praxis/service/permission-catalog/v1/", permissionCatalogRoutes)
	praxisRoutes.Handle("/praxis/management/service-workload-keys", managementRoutes)
	praxisRoutes.Handle("/praxis/management/service-workload-keys/", managementRoutes)
	praxisRoutes.Handle("/", runtimeRoutes)
	handler, err := identityhttp.Mount(binding, praxisRoutes)
	if err != nil {
		return fmt.Errorf("mount embedded Identity routes: %w", err)
	}
	root := http.NewServeMux()
	root.Handle("GET /live", healthHandler(nil))
	root.Handle("GET /ready", healthHandler(database.Database().PingContext))
	memberManagementRoutes := identityhttp.MemberManagementAlias(handler)
	root.Handle(identityhttp.MemberManagementBasePath, memberManagementRoutes)
	root.Handle(identityhttp.MemberManagementBasePath+"/", memberManagementRoutes)
	serviceAccountManagementRoutes := identityhttp.ServiceAccountManagementAlias(handler)
	root.Handle(identityhttp.ServiceAccountManagementBasePath, serviceAccountManagementRoutes)
	root.Handle(identityhttp.ServiceAccountManagementBasePath+"/", serviceAccountManagementRoutes)
	roleManagementRoutes := identityhttp.RoleManagementAlias(handler)
	root.Handle(identityhttp.RoleManagementBasePath, roleManagementRoutes)
	root.Handle(identityhttp.RoleManagementBasePath+"/", roleManagementRoutes)
	ssoManagementRoutes := identityhttp.SSOManagementAlias(handler, config.ManagementOrigins)
	root.Handle(identityhttp.SSOManagementBasePath, ssoManagementRoutes)
	root.Handle(identityhttp.SSOManagementBasePath+"/", ssoManagementRoutes)
	accessPolicyManagementRoutes := identityhttp.AccessPolicyManagementAlias(handler)
	root.Handle(identityhttp.AccessPolicyManagementBasePath, accessPolicyManagementRoutes)
	root.Handle(identityhttp.AccessPolicyManagementBasePath+"/", accessPolicyManagementRoutes)
	root.Handle(identityhttp.OrganizationUnitManagementBasePath, identityhttp.OrganizationUnitManagementAlias(handler))
	root.Handle("/", handler)
	server := &http.Server{
		Addr: config.Address, Handler: securityHeaders(root), ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout: 15 * time.Second, WriteTimeout: 30 * time.Second, IdleTimeout: 60 * time.Second,
		MaxHeaderBytes: 32 << 10,
	}
	listener, err := net.Listen("tcp", config.Address)
	if err != nil {
		return err
	}
	serveError := make(chan error, 1)
	go func() { serveError <- server.Serve(listener) }()
	select {
	case err := <-serveError:
		if errors.Is(err, http.ErrServerClosed) {
			return nil
		}
		return err
	case <-ctx.Done():
		shutdownContext, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		return server.Shutdown(shutdownContext)
	}
}

func healthHandler(check func(context.Context) error) http.Handler {
	return http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		response.Header().Set("Cache-Control", "no-store")
		response.Header().Set("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'")
		if check != nil {
			ctx, cancel := context.WithTimeout(request.Context(), time.Second)
			defer cancel()
			if err := check(ctx); err != nil {
				http.Error(response, "unavailable", http.StatusServiceUnavailable)
				return
			}
		}
		response.WriteHeader(http.StatusNoContent)
	})
}

func securityHeaders(next http.Handler) http.Handler {
	return http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		response.Header().Set("X-Content-Type-Options", "nosniff")
		response.Header().Set("Referrer-Policy", "no-referrer")
		response.Header().Set("X-Frame-Options", "DENY")
		next.ServeHTTP(response, request)
	})
}

func environment(key, fallback string) string {
	if value := strings.TrimSpace(os.Getenv(key)); value != "" {
		return value
	}
	return fallback
}

func localHost(host string) bool {
	host = strings.ToLower(strings.TrimSpace(host))
	return host == "localhost" || host == "127.0.0.1" || host == "::1"
}
