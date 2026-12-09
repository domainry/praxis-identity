package composition

import (
	"crypto/ed25519"
	"crypto/rand"
	"encoding/base64"
	"os"
	"path/filepath"
	"testing"
)

func TestLoadServiceWorkloadsAcceptsPublicMetadataOnly(t *testing.T) {
	publicKey, _, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	path := filepath.Join(t.TempDir(), "workloads.json")
	content := `{"workloads":[{"tenant_id":"tenant-a","application_key":"praxis-control","subject_id":"control-a","key_id":"key-a","public_key":"` +
		base64.RawURLEncoding.EncodeToString(publicKey) +
		`","permissions":[{"audience":"praxis-identity","grant":{"resource":"runtime_identity_bootstrap","action":"create"}}]}]}`
	if err := os.WriteFile(path, []byte(content), 0o600); err != nil {
		t.Fatal(err)
	}
	entries, err := loadServiceWorkloads(path)
	if err != nil || len(entries) != 1 || string(entries[0].publicKey) != string(publicKey) {
		t.Fatalf("entries=%+v err=%v", entries, err)
	}
}

func TestLoadServiceWorkloadsRejectsUnknownFieldsAndSymlinks(t *testing.T) {
	directory := t.TempDir()
	path := filepath.Join(directory, "workloads.json")
	if err := os.WriteFile(path, []byte(`{"workloads":[],"secret":"must-not-be-here"}`), 0o600); err != nil {
		t.Fatal(err)
	}
	if _, err := loadServiceWorkloads(path); err == nil {
		t.Fatal("unknown workload file field accepted")
	}
	link := filepath.Join(directory, "workloads-link.json")
	if err := os.Symlink(path, link); err != nil {
		t.Fatal(err)
	}
	if _, err := loadServiceWorkloads(link); err == nil {
		t.Fatal("symbolic-link workload file accepted")
	}
}
