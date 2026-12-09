package composition

import (
	"context"
	"crypto/subtle"
	"errors"
	"fmt"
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
)

const (
	developmentAdminPassword             = "Domainry!123"
	developmentBrowserApplications       = "praxis-console=http://127.0.0.1:31800/auth/callback|http://localhost:31800/auth/callback,praxis-control=http://127.0.0.1:31800/api/code/v1/auth/callback|http://localhost:31800/api/code/v1/auth/callback,praxis-identity=http://127.0.0.1:31800/api/identity/v1/auth/callback|http://localhost:31800/api/identity/v1/auth/callback,praxis-llm-usage=http://127.0.0.1:31800/api/usage/v1/auth/callback|http://localhost:31800/api/usage/v1/auth/callback,praxis-secret=http://127.0.0.1:31800/api/secret/v1/auth/callback|http://localhost:31800/api/secret/v1/auth/callback"
	developmentBrowserApplicationSecrets = "praxis-console=praxis-console-local-browser-credential-2026,praxis-control=praxis-control-local-browser-credential-2026,praxis-identity=praxis-identity-local-browser-credential-2026,praxis-llm-usage=praxis-llm-usage-local-browser-credential-2026,praxis-secret=praxis-secret-local-browser-credential-2026"
	developmentCatalogSourceOwners       = "praxis-console=application:praxis-console|project:praxis-console|module:audit|module:metadata|module:lifecycle|module:integration|module:knowledge|module:monitoring|module:notification|module:report|module:scheduler|module:delivery|runtime:appschema|runtime:automation|runtime:businessevents|runtime:discovery|runtime:dispatch|runtime:notifications|runtime:operations|runtime:publicationhandoff|runtime:records|runtime:root|runtime:tenantprovision|runtime:uploads|runtime:workflows|runtime:builtin,praxis-control=service:praxis-control"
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
	production := applicationEnvironment == "prod" || applicationEnvironment == "production"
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
	if production && (!passwordConfigured || password == "" || password == developmentAdminPassword) {
		return InitialTenantConfig{}, errors.New("AUTH_DEFAULT_PASSWORD must be explicitly configured to a non-development value in production")
	}
	if production && !rotationRequired {
		return InitialTenantConfig{}, errors.New("AUTH_INITIAL_CREDENTIAL_ROTATION_REQUIRED must be true in production")
	}
	if !production && rotationRequired {
		return InitialTenantConfig{}, errors.New("AUTH_INITIAL_CREDENTIAL_ROTATION_REQUIRED must be false for the fixed local development administrator")
	}
	config := InitialTenantConfig{
		TenantID: tenantID, InvocationID: "praxis-identity-initial-tenant-v1",
		OrganizationID:   environment("PRAXIS_IDENTITY_INITIAL_ORGANIZATION_ID", "organization-default"),
		OrganizationCode: environment("PRAXIS_IDENTITY_INITIAL_ORGANIZATION_CODE", "DEFAULT"),
		OrganizationName: environment("PRAXIS_IDENTITY_INITIAL_ORGANIZATION_NAME", "Default Organization"),
		AdminUserID:      environment("PRAXIS_IDENTITY_INITIAL_ADMIN_USER_ID", "user-admin"),
		AdminLoginID:     strings.ToLower(environment("PRAXIS_IDENTITY_INITIAL_ADMIN_LOGIN", "admin@example.com")),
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
	return identitysdk.ProjectRoleCatalog{
		SourceOwner: administratorRoleOwner, InitialTenantAdministratorRoleKey: administratorRoleKey,
		Roles: []identitysdk.ProjectRoleDefinition{{
			Key: administratorRoleKey, Name: "Praxis tenant administrator", Description: "Tenant-wide Praxis Identity administration",
			Permissions: permissions, Audience: "user", AssignmentMode: "manual", RiskLevel: "privileged", GrantableRoleKeys: []string{"*"},
		}},
	}
}
