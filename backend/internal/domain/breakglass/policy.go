package breakglass

import (
	"fmt"
	"strings"
	"unicode"
)

const MinProductionPasswordLength = 16

var bannedDefaultAccounts = map[string]struct{}{
	"admin":               {},
	"administrator":       {},
	"admin@example.com":   {},
	"default":             {},
	"default-admin":       {},
	"default@example.com": {},
	"root":                {},
	"root@localhost":      {},
	"superuser":           {},
	"sysadmin":            {},
	"test@example.com":    {},
	"user-admin":          {},
}

var bannedDefaultEmailDomains = []string{
	"@example.com",
	"@example.org",
	"@example.net",
	"@localhost",
	"@local",
	"@test",
}

var bannedDefaultPasswords = map[string]struct{}{
	"domainry!123":  {},
	"admin":         {},
	"admin123":      {},
	"admin!123":     {},
	"administrator": {},
	"password":      {},
	"password123":   {},
	"password!123":  {},
	"changeme":      {},
	"changeme!123":  {},
	"default":       {},
	"default123":    {},
	"123456":        {},
	"12345678":      {},
	"123456789":     {},
	"root":          {},
	"praxis":        {},
	"praxis123":     {},
	"praxis!123":    {},
	"domainry":      {},
	"qwerty":        {},
	"letmein":       {},
	"welcome":       {},
}

var ForbiddenProductionEnvVars = []string{
	"DEFAULT_ADMIN_ACCOUNT",
	"DEFAULT_ADMIN_PASSWORD",
	"PRAXIS_DEFAULT_ADMIN_ACCOUNT",
	"PRAXIS_DEFAULT_ADMIN_PASSWORD",
	"PRAXIS_ALLOW_DEFAULT_ADMIN",
	"AUTH_ALLOW_DEFAULT_ADMIN",
	"PRAXIS_BREAK_GLASS_PASSWORD",
	"PRAXIS_BREAK_GLASS_DEFAULT_PASSWORD",
	"PRAXIS_BREAK_GLASS_DISABLE_AUDIT",
	"PRAXIS_BREAK_GLASS_SILENCE_ALERTS",
	"PRAXIS_BREAK_GLASS_ALLOW_REFRESH",
}

type ProductionBootstrapPolicyInput struct {
	Environment                       string
	AdminUserID                       string
	AdminUserIDConfigured             bool
	AdminLoginID                      string
	AdminLoginConfigured              bool
	AdminPassword                     string
	AdminPasswordConfigured           bool
	InitialCredentialRotationRequired bool
	ForbiddenEnvVarsPresent           []string
}

func IsProductionEnvironment(environment string) bool {
	env := strings.ToLower(strings.TrimSpace(environment))
	return env == "prod" || env == "production"
}

func IsDefaultAccountIdentifier(value string) bool {
	normalized := strings.ToLower(strings.TrimSpace(value))
	if normalized == "" {
		return true
	}
	if _, banned := bannedDefaultAccounts[normalized]; banned {
		return true
	}
	for _, domainSuffix := range bannedDefaultEmailDomains {
		if strings.HasSuffix(normalized, domainSuffix) {
			return true
		}
	}
	return false
}

func IsDefaultPassword(password string) bool {
	normalized := strings.ToLower(strings.TrimSpace(password))
	if normalized == "" {
		return true
	}
	_, banned := bannedDefaultPasswords[normalized]
	return banned
}

func IsWeakProductionPassword(password string) bool {
	trimmed := strings.TrimSpace(password)
	if len(trimmed) < MinProductionPasswordLength || IsDefaultPassword(trimmed) {
		return true
	}
	var hasUpper, hasLower, hasDigit, hasSymbol bool
	for _, r := range trimmed {
		switch {
		case unicode.IsUpper(r):
			hasUpper = true
		case unicode.IsLower(r):
			hasLower = true
		case unicode.IsDigit(r):
			hasDigit = true
		case unicode.IsPunct(r) || unicode.IsSymbol(r):
			hasSymbol = true
		}
	}
	classes := 0
	for _, ok := range []bool{hasUpper, hasLower, hasDigit, hasSymbol} {
		if ok {
			classes++
		}
	}
	return classes < 3
}

func ValidateProductionBootstrapPolicy(input ProductionBootstrapPolicyInput) error {
	if !IsProductionEnvironment(input.Environment) {
		return nil
	}
	if len(input.ForbiddenEnvVarsPresent) > 0 {
		return fmt.Errorf("%w: forbidden production configuration variables present (%s)",
			ErrProductionPolicyViolation, strings.Join(input.ForbiddenEnvVarsPresent, ", "))
	}
	if !input.AdminUserIDConfigured || IsDefaultAccountIdentifier(input.AdminUserID) {
		return fmt.Errorf("%w: default or unconfigured administrator user ID is forbidden in production",
			ErrProductionPolicyViolation)
	}
	if !input.AdminLoginConfigured || IsDefaultAccountIdentifier(input.AdminLoginID) {
		return fmt.Errorf("%w: default or unconfigured administrator login is forbidden in production",
			ErrProductionPolicyViolation)
	}
	if !input.AdminPasswordConfigured || IsDefaultPassword(input.AdminPassword) || IsWeakProductionPassword(input.AdminPassword) {
		return fmt.Errorf("%w: default, missing, or weak administrator password is forbidden in production",
			ErrProductionPolicyViolation)
	}
	if !input.InitialCredentialRotationRequired {
		return fmt.Errorf("%w: initial credential rotation must be enforced in production",
			ErrProductionPolicyViolation)
	}
	return nil
}
