package identitymodule

import (
	"crypto/ed25519"
	"crypto/rand"
	"crypto/x509"
	"encoding/base64"
	"encoding/json"
	"math/big"
	"net/http/httptest"
	"slices"
	"strings"
	"testing"
	"time"
)

func TestSAMLMetadataPreview(t *testing.T) {
	now := time.Now().UTC()
	certificate := func(serial int64) string {
		pub, key, err := ed25519.GenerateKey(rand.Reader)
		if err != nil {
			t.Fatal(err)
		}
		spec := &x509.Certificate{SerialNumber: big.NewInt(serial), NotBefore: now.Add(-time.Hour), NotAfter: now.Add(time.Hour), KeyUsage: x509.KeyUsageDigitalSignature}
		data, err := x509.CreateCertificate(rand.Reader, spec, spec, pub, key)
		if err != nil {
			t.Fatal(err)
		}
		return base64.StdEncoding.EncodeToString(data)
	}
	first, second := certificate(1), certificate(2)
	const start = `<m:EntityDescriptor xmlns:m="urn:oasis:names:tc:SAML:2.0:metadata" xmlns:d="http://www.w3.org/2000/09/xmldsig#" entityID="https://id.example.com"><m:IDPSSODescriptor>`
	const end = `</m:IDPSSODescriptor></m:EntityDescriptor>`
	const post = `<m:SingleSignOnService Binding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST" Location="https://id.example.com/post"/>`
	const redirect = `<m:SingleSignOnService Binding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-Redirect" Location="https://id.example.com/redirect"/>`
	key := func(use, cert string) string {
		return `<m:KeyDescriptor` + use + `><d:KeyInfo><d:X509Data><d:X509Certificate>` + cert + `</d:X509Certificate></d:X509Data></d:KeyInfo></m:KeyDescriptor>`
	}
	signing := key(` use="signing"`, first) + key("", second) + key("", first)
	raw := start + key(` use="encryption"`, "ignored") + signing + post + redirect + end
	def := strings.ReplaceAll(strings.ReplaceAll(raw, "xmlns:m=", "xmlns="), "m:", "")
	for _, input := range []string{raw, def, `<EntitiesDescriptor xmlns="urn:oasis:names:tc:SAML:2.0:metadata">` + raw + `</EntitiesDescriptor>`} {
		body, _ := json.Marshal(map[string]string{"xml": input})
		req := httptest.NewRequest("POST", SAMLMetadataPath, strings.NewReader(string(body)))
		req.Header.Set("Origin", "https://console.example.com")
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Authorization", "Bearer test")
		w := httptest.NewRecorder()
		SAMLMetadata([]string{"https://console.example.com"}).ServeHTTP(w, req)
		var p samlPreview
		if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &p) != nil || len(p.Issues) != 0 || p.Entity != "https://id.example.com" || !slices.Equal(p.Redirect, []string{"https://id.example.com/redirect"}) || len(p.Post) != 1 || len(p.Certificates) != 2 || !validSSOCertificateBundle(p.Certificates[0].PEM+p.Certificates[1].PEM) {
			t.Fatalf("status %d issues %v certs %d", w.Code, p.Issues, len(p.Certificates))
		}
	}
	for _, tc := range []struct{ raw, want string }{
		{"<bad>", "xml"}, {"<!DOCTYPE document>" + raw, "xml"}, {raw + raw, "xml"},
		{start + signing + post + end, "post_only"}, {start + signing + end, "redirect"},
		{start + redirect + key(` use="encryption"`, first) + end, "certificate"},
		{strings.Replace(raw, "https://id.example.com", "", 1), "entity"},
		{start + redirect + key("", "bogus") + end, "invalid_certificate"},
		{start + redirect + signing + key("", certificate(3)) + key("", certificate(4)) + key("", certificate(5)) + end, "limit"},
		{`<EntitiesDescriptor xmlns="urn:oasis:names:tc:SAML:2.0:metadata">` + raw + raw + `</EntitiesDescriptor>`, "multiple"},
	} {
		if got := parseSAMLMetadata(tc.raw, now); !slices.Contains(got.Issues, tc.want) {
			t.Errorf("want %s issues %v", tc.want, got.Issues)
		}
	}
	if got := parseSAMLMetadata(raw, now.Add(2*time.Hour)); !slices.Contains(got.Issues, "expired") {
		t.Fatal(got.Issues)
	}
}
