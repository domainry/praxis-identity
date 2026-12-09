package serviceidentity

import (
	"slices"
	"testing"
)

func TestManagementActionsOwnValidatedMultilingualPermissions(t *testing.T) {
	actions, err := ManagementActions()
	if err != nil {
		t.Fatal(err)
	}
	if len(actions) != 3 {
		t.Fatalf("actions=%d", len(actions))
	}
	definitions, err := ManagementPermissionDefinitions(actions)
	if err != nil {
		t.Fatal(err)
	}
	keys := ManagementPermissionKeys(actions)
	for _, expected := range []string{ManagementPermissionRead, ManagementPermissionCreate, ManagementPermissionRevoke} {
		if !slices.Contains(keys, expected) {
			t.Fatalf("permission %q missing from %v", expected, keys)
		}
	}
	for _, definition := range definitions {
		if definition.I18n["en"].Label == "" || definition.I18n["zh"].Label == "" || definition.I18n["ja"].Label == "" ||
			definition.ResourceKey != managementResourceKey || definition.ScopeKind != "none" {
			t.Fatalf("definition=%+v", definition)
		}
	}
}
