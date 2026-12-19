package composition

import (
	"context"
	"crypto/subtle"
	"errors"
	"fmt"
	"io"
	"os"
	"sort"
	"strconv"
	"strings"
	"sync"

	auditmodule "github.com/domainry/domainry-audit/module"
	actioncontract "github.com/domainry/domainry-foundation/action"
	identitysdk "github.com/domainry/domainry-identity-sdk"
	identitymodule "github.com/domainry/domainry-identity/module"
	metadatamodule "github.com/domainry/domainry-metadata/module"
	"github.com/domainry/praxis-identity/internal/composition/databasehost"
	breakglassdomain "github.com/domainry/praxis-identity/internal/domain/breakglass"
)

const (
	developmentAdminPassword             = "Domainry!123"
	developmentBrowserApplications       = "praxis-console=http://127.0.0.1:31800/auth/callback|http://localhost:31800/auth/callback,praxis-control=http://127.0.0.1:31800/api/code/v1/auth/callback|http://localhost:31800/api/code/v1/auth/callback,praxis-identity=http://127.0.0.1:31800/api/identity/v1/auth/callback|http://localhost:31800/api/identity/v1/auth/callback|http://127.0.0.1:5173/api/identity/v1/auth/callback|http://localhost:5173/api/identity/v1/auth/callback,praxis-llm-usage=http://127.0.0.1:31800/api/usage/v1/auth/callback|http://localhost:31800/api/usage/v1/auth/callback,praxis-secret=http://127.0.0.1:31800/api/secret/v1/auth/callback|http://localhost:31800/api/secret/v1/auth/callback,praxis-llm-gateway=http://127.0.0.1:31800/api/model/v1/auth/callback|http://localhost:31800/api/model/v1/auth/callback,praxis-llm-guard=http://127.0.0.1:31800/api/guard/v1/auth/callback|http://localhost:31800/api/guard/v1/auth/callback,praxis-monitoring=http://127.0.0.1:31800/api/monitoring/v1/auth/callback|http://localhost:31800/api/monitoring/v1/auth/callback,praxis-plugins=http://127.0.0.1:31800/api/plugins/v1/auth/callback|http://localhost:31800/api/plugins/v1/auth/callback,praxis-knowledge=http://127.0.0.1:8081/auth/callback|http://localhost:8081/auth/callback|http://127.0.0.1:31800/knowledge/auth/callback|http://localhost:31800/knowledge/auth/callback"
	developmentBrowserApplicationSecrets = "praxis-console=praxis-console-local-browser-credential-2026,praxis-control=praxis-control-local-browser-credential-2026,praxis-identity=praxis-identity-local-browser-credential-2026,praxis-llm-usage=praxis-llm-usage-local-browser-credential-2026,praxis-secret=praxis-secret-local-browser-credential-2026,praxis-llm-gateway=praxis-llm-gateway-local-browser-credential-2026,praxis-llm-guard=praxis-llm-guard-local-browser-credential-2026,praxis-monitoring=praxis-monitoring-local-browser-credential-2026,praxis-plugins=praxis-plugins-local-browser-credential-2026,praxis-knowledge=praxis-knowledge-local-browser-credential-2026"
	developmentCatalogSourceOwners       = "praxis-console=module:audit|module:metadata|project:praxis_console|runtime:appschema|runtime:builtin|runtime:notifications|runtime:operations|runtime:record-timer|runtime:records|runtime:tenantprovision,praxis-control=service:praxis-control,praxis-monitoring=service:praxis-monitoring,praxis-secret=service:praxis-secret,praxis-llm-usage=service:praxis-llm-usage,praxis-llm-gateway=service:praxis-llm-gateway,praxis-llm-guard=service:praxis-llm-guard,praxis-knowledge=module:audit|module:metadata|module:lifecycle|module:knowledge|project:praxis_knowledge|runtime:appschema|runtime:builtin|runtime:notifications|runtime:operations|runtime:record-timer|runtime:records|runtime:tenantprovision"
	administratorRoleKey                 = "praxis_tenant_administrator"
	administratorRoleOwner               = "application:praxis_identity"
)

type InitialTenantConfig struct {
	TenantID                          identitysdk.TenantID
	InvocationID                      string
	OrganizationID                    string
	OrganizationCode                  string
	OrganizationName                  string
	AdminUserID                       string
	AdminLoginID                      string
	AdminName                         string
	AdminPassword                     string
	InitialCredentialRotationRequired bool
}

func initialTenantConfigFromEnvironment(tenantID identitysdk.TenantID, applicationEnvironment string) (InitialTenantConfig, error) {
	production := breakglassdomain.IsProductionEnvironment(applicationEnvironment)
	password, passwordConfigured := os.LookupEnv("AUTH_DEFAULT_PASSWORD")
	password = strings.TrimSpace(password)
	if !passwordConfigured && !production {
		password = developmentAdminPassword
	}
	rotationText, rotationConfigured := os.LookupEnv("AUTH_INITIAL_CREDENTIAL_ROTATION_REQUIRED")
	if !rotationConfigured && !production {
		rotationText = "false"
	}
	rotationRequired, err := strconv.ParseBool(strings.TrimSpace(rotationText))
	if err != nil {
		return InitialTenantConfig{}, errors.New("AUTH_INITIAL_CREDENTIAL_ROTATION_REQUIRED must be true or false")
	}
	adminUserID, adminUserIDConfigured := os.LookupEnv("PRAXIS_IDENTITY_INITIAL_ADMIN_USER_ID")
	adminUserID = strings.TrimSpace(adminUserID)
	if !adminUserIDConfigured && !production {
		adminUserID = "user-admin"
	}
	adminLoginID, adminLoginConfigured := os.LookupEnv("PRAXIS_IDENTITY_INITIAL_ADMIN_LOGIN")
	adminLoginID = strings.ToLower(strings.TrimSpace(adminLoginID))
	if !adminLoginConfigured && !production {
		adminLoginID = "admin@example.com"
	}
	if production {
		var forbiddenPresent []string
		for _, envName := range breakglassdomain.ForbiddenProductionEnvVars {
			if value, ok := os.LookupEnv(envName); ok && strings.TrimSpace(value) != "" {
				forbiddenPresent = append(forbiddenPresent, envName)
			}
		}
		if err := breakglassdomain.ValidateProductionBootstrapPolicy(breakglassdomain.ProductionBootstrapPolicyInput{
			Environment:                       applicationEnvironment,
			AdminUserID:                       adminUserID,
			AdminUserIDConfigured:             adminUserIDConfigured && adminUserID != "",
			AdminLoginID:                      adminLoginID,
			AdminLoginConfigured:              adminLoginConfigured && adminLoginID != "",
			AdminPassword:                     password,
			AdminPasswordConfigured:           passwordConfigured && password != "",
			InitialCredentialRotationRequired: rotationRequired,
			ForbiddenEnvVarsPresent:           forbiddenPresent,
		}); err != nil {
			return InitialTenantConfig{}, err
		}
	}
	if !production && rotationRequired {
		return InitialTenantConfig{}, errors.New("AUTH_INITIAL_CREDENTIAL_ROTATION_REQUIRED must be false for the fixed local development administrator")
	}
	config := InitialTenantConfig{
		TenantID: tenantID, InvocationID: "praxis-identity-initial-tenant-v1",
		OrganizationID:   environment("PRAXIS_IDENTITY_INITIAL_ORGANIZATION_ID", "organization-default"),
		OrganizationCode: environment("PRAXIS_IDENTITY_INITIAL_ORGANIZATION_CODE", "DEFAULT"),
		OrganizationName: environment("PRAXIS_IDENTITY_INITIAL_ORGANIZATION_NAME", "Default Organization"),
		AdminUserID:      adminUserID,
		AdminLoginID:     adminLoginID,
		AdminName:        environment("PRAXIS_IDENTITY_INITIAL_ADMIN_NAME", "Administrator"),
		AdminPassword:    password, InitialCredentialRotationRequired: rotationRequired,
	}
	if !config.TenantID.Valid() || config.AdminPassword == "" || strings.TrimSpace(config.OrganizationID) == "" ||
		strings.TrimSpace(config.OrganizationCode) == "" || strings.TrimSpace(config.OrganizationName) == "" ||
		strings.TrimSpace(config.AdminUserID) == "" || strings.TrimSpace(config.AdminLoginID) == "" || strings.TrimSpace(config.AdminName) == "" {
		return InitialTenantConfig{}, errors.New("initial Praxis Identity tenant configuration is invalid")
	}
	return config, nil
}

func configureIdentityModuleEnvironment(config InitialTenantConfig, applicationEnvironment string) (func(), error) {
	type previousValue struct {
		value   string
		present bool
	}
	values := map[string]string{
		"AUTH_DEFAULT_PASSWORD":                     config.AdminPassword,
		"AUTH_INITIAL_CREDENTIAL_ROTATION_REQUIRED": strconv.FormatBool(config.InitialCredentialRotationRequired),
	}
	applicationServiceCredentials, err := identityApplicationServiceCredentialsFromFile()
	if err != nil {
		return nil, err
	}
	if applicationServiceCredentials != "" {
		values["IDENTITY_APPLICATION_SERVICE_CREDENTIALS"] = applicationServiceCredentials
	}
	production := applicationEnvironment == "prod" || applicationEnvironment == "production"
	if production {
		if strings.TrimSpace(os.Getenv("IDENTITY_GLOBAL_BROWSER_APPLICATIONS")) == "" || !environmentValueOrFileConfigured("IDENTITY_GLOBAL_BROWSER_CREDENTIALS") || strings.TrimSpace(os.Getenv("IDENTITY_GLOBAL_CATALOG_SOURCE_OWNERS")) == "" {
			return nil, errors.New("production Identity browser applications and credentials are required")
		}
	} else {
		if strings.TrimSpace(os.Getenv("IDENTITY_GLOBAL_BROWSER_APPLICATIONS")) == "" {
			values["IDENTITY_GLOBAL_BROWSER_APPLICATIONS"] = developmentBrowserApplications
		}
		if strings.TrimSpace(os.Getenv("IDENTITY_GLOBAL_BROWSER_CREDENTIALS")) == "" {
			values["IDENTITY_GLOBAL_BROWSER_CREDENTIALS"] = developmentBrowserApplicationSecrets
		}
		if strings.TrimSpace(os.Getenv("IDENTITY_GLOBAL_CATALOG_SOURCE_OWNERS")) == "" {
			values["IDENTITY_GLOBAL_CATALOG_SOURCE_OWNERS"] = developmentCatalogSourceOwners
		}
	}
	previous := make(map[string]previousValue, len(values))
	for key, value := range values {
		current, present := os.LookupEnv(key)
		previous[key] = previousValue{value: current, present: present}
		if err := os.Setenv(key, value); err != nil {
			for restoreKey, restoreValue := range previous {
				if restoreValue.present {
					_ = os.Setenv(restoreKey, restoreValue.value)
				} else {
					_ = os.Unsetenv(restoreKey)
				}
			}
			return nil, fmt.Errorf("configure embedded Identity environment: %w", err)
		}
	}
	var once sync.Once
	return func() {
		once.Do(func() {
			for key, value := range previous {
				if value.present {
					_ = os.Setenv(key, value.value)
				} else {
					_ = os.Unsetenv(key)
				}
			}
		})
	}, nil
}

func identityApplicationServiceCredentialsFromFile() (string, error) {
	direct := strings.TrimSpace(os.Getenv("IDENTITY_APPLICATION_SERVICE_CREDENTIALS"))
	path := strings.TrimSpace(os.Getenv("IDENTITY_APPLICATION_SERVICE_CREDENTIALS_FILE"))
	if direct != "" && path != "" {
		return "", errors.New("Identity application service credentials have multiple sources")
	}
	if path == "" {
		return "", nil
	}
	metadata, err := os.Lstat(path)
	if err != nil || metadata.Mode()&os.ModeSymlink != 0 || !metadata.Mode().IsRegular() || metadata.Mode().Perm()&0o077 != 0 {
		return "", errors.New("Identity application service credentials file is invalid")
	}
	file, err := os.Open(path)
	if err != nil {
		return "", errors.New("open Identity application service credentials file")
	}
	defer file.Close()
	opened, err := file.Stat()
	if err != nil || !os.SameFile(metadata, opened) {
		return "", errors.New("Identity application service credentials file changed while opening")
	}
	value, err := io.ReadAll(io.LimitReader(file, 64<<10+1))
	if err != nil || len(value) > 64<<10 {
		return "", errors.New("read Identity application service credentials file")
	}
	credentials := strings.TrimSpace(string(value))
	if credentials == "" || strings.ContainsAny(credentials, "\x00\r\n") {
		return "", errors.New("Identity application service credentials file content is invalid")
	}
	return credentials, nil
}

func environmentValueOrFileConfigured(name string) bool {
	return strings.TrimSpace(os.Getenv(name)) != "" || strings.TrimSpace(os.Getenv(name+"_FILE")) != ""
}

func identityDatabaseHandle(database *databasehost.Host, migrations *databasehost.MigrationCoordinator, tenants *databasehost.TenantCatalog) identitysdk.DatabaseHandle {
	return identitysdk.DatabaseHandle{
		Pool: database.Database(), Driver: database.Driver(), Schema: database.Schema(), FilePath: database.FilePath(),
		Migrations: migrations, ModuleMigrations: migrations, TenantResolver: tenants,
	}
}

func newIdentityFactory() *identitymodule.Factory {
	options := identitymodule.OptionsFromEnvironment()
	options.AuditFactory = auditmodule.NewFactory(auditmodule.Options{})
	options.MetadataFactory = metadatamodule.NewFactory()
	return identitymodule.NewFactory(options)
}

func ensureInitialTenant(
	ctx context.Context,
	factory *identitymodule.Factory,
	database *databasehost.Host,
	migrations *databasehost.MigrationCoordinator,
	tenants *databasehost.TenantCatalog,
	config InitialTenantConfig,
) error {
	exists, err := tenants.Contains(ctx, config.TenantID)
	if err != nil || exists {
		return err
	}
	bootstrap, err := factory.OpenBootstrapWithDatabase(ctx, identityApplicationKey, identityDatabaseHandle(database, migrations, tenants))
	if err != nil {
		return err
	}
	defer bootstrap.Close(context.WithoutCancel(ctx))
	operations, ok := bootstrap.(identitysdk.OperationsPersistenceBinding)
	if !ok {
		return errors.New("Identity bootstrap operations persistence is unavailable")
	}
	if err := operations.BindOperationsPersistence(); err != nil {
		return err
	}
	if err := bootstrap.BindBootstrapProjectRoleCatalog(ctx, identityAdministratorRoleCatalog(nil)); err != nil {
		return err
	}
	transaction, err := database.Profile().BeginWrite(ctx, database.Database())
	if err != nil {
		return err
	}
	receipt, err := bootstrap.BootstrapTenantIdentity(ctx, identitysdk.TenantIdentityBootstrapRequest{
		ContractVersion: identitysdk.TenantIdentityBootstrapContractVersion,
		ContractHash:    identitysdk.TenantIdentityBootstrapContractHash,
		InvocationID:    config.InvocationID, TenantID: string(config.TenantID),
		CompanyID: config.OrganizationID, CompanyCode: config.OrganizationCode, CompanyName: config.OrganizationName,
		InitialAdminUserID: config.AdminUserID, InitialAdminLoginID: config.AdminLoginID,
		InitialAdminName: config.AdminName, InitialAdminPassword: config.AdminPassword,
	}, identitysdk.EmbeddedTransaction{Executor: transaction})
	if err != nil {
		_ = transaction.Rollback(context.WithoutCancel(ctx))
		return err
	}
	rollback := func(cause error) error {
		rollbackErr := transaction.Rollback(context.WithoutCancel(ctx))
		completionErr := bootstrap.CompleteTenantIdentityBootstrap(context.WithoutCancel(ctx), identitysdk.TenantIdentityBootstrapCompletion{
			TenantID: receipt.TenantID, ReceiptID: receipt.ReceiptID, Outcome: identitysdk.TenantIdentityBootstrapTransactionRolledBack,
		})
		return errors.Join(cause, rollbackErr, completionErr)
	}
	if err := tenants.Register(ctx, transaction, config.TenantID, config.TenantID); err != nil {
		return rollback(err)
	}
	if err := transaction.Commit(ctx); err != nil {
		return rollback(err)
	}
	if err := bootstrap.CompleteTenantIdentityBootstrap(ctx, identitysdk.TenantIdentityBootstrapCompletion{
		TenantID: receipt.TenantID, ReceiptID: receipt.ReceiptID, Outcome: identitysdk.TenantIdentityBootstrapTransactionCommitted,
	}); err != nil {
		return err
	}
	credential, err := bootstrap.ClaimTenantIdentityBootstrapCredential(ctx, identitysdk.TenantIdentityBootstrapCredentialClaim{
		TenantID: receipt.TenantID, ReceiptID: receipt.ReceiptID,
	})
	if err != nil {
		return err
	}
	if credential.LoginID != strings.ToLower(strings.TrimSpace(config.AdminLoginID)) ||
		credential.MustChangePassword != config.InitialCredentialRotationRequired ||
		subtle.ConstantTimeCompare([]byte(credential.InitialPassword), []byte(config.AdminPassword)) != 1 {
		return errors.New("Identity bootstrap credential does not match the configured initial administrator")
	}
	return nil
}

func publishPraxisIdentityPermissions(ctx context.Context, binding identitysdk.Binding, sourceOwner string, definitions []identitysdk.PermissionDefinition) error {
	if binding == nil || strings.TrimSpace(sourceOwner) == "" || len(definitions) == 0 {
		return errors.New("Praxis Identity Permission publication is incomplete")
	}
	registry := binding.Permissions()
	reader, ok := registry.(identitysdk.PermissionSnapshotReader)
	if !ok {
		return errors.New("Identity Permission snapshot reader is unavailable")
	}
	snapshotRequest := identitysdk.PermissionSourceSnapshotRequest{SourceOwner: sourceOwner}
	snapshot, err := reader.CurrentSourceSnapshot(ctx, snapshotRequest)
	if err != nil {
		return err
	}
	if err := snapshot.ValidateFor(snapshotRequest); err != nil {
		return err
	}
	request, err := identitysdk.NewPermissionReconcileRequest(sourceOwner, snapshot.SnapshotHash, definitions)
	if err != nil {
		return err
	}
	receipt, err := registry.Reconcile(ctx, request)
	if err != nil {
		return err
	}
	return receipt.ValidateFor(request)
}

func bindManagementPermissionUsages(binding identitysdk.Binding, actions []actioncontract.ActionDefinition, sources map[string]actioncontract.PermissionUsageProvider) error {
	binder, ok := binding.(identitysdk.PermissionUsageProviderBinder)
	if !ok {
		return errors.New("Identity Permission usage provider binding is unavailable")
	}
	registry := actioncontract.NewRegistry()
	if err := registry.Register(actions...); err != nil {
		return err
	}
	if err := registry.Freeze(); err != nil {
		return err
	}
	return binder.BindPermissionUsageProvider(permissionUsages{local: registry, sources: sources})
}

func publishIdentityAdministratorRole(ctx context.Context, binding identitysdk.Binding, additionalPermissionKeys []string) error {
	provider, ok := binding.(actioncontract.Provider)
	if !ok {
		return errors.New("Identity Action provider is unavailable")
	}
	publisher, ok := binding.(identitysdk.ProjectRoleCatalogPublisher)
	if !ok {
		return errors.New("Identity project role publisher is unavailable")
	}
	actions, err := provider.AuthorizationActions()
	if err != nil {
		return err
	}
	permissionSet := make(map[string]struct{})
	for _, action := range actions {
		if action.Permission != nil {
			if key := strings.TrimSpace(action.Permission.Key); key != "" {
				permissionSet[key] = struct{}{}
			}
		}
	}
	for _, permissionKey := range additionalPermissionKeys {
		if permissionKey = strings.TrimSpace(permissionKey); permissionKey != "" {
			permissionSet[permissionKey] = struct{}{}
		}
	}
	// Identity owns the administrator role. Each service still publishes its own
	// permission definitions, and principal resolution omits inactive permissions.
	for _, permissionKey := range []string{
		"code.control_resources.read",
		"code.environment_blueprints.manage",
		"code.environments.manage",
		"code.environments.read",
		"code.infrastructure.read",
		"code.repositories.read",
		"code.repository_bindings.manage",
		"code.repository_connections.manage",
		"code.sessions.read",
		"code.tool_policy.manage",
		"code.tool_policy.read",
		"guard_conversation_decision.read",
		"guard_detector_release.activate",
		"guard_detector_release.create",
		"guard_detector_release.deactivate",
		"guard_detector_release.read",
		"guard_message.submit",
		"guard_policy_release.activate",
		"guard_policy_release.create",
		"guard_policy_release.deactivate",
		"guard_policy_release.read",
		"guard_security_feedback.create",
		"guard_security_finding.read",
		"guard_security_finding.review",
		"guard_simulation.execute",
		"model.catalog.read",
		"model.connection.manage",
		"model.pricing.manage",
		"model.route.manage",
		"monitoring.overview.read",
		"secret.own.manage",
		"secret.tenant.manage",
		"usage.credit.adjust",
		"usage.own.read",
		"usage.policy.manage",
		"usage.tenant.read",
	} {
		permissionSet[permissionKey] = struct{}{}
	}
	permissions := make([]string, 0, len(permissionSet))
	for permission := range permissionSet {
		permissions = append(permissions, permission)
	}
	sort.Strings(permissions)
	if len(permissions) == 0 {
		return errors.New("Identity administrator role has no source-owned permissions")
	}
	_, err = publisher.PublishProjectRoles(ctx, identityAdministratorRoleCatalog(permissions))
	return err
}

func identityAdministratorRoleCatalog(permissionKeys []string) identitysdk.ProjectRoleCatalog {
	permissions := make([]identitysdk.ProjectRolePermission, 0, len(permissionKeys))
	for _, permissionKey := range permissionKeys {
		permissions = append(permissions, identitysdk.ProjectRolePermission{
			PermissionKey: permissionKey, DataScope: identitysdk.DataScopeAll, AuditDenial: true,
		})
	}
	developerKeys := []string{
		"code.runtime.execute",
		"code.workspaces.manage",
		"code.workspaces.read",
		"git_repository.proxy",
		"guard_message.submit",
		"model.catalog.read",
		"model.invoke",
		"secret.own.manage",
		"usage.own.read",
	}
	developerPermissions := make([]identitysdk.ProjectRolePermission, 0, len(developerKeys))
	for _, permissionKey := range developerKeys {
		developerPermissions = append(developerPermissions, identitysdk.ProjectRolePermission{
			PermissionKey: permissionKey, DataScope: identitysdk.DataScopeOwner, AuditDenial: true,
		})
	}
	return identitysdk.ProjectRoleCatalog{
		SourceOwner: administratorRoleOwner, InitialTenantAdministratorRoleKey: administratorRoleKey,
		Roles: []identitysdk.ProjectRoleDefinition{
			{
				Key: administratorRoleKey, Name: "Praxis tenant administrator", Description: "Tenant-wide identity administration and access to operational status",
				Permissions: permissions, Audience: "user", AssignmentMode: "manual", RiskLevel: "privileged", GrantableRoleKeys: []string{"*"},
			},
			{
				Key: "praxis_developer", Name: "Praxis developer", Description: "Personal coding workspaces, runtime execution, and own secret/usage access",
				Permissions: developerPermissions, Audience: "user", AssignmentMode: "manual", RiskLevel: "normal",
			},
		},
	}
}
