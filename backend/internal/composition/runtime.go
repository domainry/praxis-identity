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

	actioncontract "github.com/domainry/domainry-foundation/action"
	"github.com/domainry/domainry-foundation/httpresponse"
	identitysdk "github.com/domainry/domainry-identity-sdk"
	identitybrowser "github.com/domainry/domainry-identity-sdk/browsergateway"
	identityhttpmiddleware "github.com/domainry/domainry-identity-sdk/httpmiddleware"
	monitoringsdk "github.com/domainry/domainry-monitoring-sdk"
	"github.com/domainry/domainry-monitoring-sdk/modulehost"
	praxisserviceidentity "github.com/domainry/praxis-identity-sdk/serviceidentity"
	accountsecuritycomposition "github.com/domainry/praxis-identity/internal/composition/accountsecurity"
	"github.com/domainry/praxis-identity/internal/composition/databasehost"
	trustedcomposition "github.com/domainry/praxis-identity/internal/composition/trusteddevice"
	breakglassdomain "github.com/domainry/praxis-identity/internal/domain/breakglass"
	monitoringdomain "github.com/domainry/praxis-identity/internal/domain/identitymonitoring"
	webauthndomain "github.com/domainry/praxis-identity/internal/domain/webauthn"
	accountsecurityhttp "github.com/domainry/praxis-identity/internal/httpapi/accountsecurity"
	breakglasshttp "github.com/domainry/praxis-identity/internal/httpapi/breakglass"
	browseridentity "github.com/domainry/praxis-identity/internal/httpapi/browseridentity"
	frontendhttp "github.com/domainry/praxis-identity/internal/httpapi/frontendmodule"
	identityhttp "github.com/domainry/praxis-identity/internal/httpapi/identitymodule"
	"github.com/domainry/praxis-identity/internal/observability"
	monitoringhttp "github.com/domainry/praxis-identity/internal/httpapi/identitymonitoring"
	delegationhttp "github.com/domainry/praxis-identity/internal/httpapi/resourcedelegation"
	runtimehttp "github.com/domainry/praxis-identity/internal/httpapi/runtimeidentity"
	servicehttp "github.com/domainry/praxis-identity/internal/httpapi/serviceidentity"
	trustedhttp "github.com/domainry/praxis-identity/internal/httpapi/trusteddevice"
	webauthnhttp "github.com/domainry/praxis-identity/internal/httpapi/webauthn"
	accesspolicybindings "github.com/domainry/praxis-identity/internal/runtimebindings/accesspolicy"
	accountsecuritybindings "github.com/domainry/praxis-identity/internal/runtimebindings/accountsecurity"
	breakglassbindings "github.com/domainry/praxis-identity/internal/runtimebindings/breakglass"
	monitoringbindings "github.com/domainry/praxis-identity/internal/runtimebindings/identitymonitoring"
	oauthbindings "github.com/domainry/praxis-identity/internal/runtimebindings/oauth"
	delegationbindings "github.com/domainry/praxis-identity/internal/runtimebindings/resourcedelegation"
	rolebindings "github.com/domainry/praxis-identity/internal/runtimebindings/rolegovernance"
	runtimebindings "github.com/domainry/praxis-identity/internal/runtimebindings/runtimeidentity"
	keymaterial "github.com/domainry/praxis-identity/internal/runtimebindings/runtimeidentity/keymaterial"
	servicebindings "github.com/domainry/praxis-identity/internal/runtimebindings/serviceidentity"
	trustedbindings "github.com/domainry/praxis-identity/internal/runtimebindings/trusteddevice"
	webauthnbindings "github.com/domainry/praxis-identity/internal/runtimebindings/webauthn"
)

const identityApplicationKey = identitysdk.ApplicationKey("praxis-identity")

type Config struct {
	OAuthOrigin                   string
	OAuthClientsFile              string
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
	DelegatedAccessTokenTTL       time.Duration
	ServiceWorkloadsFile          string
	MonitoringServiceEndpoint     string
	MonitoringDevelopmentHTTPHost string
	MonitoringCAFile              string
	SecretServiceEndpoint         string
	SecretDevelopmentHTTPHost     string
	SecretCAFile                  string
	UsageServiceEndpoint          string
	UsageDevelopmentHTTPHost      string
	UsageCAFile                   string
	GatewayServiceEndpoint        string
	GatewayDevelopmentHTTPHost    string
	GatewayCAFile                 string
	GuardServiceEndpoint          string
	GuardDevelopmentHTTPHost      string
	GuardCAFile                   string
	ControlServiceEndpoint        string
	ControlCAFile                 string
	ControlDevelopmentHTTPHost    string
	ControlWorkloadKeyID          string
	ControlWorkloadPrivateKeyFile string
	ManagementOrigins             []string
	WebAuthnRPID                  string
	WebAuthnRPName                string
	WebAuthnAllowedOrigins        []string
	BreakGlassSessionTTL          time.Duration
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
	delegatedAccessTokenTTL, err := time.ParseDuration(environment("PRAXIS_DELEGATED_ACCESS_TOKEN_TTL", "60s"))
	if err != nil || delegatedAccessTokenTTL <= 0 || delegatedAccessTokenTTL > 90*time.Second {
		return Config{}, errors.New("PRAXIS_DELEGATED_ACCESS_TOKEN_TTL must be between zero and 90 seconds")
	}
	breakGlassSessionTTL, err := time.ParseDuration(environment("PRAXIS_BREAK_GLASS_SESSION_TTL", "10m"))
	if err != nil || breakGlassSessionTTL <= 0 || breakGlassSessionTTL > breakglassdomain.MaxSessionTTL {
		return Config{}, errors.New("PRAXIS_BREAK_GLASS_SESSION_TTL must be between zero and 15 minutes")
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
	controlServiceEndpoint := strings.TrimRight(strings.TrimSpace(os.Getenv("PRAXIS_CONTROL_SERVICE_ENDPOINT")), "/")
	if controlServiceEndpoint == "" && development {
		controlServiceEndpoint = "http://127.0.0.1:31900"
	}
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
	monitoringServiceEndpoint := strings.TrimSpace(os.Getenv("PRAXIS_IDENTITY_MONITORING_SERVICE_ENDPOINT"))
	if monitoringServiceEndpoint == "" && development {
		monitoringServiceEndpoint = "http://127.0.0.1:31951"
	}
	secretServiceEndpoint := strings.TrimSpace(os.Getenv("PRAXIS_IDENTITY_SECRET_SERVICE_ENDPOINT"))
	if secretServiceEndpoint == "" && development {
		secretServiceEndpoint = "http://127.0.0.1:31942"
	}
	usageServiceEndpoint := strings.TrimSpace(os.Getenv("PRAXIS_IDENTITY_USAGE_SERVICE_ENDPOINT"))
	if usageServiceEndpoint == "" && development {
		usageServiceEndpoint = "http://127.0.0.1:31941"
	}
	gatewayServiceEndpoint := strings.TrimSpace(os.Getenv("PRAXIS_IDENTITY_GATEWAY_SERVICE_ENDPOINT"))
	if gatewayServiceEndpoint == "" && development {
		gatewayServiceEndpoint = "http://127.0.0.1:31940"
	}
	guardServiceEndpoint := strings.TrimSpace(os.Getenv("PRAXIS_IDENTITY_GUARD_SERVICE_ENDPOINT"))
	if guardServiceEndpoint == "" && development {
		guardServiceEndpoint = "http://127.0.0.1:31930"
	}
	webAuthnRPID := environment("PRAXIS_WEBAUTHN_RP_ID", strings.ToLower(parsedPublicOrigin.Hostname()))
	config := Config{
		Address: net.JoinHostPort(host, port), Environment: applicationEnvironment, Database: database,
		IdentityTenant: identityTenant, InitialTenant: initialTenant,
		SigningKeyFile:                strings.TrimSpace(os.Getenv("PRAXIS_RUNTIME_SIGNING_KEY_FILE")),
		PreviousRuntimePublicKeyFiles: commaSeparatedPaths(os.Getenv("PRAXIS_RUNTIME_PREVIOUS_PUBLIC_KEY_FILES")), RuntimeIssuer: issuer,
		RuntimeTokenTTL: tokenTTL, RuntimePublicOrigin: runtimePublicOrigin, RuntimeDevelopmentHTTPHost: developmentHTTPHost,
		RuntimeAudienceTokenTTL: audienceTokenTTL,
		ServiceTokenTTL:         serviceTokenTTL, DelegatedAccessTokenTTL: delegatedAccessTokenTTL,
		ServiceWorkloadsFile:          strings.TrimSpace(os.Getenv("PRAXIS_SERVICE_WORKLOADS_FILE")),
		MonitoringServiceEndpoint:     monitoringServiceEndpoint,
		MonitoringDevelopmentHTTPHost: strings.TrimSpace(os.Getenv("PRAXIS_IDENTITY_MONITORING_DEVELOPMENT_HTTP_HOST")),
		MonitoringCAFile:              strings.TrimSpace(os.Getenv("PRAXIS_IDENTITY_MONITORING_CA_FILE")),
		SecretServiceEndpoint:         secretServiceEndpoint,
		SecretDevelopmentHTTPHost:     strings.TrimSpace(os.Getenv("PRAXIS_IDENTITY_SECRET_DEVELOPMENT_HTTP_HOST")),
		SecretCAFile:                  strings.TrimSpace(os.Getenv("PRAXIS_IDENTITY_SECRET_CA_FILE")),
		UsageServiceEndpoint:          usageServiceEndpoint,
		UsageDevelopmentHTTPHost:      strings.TrimSpace(os.Getenv("PRAXIS_IDENTITY_USAGE_DEVELOPMENT_HTTP_HOST")),
		UsageCAFile:                   strings.TrimSpace(os.Getenv("PRAXIS_IDENTITY_USAGE_CA_FILE")),
		GatewayServiceEndpoint:        gatewayServiceEndpoint,
		GatewayDevelopmentHTTPHost:    strings.TrimSpace(os.Getenv("PRAXIS_IDENTITY_GATEWAY_DEVELOPMENT_HTTP_HOST")),
		GatewayCAFile:                 strings.TrimSpace(os.Getenv("PRAXIS_IDENTITY_GATEWAY_CA_FILE")),
		GuardServiceEndpoint:          guardServiceEndpoint,
		GuardDevelopmentHTTPHost:      strings.TrimSpace(os.Getenv("PRAXIS_IDENTITY_GUARD_DEVELOPMENT_HTTP_HOST")),
		GuardCAFile:                   strings.TrimSpace(os.Getenv("PRAXIS_IDENTITY_GUARD_CA_FILE")),
		ControlServiceEndpoint:        controlServiceEndpoint,
		ControlCAFile:                 strings.TrimSpace(os.Getenv("PRAXIS_IDENTITY_CONTROL_CA_FILE")),
		ControlDevelopmentHTTPHost:    strings.ToLower(strings.TrimSuffix(strings.TrimSpace(os.Getenv("PRAXIS_CONTROL_DEVELOPMENT_HTTP_HOST")), ".")),
		ControlWorkloadKeyID:          strings.TrimSpace(os.Getenv("PRAXIS_IDENTITY_CONTROL_WORKLOAD_KEY_ID")),
		ControlWorkloadPrivateKeyFile: strings.TrimSpace(os.Getenv("PRAXIS_IDENTITY_CONTROL_WORKLOAD_PRIVATE_KEY_FILE")),
		ManagementOrigins:             managementOrigins,
		WebAuthnRPID:                  webAuthnRPID,
		WebAuthnRPName:                environment("PRAXIS_WEBAUTHN_RP_NAME", "Praxis Identity"),
		WebAuthnAllowedOrigins:        webAuthnAllowedOrigins(os.Getenv("PRAXIS_WEBAUTHN_ALLOWED_ORIGINS"), webAuthnRPID, runtimePublicOrigin, managementOrigins),
		BreakGlassSessionTTL:          breakGlassSessionTTL,
		OAuthOrigin:                   strings.TrimSpace(os.Getenv("PRAXIS_IDENTITY_OAUTH_ORIGIN")),
		OAuthClientsFile:              strings.TrimSpace(os.Getenv("PRAXIS_IDENTITY_OAUTH_CLIENTS_FILE")),
	}
	if !config.IdentityTenant.Valid() {
		return Config{}, errors.New("PRAXIS_IDENTITY_TENANT_ID is invalid")
	}
	if config.SigningKeyFile == "" {
		return Config{}, errors.New("PRAXIS_RUNTIME_SIGNING_KEY_FILE is required")
	}
	if config.ControlServiceEndpoint == "" || config.ControlWorkloadKeyID == "" || config.ControlWorkloadPrivateKeyFile == "" {
		return Config{}, errors.New("Praxis Control endpoint and Identity Control Workload Key are required")
	}
	rpCfg := webauthndomain.RelyingPartyConfig{
		RPID:           config.WebAuthnRPID,
		RPName:         config.WebAuthnRPName,
		AllowedOrigins: config.WebAuthnAllowedOrigins,
		ChallengeTTL:   webauthndomain.DefaultChallengeTTL,
		Production:     !development,
	}
	if err := rpCfg.Validate(); err != nil {
		return Config{}, fmt.Errorf("WebAuthn Relying Party configuration is invalid: %w", err)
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
	if err := validateProductionStartupConfig(config); err != nil {
		return err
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
	sourceMonitoringProvider, err := sourceOwnedMonitoringProvider(binding)
	if err != nil {
		return err
	}
	monitoringRecorder := monitoringdomain.NewRecorder()
	serviceManagementActions, err := servicehttp.ManagementActions()
	if err != nil {
		return fmt.Errorf("build Praxis Identity management Action registry: %w", err)
	}
	trustedManagementActions, err := trustedhttp.ManagementActions()
	if err != nil {
		return fmt.Errorf("build Praxis Trusted Device management Action registry: %w", err)
	}
	delegationManagementActions, err := delegationhttp.ManagementActions()
	if err != nil {
		return fmt.Errorf("build Praxis Resource Delegation management Action registry: %w", err)
	}
	serviceManagementPermissions, err := servicehttp.ManagementPermissionDefinitions(serviceManagementActions)
	if err != nil {
		return err
	}
	trustedManagementPermissions, err := trustedhttp.ManagementPermissionDefinitions(trustedManagementActions)
	if err != nil {
		return err
	}
	delegationManagementPermissions, err := delegationhttp.ManagementPermissionDefinitions(delegationManagementActions)
	if err != nil {
		return err
	}
	if servicehttp.ManagementPermissionSourceOwner() != trustedhttp.ManagementPermissionSourceOwner() ||
		servicehttp.ManagementPermissionSourceOwner() != delegationhttp.ManagementPermissionSourceOwner() {
		return errors.New("Praxis Identity management Permission Source Owner is inconsistent")
	}
	managementActions := append(serviceManagementActions, trustedManagementActions...)
	managementActions = append(managementActions, delegationManagementActions...)
	development := config.Environment != "prod" && config.Environment != "production"
	usageTokenEndpoint := config.RuntimePublicOrigin
	if development {
		if parsedIssuer, parseErr := url.Parse(config.RuntimeIssuer); parseErr == nil && parsedIssuer.Host != "" && localHost(parsedIssuer.Hostname()) {
			usageTokenEndpoint = parsedIssuer.Scheme + "://" + parsedIssuer.Host
		}
	}
	usageTokens, err := praxisserviceidentity.NewClient(praxisserviceidentity.ClientConfig{
		Endpoint: usageTokenEndpoint, ApplicationKey: string(identityApplicationKey),
		KeyID: config.ControlWorkloadKeyID, PrivateKeyFile: config.ControlWorkloadPrivateKeyFile,
		Development: development, DevelopmentHost: config.RuntimeDevelopmentHTTPHost,
	})
	if err != nil {
		return fmt.Errorf("open Praxis Identity workload client: %w", err)
	}
	usageSources := make(map[string]actioncontract.PermissionUsageProvider, 6)
	for _, source := range []praxisserviceidentity.PermissionUsageClientConfig{
		{Endpoint: config.ControlServiceEndpoint, Audience: "praxis-control", CAFile: config.ControlCAFile, DevelopmentHost: config.ControlDevelopmentHTTPHost},
		{Endpoint: config.MonitoringServiceEndpoint, Audience: "praxis-monitoring", CAFile: config.MonitoringCAFile, DevelopmentHost: config.MonitoringDevelopmentHTTPHost},
		{Endpoint: config.SecretServiceEndpoint, Audience: "praxis-secret", CAFile: config.SecretCAFile, DevelopmentHost: config.SecretDevelopmentHTTPHost},
		{Endpoint: config.UsageServiceEndpoint, Audience: "praxis-llm-usage", CAFile: config.UsageCAFile, DevelopmentHost: config.UsageDevelopmentHTTPHost},
		{Endpoint: config.GatewayServiceEndpoint, Audience: "praxis-llm-gateway", CAFile: config.GatewayCAFile, DevelopmentHost: config.GatewayDevelopmentHTTPHost},
		{Endpoint: config.GuardServiceEndpoint, Audience: "praxis-llm-guard", CAFile: config.GuardCAFile, DevelopmentHost: config.GuardDevelopmentHTTPHost},
	} {
		if source.Endpoint == "" {
			continue
		}
		source.CatalogTenant = string(config.IdentityTenant)
		source.Development = development
		client, err := praxisserviceidentity.NewPermissionUsageClient(source, usageTokens)
		if err != nil {
			return fmt.Errorf("open permission usage client for %s: %w", source.Audience, err)
		}
		usageSources["service:"+source.Audience] = client
	}
	if err := bindManagementPermissionUsages(binding, managementActions, usageSources); err != nil {
		return fmt.Errorf("bind Praxis Identity management Permission usages: %w", err)
	}
	managementPermissions := append(serviceManagementPermissions, trustedManagementPermissions...)
	managementPermissions = append(managementPermissions, delegationManagementPermissions...)
	if err := publishPraxisIdentityPermissions(ctx, binding, servicehttp.ManagementPermissionSourceOwner(), managementPermissions); err != nil {
		return fmt.Errorf("publish Praxis Identity management Permissions: %w", err)
	}
	managementPermissionKeys := append(
		servicehttp.ManagementPermissionKeys(serviceManagementActions),
		trustedhttp.ManagementPermissionKeys(trustedManagementActions)...,
	)
	managementPermissionKeys = append(managementPermissionKeys, delegationhttp.ManagementPermissionKeys(delegationManagementActions)...)
	if config.Environment == "development" {
		managementPermissionKeys = append(managementPermissionKeys, "monitoring.expert_link.read", "monitoring.maintenance.manage")
	}
	if err := publishIdentityAdministratorRole(ctx, binding, managementPermissionKeys); err != nil {
		return fmt.Errorf("publish Praxis Identity administrator role: %w", err)
	}
	store, err := runtimebindings.NewSQLStore(database.Database(), database.Profile(), database.Renderer())
	if err != nil {
		return err
	}
	if err := store.Prepare(ctx, migrations); err != nil {
		return fmt.Errorf("prepare Runtime Identity persistence: %w", err)
	}
	authorization, err := runtimebindings.NewPrincipalAuthorizationResolver(binding.Principals(), identityApplicationKey)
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
	delegationStore, err := delegationbindings.NewSQLStore(database.Database(), database.Profile(), database.Renderer())
	if err != nil {
		return err
	}
	if err := delegationStore.Prepare(ctx, migrations); err != nil {
		return fmt.Errorf("prepare Resource Delegation persistence: %w", err)
	}
	trustedStore, err := trustedbindings.NewSQLStore(database.Database(), database.Profile(), database.Renderer())
	if err != nil {
		return err
	}
	if err := trustedStore.Prepare(ctx, migrations); err != nil {
		return fmt.Errorf("prepare Trusted Device persistence: %w", err)
	}
	accountSecurityStore, err := accountsecuritybindings.NewSQLStore(database.Database(), database.Profile(), database.Renderer())
	if err != nil {
		return err
	}
	if err := accountSecurityStore.Prepare(ctx, migrations); err != nil {
		return fmt.Errorf("prepare Account Security persistence: %w", err)
	}
	assuranceBinding, ok := binding.(identitysdk.ActionAssuranceBinding)
	if !ok {
		return errors.New("embedded Identity does not expose Action Assurance")
	}
	trustedAssurance, err := trustedcomposition.NewActionAssuranceAdapter(assuranceBinding)
	if err != nil {
		return err
	}
	accountSecurityAssurance, err := accountsecuritycomposition.NewActionAssuranceAdapter(assuranceBinding, binding.Projection(), identityApplicationKey)
	if err != nil {
		return err
	}
	accessPolicyChallenges := accesspolicybindings.NewChallengeStore(database.Database(), database.Profile(), database.Renderer())
	if err := accessPolicyChallenges.Prepare(ctx, migrations); err != nil {
		return fmt.Errorf("prepare Access Policy assurance: %w", err)
	}
	accessPolicyAssurance, err := accesspolicybindings.NewDecisionAssurance(accessPolicyChallenges, assuranceBinding, binding.Projection())
	if err != nil {
		return err
	}
	if err := registerServiceWorkloads(ctx, config.ServiceWorkloadsFile, tenants, serviceStore, time.Now().UTC()); err != nil {
		return fmt.Errorf("register Service Identity workloads: %w", err)
	}
	serviceSigner, err := servicebindings.LoadEd25519Signer(config.SigningKeyFile, config.PreviousRuntimePublicKeyFiles...)
	if err != nil {
		return fmt.Errorf("open Service Identity signer: %w", err)
	}
	monitoringProvider, err := monitoringbindings.NewProvider(
		databasehost.MonitoringSource{Provider: sourceMonitoringProvider, Host: database}, binding.Authentication(), config.IdentityTenant, monitoringRecorder,
		config.ServiceTokenTTL, 1+len(config.PreviousRuntimePublicKeyFiles),
	)
	if err != nil {
		return fmt.Errorf("open Praxis Identity monitoring provider: %w", err)
	}
	monitoringRoutes, err := monitoringhttp.NewRoutes(
		serviceSigner, config.RuntimeIssuer, string(config.IdentityTenant), monitoringProvider,
	)
	if err != nil {
		return fmt.Errorf("open Praxis Identity monitoring routes: %w", err)
	}
	controlTokens, err := delegationbindings.NewWorkloadTokenProvider(usageTokens)
	if err != nil {
		return err
	}
	workspaceOwnership, err := delegationbindings.NewWorkspaceOwnershipClient(
		config.ControlServiceEndpoint, development, config.ControlDevelopmentHTTPHost, config.ControlCAFile, controlTokens,
	)
	if err != nil {
		return fmt.Errorf("open Control Workspace ownership verifier: %w", err)
	}
	delegationDirectory, err := delegationbindings.NewIdentityDirectory(binding.Projection(), binding.Principals(), identityApplicationKey)
	if err != nil {
		return err
	}
	delegationAssurance, err := delegationbindings.NewActionAssurance(assuranceBinding, delegationStore, delegationDirectory)
	if err != nil {
		return err
	}
	delegationCreate, err := delegationbindings.NewCreateBindings(
		delegationDirectory, workspaceOwnership, delegationbindings.CryptographicIDGenerator{}, delegationStore,
	)
	if err != nil {
		return err
	}
	delegationAuthorize, err := delegationbindings.NewAuthorizeBindings(delegationDirectory, delegationStore)
	if err != nil {
		return err
	}
	delegationSigner, err := delegationbindings.LoadDelegatedAccessSigner(config.SigningKeyFile)
	if err != nil {
		return fmt.Errorf("open Resource Delegation signer: %w", err)
	}
	delegatedTokens, err := delegationSigner.ActiveVerifier(config.RuntimeIssuer, config.PreviousRuntimePublicKeyFiles...)
	if err != nil {
		return err
	}
	delegationIntrospection, err := delegationhttp.NewIntrospectionRoutes(config.RuntimeIssuer, serviceSigner, delegatedTokens, serviceStore, delegationIntrospectionValidatorAdapter{authorize: delegationAuthorize})
	if err != nil {
		return err
	}
	delegationExchangeRoutes, err := delegationhttp.NewExchangeRoutes(
		serviceSigner, serviceStore, delegationExchangeOperationsAdapter{caps: delegationExchangeCapsAdapter{
			AuthorizeBindings:     delegationAuthorize,
			DelegatedAccessSigner: delegationSigner,
		}},
		config.RuntimeIssuer, config.DelegatedAccessTokenTTL,
	)
	if err != nil {
		return err
	}
	runtimeRoutes, err := runtimehttp.NewRoutes(runtimeIdentityOperationsAdapter{caps: runtimeIdentityCapabilitiesAdapter{
		SQLStore: store, PrincipalAuthorizationResolver: authorization, Ed25519Signer: signer,
	}}, serviceSigner, config.RuntimeIssuer, config.RuntimeTokenTTL, runtimehttp.AudienceExchangeConfig{
		PublicOrigin: config.RuntimePublicOrigin, Development: development,
		DevelopmentHTTPHosts: commaSeparatedValues(config.RuntimeDevelopmentHTTPHost), TokenTTL: config.RuntimeAudienceTokenTTL,
	})
	if err != nil {
		return err
	}
	serviceRoutes, err := servicehttp.NewRoutes(serviceExchangeCapabilitiesAdapter{SQLStore: serviceStore, Ed25519Signer: serviceSigner}, config.RuntimeIssuer, config.ServiceTokenTTL)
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
	managementRoutes, err := servicehttp.NewManagementRoutes(serviceManagementOperationsAdapter{store: serviceStore}, identityMiddleware, config.ManagementOrigins)
	if err != nil {
		return err
	}
	trustedManagementRoutes, err := trustedhttp.NewManagementRoutes(
		trustedcomposition.OperationsAdapter{
			Store:       trustedStore,
			Assurance:   trustedAssurance,
			IDGenerator: trustedbindings.CryptographicIDGenerator{},
		},
		serviceStore, identityMiddleware, config.ManagementOrigins,
	)
	if err != nil {
		return err
	}
	delegationManagementRoutes, err := delegationhttp.NewManagementRoutes(
		delegationManagementOperationsAdapter{create: delegationCreate, store: delegationStore},
		delegationAssurance, serviceStore, identityMiddleware, config.ManagementOrigins,
	)
	if err != nil {
		return err
	}
	frontendRoutes, err := frontendhttp.NewRoutes()
	if err != nil {
		return fmt.Errorf("open Praxis Identity frontend module: %w", err)
	}
	browserGateway, err := identitybrowser.New(binding, identityBrowserGatewayConfig(config))
	if err != nil {
		return fmt.Errorf("open Praxis Identity browser session: %w", err)
	}
	browserRoutes, err := browseridentity.NewRoutes(browserGateway)
	if err != nil {
		return err
	}
	webAuthnStore, err := webauthnbindings.NewSQLStore(database.Database(), database.Profile(), database.Renderer())
	if err != nil {
		return err
	}
	if err := webAuthnStore.Prepare(ctx, migrations); err != nil {
		return fmt.Errorf("prepare WebAuthn persistence: %w", err)
	}
	webAuthnSigner, err := webauthnbindings.LoadEd25519SessionSigner(config.SigningKeyFile, config.PreviousRuntimePublicKeyFiles...)
	if err != nil {
		return fmt.Errorf("open WebAuthn session signer: %w", err)
	}
	breakGlassSigner, err := breakglassbindings.LoadEd25519SessionSigner(config.SigningKeyFile, config.PreviousRuntimePublicKeyFiles...)
	if err != nil {
		return fmt.Errorf("open Break-glass session signer: %w", err)
	}
	breakGlassStore, err := breakglassbindings.NewSQLStore(
		database.Database(), database.Profile(), database.Renderer(), webAuthnStore, breakGlassSigner, os.Stderr,
	)
	if err != nil {
		return err
	}
	if err := breakGlassStore.Prepare(ctx, migrations); err != nil {
		return fmt.Errorf("prepare Break-glass persistence: %w", err)
	}
	rpConfig := webauthndomain.RelyingPartyConfig{
		RPID:           config.WebAuthnRPID,
		RPName:         config.WebAuthnRPName,
		AllowedOrigins: config.WebAuthnAllowedOrigins,
		ChallengeTTL:   webauthndomain.DefaultChallengeTTL,
		Production:     !development,
	}
	if rpConfig.RPID == "" {
		if parsedOrigin, parseErr := url.Parse(config.RuntimePublicOrigin); parseErr == nil {
			rpConfig.RPID = strings.ToLower(parsedOrigin.Hostname())
		}
	}
	if len(rpConfig.AllowedOrigins) == 0 {
		rpConfig.AllowedOrigins = webAuthnAllowedOrigins("", rpConfig.RPID, config.RuntimePublicOrigin, config.ManagementOrigins)
	}
	webAuthnCaps := composedWebAuthnCapabilities{SQLStore: webAuthnStore, Ed25519SessionSigner: webAuthnSigner}
	webAuthnRoutesConfig := webauthnhttp.RoutesConfig{
		RP:         rpConfig,
		Issuer:     config.RuntimeIssuer,
		SessionTTL: config.RuntimeTokenTTL,
	}
	webAuthnOps := webAuthnOperationsAdapter{caps: webAuthnCaps}
	webAuthnAuthRoutes, err := webauthnhttp.NewAuthRoutes(webAuthnOps, webAuthnRoutesConfig)
	if err != nil {
		return fmt.Errorf("open WebAuthn auth routes: %w", err)
	}
	webAuthnManagementRoutes, err := webauthnhttp.NewManagementRoutes(webAuthnOps, identityMiddleware, webAuthnRoutesConfig)
	if err != nil {
		return fmt.Errorf("open WebAuthn management routes: %w", err)
	}
	breakGlassSessionTTL := config.BreakGlassSessionTTL
	if breakGlassSessionTTL == 0 {
		breakGlassSessionTTL = breakglassdomain.DefaultSessionTTL
	}
	breakGlassRoutesConfig := breakglasshttp.RoutesConfig{
		RP:         rpConfig,
		Issuer:     config.RuntimeIssuer,
		SessionTTL: breakGlassSessionTTL,
	}
	breakGlassOps := breakGlassOperationsAdapter{store: breakGlassStore}
	breakGlassWebAuthnOps := breakGlassWebAuthnRegistrationAdapter{store: webAuthnStore}
	breakGlassAuthRoutes, err := breakglasshttp.NewAuthRoutes(breakGlassOps, breakGlassRoutesConfig)
	if err != nil {
		return fmt.Errorf("open Break-glass auth routes: %w", err)
	}
	breakGlassManagementRoutes, err := breakglasshttp.NewManagementRoutes(
		breakGlassOps, breakGlassWebAuthnOps, identityMiddleware, breakGlassRoutesConfig,
	)
	if err != nil {
		return fmt.Errorf("open Break-glass management routes: %w", err)
	}
	protectedBrowserRoutes := breakglasshttp.RejectBreakGlassRefresh(browserRoutes, breakGlassOps, nil)
	praxisRoutes := http.NewServeMux()
	praxisRoutes.Handle(frontendhttp.ModuleBasePath+"/", frontendRoutes)
	praxisRoutes.Handle(webauthnhttp.AuthBasePath+"/", webAuthnAuthRoutes)
	praxisRoutes.Handle(webauthnhttp.ManagementBasePath+"/", webAuthnManagementRoutes)
	praxisRoutes.Handle(breakglasshttp.AuthBasePath+"/", breakGlassAuthRoutes)
	praxisRoutes.Handle(breakglasshttp.ManagementBasePath+"/", breakGlassManagementRoutes)
	praxisRoutes.Handle(browseridentity.BasePath+"/", protectedBrowserRoutes)
	praxisRoutes.Handle("/praxis/public/service-principals/exchange", serviceRoutes)
	praxisRoutes.Handle("/praxis/service/permission-catalog/v1/", permissionCatalogRoutes)
	praxisRoutes.Handle("/api/identity-management/v1/service-workload-keys", managementRoutes)
	praxisRoutes.Handle("/api/identity-management/v1/service-workload-keys/", managementRoutes)
	praxisRoutes.Handle(trustedhttp.ManagementBasePath, trustedManagementRoutes)
	praxisRoutes.Handle(trustedhttp.ManagementBasePath+"/", trustedManagementRoutes)
	praxisRoutes.Handle(delegationhttp.ManagementBasePath, delegationManagementRoutes)
	praxisRoutes.Handle(delegationhttp.ManagementBasePath+"/", delegationManagementRoutes)
	praxisRoutes.Handle(delegationhttp.ExchangePath, delegationExchangeRoutes)
	praxisRoutes.Handle(delegationhttp.IntrospectionPath, delegationIntrospection)
	praxisRoutes.Handle("/", runtimeRoutes)
	handler, err := identityhttp.Mount(binding, praxisRoutes)
	if err != nil {
		return fmt.Errorf("mount embedded Identity routes: %w", err)
	}
	directory := identityhttp.NewDirectory(handler, config.ManagementOrigins)
	handler = identityhttp.WorkloadIdentityOnly(handler)
	handler = breakglasshttp.RejectBreakGlassRefresh(handler, breakGlassOps, nil)
	accountSecurityOwner, err := accountsecuritybindings.NewEmbeddedOwner(handler)
	if err != nil {
		return err
	}
	accountSecurityManagementRoutes, err := accountsecurityhttp.NewManagementRoutes(
		accountsecuritycomposition.OperationsAdapter{
			Owner:          accountSecurityOwner,
			Assurance:      accountSecurityAssurance,
			ChallengeStore: accountSecurityStore,
		},
		serviceStore, identityMiddleware, config.ManagementOrigins,
	)
	if err != nil {
		return err
	}
	root := http.NewServeMux()
	root.Handle("/internal/workflow/v1", workflowDirectory(binding.Projection(), os.Getenv("PRAXIS_WORKFLOW_DIRECTORY_KEY")))
	oauthStore := oauthbindings.New(database.Database())
	if err := mountOAuth(root, config, binding, oauthStore); err != nil {
		return fmt.Errorf("mount OAuth routes: %w", err)
	}
	if config.OAuthOrigin != "" {
		if err := oauthStore.Prepare(ctx, migrations); err != nil {
			return fmt.Errorf("prepare OAuth grants: %w", err)
		}
		cleanupContext, stopCleanup := context.WithCancel(ctx)
		defer stopCleanup()
		go oauthStore.Cleanup(cleanupContext)
	}
	root.Handle("GET /live", healthHandler(nil))
	root.Handle("GET /ready", healthHandler(database.Database().PingContext))
	root.Handle(monitoringhttp.MetricsPath, monitoringRoutes)
	root.Handle(monitoringsdk.InternalDescriptorPath, monitoringRoutes)
	root.Handle(monitoringsdk.InternalSnapshotPath, monitoringRoutes)
	serviceAccountManagementRoutes := identityhttp.ServiceAccountManagementAlias(handler)
	root.Handle(identityhttp.ServiceAccountManagementBasePath, serviceAccountManagementRoutes)
	root.Handle(identityhttp.ServiceAccountManagementBasePath+"/", serviceAccountManagementRoutes)
	requireManagementSession := func(next http.Handler) http.Handler {
		return identityMiddleware.Authenticate(identityMiddleware.RequirePasswordChanged(next))
	}
	rolePreviewKey, err := keymaterial.Read(config.SigningKeyFile, keymaterial.Policy{Label: "role preview signing key", Maximum: 512, Private: true})
	if err != nil {
		return err
	}
	rolePreviewProofs, err := rolebindings.NewPreviewProofs(rolePreviewKey)
	clear(rolePreviewKey)
	if err != nil {
		return err
	}
	roleHumanActors, err := rolebindings.NewHumanActors(binding.Projection(), identityApplicationKey)
	if err != nil {
		return err
	}
	root.Handle(delegationhttp.ProjectMemberPath, delegationhttp.ProjectMember(config.RuntimeIssuer, serviceSigner, serviceStore, roleHumanActors.Department))
	memberAlias := identityhttp.MemberManagementAlias(handler, rolePreviewProofs, roleHumanActors, config.ManagementOrigins...)
	memberManagementRoutes := requireManagementSession(memberAlias)
	root.Handle(identityhttp.MemberManagementBasePath+"/invitation-progress", requireManagementSession(identityhttp.InvitationProgress(memberAlias, roleHumanActors, rolebindings.InvitationEvidence(database.Database(), database.Renderer()))))
	root.Handle(identityhttp.MemberManagementBasePath, memberManagementRoutes)
	root.Handle(identityhttp.MemberManagementBasePath+"/", memberManagementRoutes)
	roleManagementRoutes := requireManagementSession(identityhttp.RoleManagementAlias(handler, rolePreviewProofs, roleHumanActors, config.ManagementOrigins...))
	root.Handle(identityhttp.RoleManagementBasePath, roleManagementRoutes)
	root.Handle(identityhttp.RoleManagementBasePath+"/", roleManagementRoutes)
	root.Handle(identityhttp.ActionAssuranceBasePath+"/", requireManagementSession(identityhttp.ActionAssuranceManagement(
		assuranceBinding.ActionAssurance(), serviceStore, config.ManagementOrigins,
		trustedhttp.PermissionRegister, trustedhttp.PermissionRevoke,
	)))
	root.HandleFunc(identityhttp.DirectoryAPI, directory.Public)
	root.Handle(identityhttp.DirectoryBase, requireManagementSession(identityMiddleware.RequirePermission("auth.providers.setup", http.HandlerFunc(directory.Manage))))
	root.Handle(identityhttp.OIDCDiscoveryPath, requireManagementSession(identityMiddleware.RequirePermission("auth.providers.setup", identityhttp.OIDCDiscovery(config.ManagementOrigins))))
	root.Handle(identityhttp.SAMLMetadataPath, requireManagementSession(identityMiddleware.RequirePermission("auth.providers.setup", identityhttp.SAMLMetadata(config.ManagementOrigins))))
	ssoManagementRoutes := requireManagementSession(identityhttp.SSOManagementAlias(handler, config.ManagementOrigins))
	root.Handle(identityhttp.SSOManagementBasePath, ssoManagementRoutes)
	root.Handle(identityhttp.SSOManagementBasePath+"/", ssoManagementRoutes)
	accessPolicyManagementRoutes := requireManagementSession(identityhttp.AccessPolicyManagementAlias(handler, accessPolicyAssurance, config.ManagementOrigins...))
	root.Handle(identityhttp.AccessPolicyManagementBasePath, accessPolicyManagementRoutes)
	root.Handle(identityhttp.AccessPolicyManagementBasePath+"/", accessPolicyManagementRoutes)
	root.Handle(identityhttp.AccountSecurityTOTPPath, identityhttp.AccountSecurityTOTPAlias(handler))
	root.Handle(accountsecurityhttp.ManagementBasePath, accountSecurityManagementRoutes)
	root.Handle(accountsecurityhttp.ManagementBasePath+"/", accountSecurityManagementRoutes)
	root.Handle(identityhttp.OrganizationUnitManagementBasePath, identityhttp.OrganizationUnitManagementAlias(handler, config.ManagementOrigins...))
	identityhttp.HideDirectEnterpriseManagementRoutes(root)
	root.Handle("/", handler)
	server := &http.Server{
		Addr: config.Address, Handler: observability.WrapHTTP("praxis-identity", wrapW3CTraceparent(enforceExactCORS(securityHeaders(monitoringhttp.Observe(root, monitoringRecorder)), config.ManagementOrigins))), ReadHeaderTimeout: 5 * time.Second,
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

func sourceOwnedMonitoringProvider(binding any) (modulehost.Provider, error) {
	monitoringBinding, ok := binding.(interface{ MonitoringProvider() modulehost.Provider })
	if !ok || monitoringBinding.MonitoringProvider() == nil {
		return nil, errors.New("embedded Identity does not expose source-owned Monitoring")
	}
	return monitoringBinding.MonitoringProvider(), nil
}

func identityBrowserGatewayConfig(config Config) identitybrowser.Config {
	return identitybrowser.Config{
		AllowGlobalApplication: true,
		RequireExplicitTenant:  true,
		ApplicationKey:         identityApplicationKey,
		Cookie: identitybrowser.CookieConfig{
			Name: "praxis_identity_refresh", Path: browseridentity.BasePath, Secure: config.Environment == "prod" || config.Environment == "production", SameSite: http.SameSiteLaxMode,
		},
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
				httpresponse.WriteError(response, request, httpresponse.Failure{Status: http.StatusServiceUnavailable, Code: "identity.unavailable", Cause: err})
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

func enforceExactCORS(next http.Handler, allowedOrigins []string) http.Handler {
	allowed := make(map[string]struct{}, len(allowedOrigins))
	for _, candidate := range allowedOrigins {
		if canonical, ok := canonicalOrigin(candidate); ok {
			allowed[canonical] = struct{}{}
		}
	}
	return http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		noCORS := isNoCORSPath(request.URL.Path)
		if request.Method == http.MethodOptions {
			origin := strings.TrimSpace(request.Header.Get("Origin"))
			if noCORS || origin != "" {
				canonical, ok := canonicalOrigin(origin)
				if noCORS || !ok {
					httpresponse.WriteError(response, request, httpresponse.Failure{Status: http.StatusForbidden, Code: "identity.cors_forbidden"})
					return
				}
				if _, permitted := allowed[canonical]; !permitted {
					httpresponse.WriteError(response, request, httpresponse.Failure{Status: http.StatusForbidden, Code: "identity.cors_forbidden"})
					return
				}
			}
		}
		guarded := &corsGuardedResponseWriter{
			ResponseWriter: response,
			allowed:        allowed,
			stripAll:       noCORS,
		}
		next.ServeHTTP(guarded, request)
		if !guarded.wroteHeader {
			guarded.sanitizeHeaders()
		}
	})
}

type corsGuardedResponseWriter struct {
	http.ResponseWriter
	allowed     map[string]struct{}
	stripAll    bool
	wroteHeader bool
}

func (w *corsGuardedResponseWriter) sanitizeHeaders() {
	headers := w.Header()
	if w.stripAll {
		stripCORSHeaders(headers)
		return
	}
	origin := strings.TrimSpace(headers.Get("Access-Control-Allow-Origin"))
	if origin == "" {
		return
	}
	canonical, ok := canonicalOrigin(origin)
	if !ok {
		stripCORSHeaders(headers)
		return
	}
	if _, permitted := w.allowed[canonical]; !permitted {
		stripCORSHeaders(headers)
		return
	}
	headers.Set("Access-Control-Allow-Origin", canonical)
}

func (w *corsGuardedResponseWriter) WriteHeader(statusCode int) {
	if !w.wroteHeader {
		w.sanitizeHeaders()
		w.wroteHeader = true
	}
	w.ResponseWriter.WriteHeader(statusCode)
}

func (w *corsGuardedResponseWriter) Write(body []byte) (int, error) {
	if !w.wroteHeader {
		w.WriteHeader(http.StatusOK)
	}
	return w.ResponseWriter.Write(body)
}

func (w *corsGuardedResponseWriter) Unwrap() http.ResponseWriter { return w.ResponseWriter }

func stripCORSHeaders(headers http.Header) {
	headers.Del("Access-Control-Allow-Origin")
	headers.Del("Access-Control-Allow-Credentials")
	headers.Del("Access-Control-Allow-Headers")
	headers.Del("Access-Control-Allow-Methods")
	headers.Del("Access-Control-Expose-Headers")
	headers.Del("Access-Control-Max-Age")
}

func canonicalOrigin(raw string) (string, bool) {
	trimmed := strings.TrimSpace(raw)
	if trimmed == "" || trimmed == "*" || strings.EqualFold(trimmed, "null") {
		return "", false
	}
	parsed, err := url.Parse(trimmed)
	if err != nil || (parsed.Scheme != "http" && parsed.Scheme != "https") ||
		parsed.Host == "" || parsed.User != nil || parsed.Path != "" || parsed.RawPath != "" ||
		parsed.RawQuery != "" || parsed.Fragment != "" {
		return "", false
	}
	return strings.ToLower(parsed.Scheme) + "://" + strings.ToLower(parsed.Host), true
}

func isNoCORSPath(path string) bool {
	return path == "/live" || path == "/ready" || path == "/metrics" ||
		strings.HasPrefix(path, "/internal/") || strings.HasPrefix(path, "/praxis/")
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

type composedWebAuthnCapabilities struct {
	*webauthnbindings.SQLStore
	*webauthnbindings.Ed25519SessionSigner
}

func webAuthnAllowedOrigins(configured string, rpID string, publicOrigin string, managementOrigins []string) []string {
	if explicit := commaSeparatedValues(configured); len(explicit) > 0 {
		return explicit
	}
	normalizedRPID := strings.ToLower(strings.TrimSuffix(strings.TrimSpace(rpID), "."))
	seen := make(map[string]struct{}, len(managementOrigins)+1)
	result := make([]string, 0, len(managementOrigins)+1)
	for _, candidate := range append([]string{publicOrigin}, managementOrigins...) {
		candidate = strings.TrimRight(strings.TrimSpace(candidate), "/")
		if candidate == "" {
			continue
		}
		if parsed, err := url.Parse(candidate); err == nil && normalizedRPID != "" {
			host := strings.ToLower(parsed.Hostname())
			if host != normalizedRPID && !strings.HasSuffix(host, "."+normalizedRPID) {
				continue
			}
		}
		if _, exists := seen[candidate]; !exists {
			seen[candidate] = struct{}{}
			result = append(result, candidate)
		}
	}
	return result
}

func validateProductionStartupConfig(config Config) error {
	if config.BreakGlassSessionTTL > breakglassdomain.MaxSessionTTL {
		return errors.New("Break-glass session TTL must not exceed 15 minutes")
	}
	if !breakglassdomain.IsProductionEnvironment(config.Environment) {
		return nil
	}
	return breakglassdomain.ValidateProductionBootstrapPolicy(breakglassdomain.ProductionBootstrapPolicyInput{
		Environment:                       config.Environment,
		AdminUserID:                       config.InitialTenant.AdminUserID,
		AdminUserIDConfigured:             strings.TrimSpace(config.InitialTenant.AdminUserID) != "",
		AdminLoginID:                      config.InitialTenant.AdminLoginID,
		AdminLoginConfigured:              strings.TrimSpace(config.InitialTenant.AdminLoginID) != "",
		AdminPassword:                     config.InitialTenant.AdminPassword,
		AdminPasswordConfigured:           strings.TrimSpace(config.InitialTenant.AdminPassword) != "",
		InitialCredentialRotationRequired: config.InitialTenant.InitialCredentialRotationRequired,
	})
}
