package main

import (
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"testing"
)

func TestRunHealthcheck(t *testing.T) {
	okServer := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/ready":
			w.WriteHeader(http.StatusOK)
		case "/nocontent":
			w.WriteHeader(http.StatusNoContent)
		case "/redirect":
			http.Redirect(w, r, "http://127.0.0.1/ready", http.StatusFound)
		default:
			w.WriteHeader(http.StatusServiceUnavailable)
		}
	}))
	defer okServer.Close()

	if err := runHealthcheck(okServer.URL + "/ready"); err != nil {
		t.Fatalf("expected 200 to succeed, got %v", err)
	}
	if err := runHealthcheck(okServer.URL + "/nocontent"); err != nil {
		t.Fatalf("expected 204 to succeed, got %v", err)
	}
	if err := runHealthcheck(okServer.URL + "/unavailable"); err == nil {
		t.Fatalf("expected 503 to fail")
	}
	if err := runHealthcheck(okServer.URL + "/redirect"); err == nil {
		t.Fatalf("expected redirect to fail")
	}
	for _, rejected := range []string{
		"https://127.0.0.1:31810/ready",
		"http://169.254.169.254/latest/meta-data/",
		"http://example.com/ready",
		"http://127.0.0.1@example.com/ready",
		"file:///etc/passwd",
		"://bad-url",
	} {
		if err := runHealthcheck(rejected); err == nil {
			t.Fatalf("expected %q to be rejected", rejected)
		}
	}
}

func TestRunHelperPrepareFileAndDir(t *testing.T) {
	root := t.TempDir()
	src := filepath.Join(root, "secret.src")
	dstDir := filepath.Join(root, "prepared")
	dst := filepath.Join(dstDir, "secret.dst")
	if err := os.WriteFile(src, []byte("secret-value"), 0o644); err != nil {
		t.Fatalf("write src: %v", err)
	}

	handled, err := runHelperArgs([]string{
		"--prepare-dir", dstDir + ":0700",
		"--prepare-file", src + ":" + dst + ":0600",
	})
	if !handled || err != nil {
		t.Fatalf("expected prepare helpers to succeed, got handled=%v err=%v", handled, err)
	}

	dirInfo, err := os.Stat(dstDir)
	if err != nil {
		t.Fatalf("stat prepared dir: %v", err)
	}
	if dirInfo.Mode().Perm() != 0o700 {
		t.Fatalf("expected dir mode 0700, got %o", dirInfo.Mode().Perm())
	}

	fileInfo, err := os.Stat(dst)
	if err != nil {
		t.Fatalf("stat prepared file: %v", err)
	}
	if fileInfo.Mode().Perm() != 0o600 {
		t.Fatalf("expected file mode 0600, got %o", fileInfo.Mode().Perm())
	}
	data, err := os.ReadFile(dst)
	if err != nil || string(data) != "secret-value" {
		t.Fatalf("unexpected prepared file content: %q err=%v", string(data), err)
	}

	if handled, err := runHelperArgs([]string{"--prepare-file", "relative.src:" + dst + ":0600"}); !handled || err == nil {
		t.Fatalf("expected relative path to fail")
	}
	if handled, err := runHelperArgs([]string{"--prepare-file", src + ":" + dst + ":4755"}); !handled || err == nil {
		t.Fatalf("expected special mode bits to fail")
	}
}
