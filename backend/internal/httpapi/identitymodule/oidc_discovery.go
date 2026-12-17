package identitymodule

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"net"
	"net/http"
	"net/netip"
	"strings"
	"time"
)

const OIDCDiscoveryPath = SSOManagementBasePath + "/oidc/discover"
const discoverySuffix = "/.well-known/openid-configuration"

func OIDCDiscovery(origins []string) http.Handler {
	return oidcDiscovery(origins, &http.Transport{DialContext: dialPublic, DisableKeepAlives: true, MaxResponseHeaderBytes: 64 << 10})
}

type oidcEndpoints struct {
	Issuer        string `json:"issuer"`
	Authorization string `json:"authorization_endpoint"`
	Token         string `json:"token_endpoint"`
	UserInfo      string `json:"userinfo_endpoint,omitempty"`
}

func oidcDiscovery(origins []string, transport http.RoundTripper) http.Handler {
	trusted := trustedManagementOrigins(origins)
	client := http.Client{Transport: transport, Timeout: 10 * time.Second, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-store")
		if r.Method != http.MethodPost {
			w.Header().Set("Allow", "POST")
			writeMethodNotAllowed(w, r)
			return
		}
		if r.URL.RawQuery != "" || r.URL.RawPath != "" {
			writeNotFound(w, r)
			return
		}
		if !validateEnterpriseWriteBoundary(w, r, trusted) {
			return
		}
		var input struct {
			Issuer string `json:"issuer"`
		}
		if !decodeManagementJSON(w, r, 4096, "invalid_issuer", &input) {
			return
		}
		issuer := strings.TrimSuffix(input.Issuer, discoverySuffix)
		parsed, ok := parseSSOHTTPSURL(issuer)
		if !ok || parsed.RawQuery != "" || parsed.ForceQuery || strings.Contains(issuer, "#") || parsed.RawPath != "" || parsed.Port() != "" && parsed.Port() != "443" {
			writeManagementError(w, 400, "invalid_issuer")
			return
		}
		req, err := http.NewRequestWithContext(r.Context(), "GET", strings.TrimSuffix(issuer, "/")+discoverySuffix, nil)
		if err != nil {
			writeManagementError(w, 400, "invalid_issuer")
			return
		}
		req.Header.Set("Accept", "application/json")
		res, err := client.Do(req)
		if err != nil {
			writeManagementError(w, 502, "oidc_discovery_unavailable")
			return
		}
		defer res.Body.Close()
		if res.StatusCode != 200 {
			writeManagementError(w, 502, "oidc_discovery_unavailable")
			return
		}
		const limit = 512 << 10
		data, err := io.ReadAll(io.LimitReader(res.Body, limit+1))
		var doc oidcEndpoints
		if err != nil || len(data) > limit || rejectDuplicateJSONNames(data) != nil || json.Unmarshal(data, &doc) != nil ||
			!validSSOEndpoint(doc.Authorization) || !validSSOEndpoint(doc.Token) || doc.UserInfo != "" && !validSSOEndpoint(doc.UserInfo) {
			writeManagementError(w, 502, "invalid_oidc_document")
			return
		}
		if doc.Issuer != issuer {
			writeManagementError(w, 422, "oidc_issuer_mismatch")
			return
		}
		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(doc)
	})
}

// Resolve once, then dial the checked address directly. TLS still verifies the original hostname.
func dialPublic(ctx context.Context, network, address string) (net.Conn, error) {
	host, port, err := net.SplitHostPort(address)
	if err != nil || port != "443" {
		return nil, errors.New("invalid discovery destination")
	}
	ips, err := net.DefaultResolver.LookupNetIP(ctx, "ip", host)
	if err != nil {
		return nil, err
	}
	var d net.Dialer
	for _, ip := range ips {
		ip = ip.Unmap()
		if !publicIP(ip) {
			continue
		}
		conn, err := d.DialContext(ctx, network, net.JoinHostPort(ip.String(), port))
		if err == nil {
			return conn, nil
		}
	}
	return nil, errors.New("unavailable discovery destination")
}

func publicIP(ip netip.Addr) bool {
	if !ip.IsGlobalUnicast() || ip.IsPrivate() || ip.Zone() != "" {
		return false
	}
	if ip.Is6() && !netip.MustParsePrefix("2000::/3").Contains(ip) {
		return false
	}
	for _, cidr := range []string{"0.0.0.0/8", "100.64.0.0/10", "168.63.129.16/32", "169.254.0.0/16", "192.0.0.0/24", "192.0.2.0/24", "198.18.0.0/15", "198.51.100.0/24", "203.0.113.0/24", "240.0.0.0/4", "2001::/23", "2001:db8::/32", "2002::/16"} {
		if netip.MustParsePrefix(cidr).Contains(ip) {
			return false
		}
	}
	return true
}
