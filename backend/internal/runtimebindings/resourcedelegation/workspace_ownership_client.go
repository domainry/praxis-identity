package resourcedelegation

import (
	"bytes"
	"context"
	"crypto/tls"
	"crypto/x509"
	"encoding/json"
	"errors"
	"io"
	"net"
	"net/http"
	"net/netip"
	"net/url"
	"strconv"
	"strings"
	"time"

	identity "github.com/domainry/praxis-identity-sdk/serviceidentity"
	domain "github.com/domainry/praxis-identity/internal/domain/resourcedelegation"
	handlers "github.com/domainry/praxis-identity/internal/handlers/resourcedelegation"
	"github.com/domainry/praxis-identity/internal/runtimebindings/resourcedelegation/netpolicy"
	keymaterial "github.com/domainry/praxis-identity/internal/runtimebindings/runtimeidentity/keymaterial"
)

const (
	controlAudience                        = "praxis-control"
	workspaceOwnershipPath                 = "/api/control-service/v1/resource-delegations/workspace-ownership/verify"
	maximumWorkspaceOwnershipResponseBytes = int64(4 << 10)
)

var workspaceOwnershipGrant = identity.Grant{Resource: "resource_delegation_workspace", Action: "verify"}

type WorkspaceOwnershipTokenProvider interface {
	WorkspaceOwnershipToken(context.Context, string) (string, error)
}

type WorkloadTokenProvider struct {
	client *identity.Client
}

func NewWorkloadTokenProvider(client *identity.Client) (*WorkloadTokenProvider, error) {
	if client == nil {
		return nil, errors.New("Workspace ownership Workload token client is required")
	}
	return &WorkloadTokenProvider{client: client}, nil
}

func (provider *WorkloadTokenProvider) WorkspaceOwnershipToken(ctx context.Context, tenantID string) (string, error) {
	if provider == nil || provider.client == nil || ctx == nil || !domain.ValidIdentifier(tenantID) {
		return "", domain.ErrInvalid
	}
	token, err := provider.client.Token(ctx, strings.TrimSpace(tenantID), controlAudience, []identity.Grant{workspaceOwnershipGrant})
	if err != nil {
		return "", errors.New("Workspace ownership service identity is unavailable")
	}
	bearer := token.Bearer()
	if bearer == "" || bearer != strings.TrimSpace(bearer) || len(bearer) > 16<<10 || strings.ContainsAny(bearer, " \t\r\n") {
		return "", errors.New("Workspace ownership service identity is unavailable")
	}
	return bearer, nil
}

type WorkspaceOwnershipClient struct {
	endpoint *url.URL
	tokens   WorkspaceOwnershipTokenProvider
	http     *http.Client
}

func NewWorkspaceOwnershipClient(
	endpoint string,
	development bool,
	developmentHost string,
	caFile string,
	tokens WorkspaceOwnershipTokenProvider,
) (*WorkspaceOwnershipClient, error) {
	parsed, err := validateWorkspaceOwnershipEndpoint(endpoint, development, developmentHost)
	if err != nil || tokens == nil {
		return nil, errors.New("Workspace ownership client configuration is invalid")
	}
	var roots *x509.CertPool
	if caFile != "" {
		if parsed.Scheme != "https" {
			return nil, errors.New("Workspace ownership CA requires HTTPS")
		}
		certificates, err := keymaterial.Read(caFile, keymaterial.Policy{Label: "Control public CA", Maximum: 64 << 10})
		if err != nil {
			return nil, err
		}
		roots = x509.NewCertPool()
		if !roots.AppendCertsFromPEM(certificates) {
			return nil, errors.New("Control public CA contains no PEM certificates")
		}
	}
	return &WorkspaceOwnershipClient{
		endpoint: parsed,
		tokens:   tokens,
		http:     hardenedWorkspaceOwnershipHTTPClient(parsed, development, developmentHost, roots),
	}, nil
}

func (client *WorkspaceOwnershipClient) ValidateWorkspaceOwnership(
	ctx context.Context,
	input handlers.ValidateWorkspaceOwnershipInput,
) error {
	input.TenantID = strings.TrimSpace(input.TenantID)
	input.UserID = strings.TrimSpace(input.UserID)
	input.WorkspaceID = strings.TrimSpace(input.WorkspaceID)
	if client == nil || client.endpoint == nil || client.tokens == nil || client.http == nil || ctx == nil ||
		!domain.ValidIdentifier(input.TenantID) || !domain.ValidIdentifier(input.UserID) || !domain.ValidIdentifier(input.WorkspaceID) {
		return domain.ErrInvalid
	}
	bearer, err := client.tokens.WorkspaceOwnershipToken(ctx, input.TenantID)
	if err != nil {
		return err
	}
	body, err := json.Marshal(struct {
		UserID      string `json:"user_id"`
		WorkspaceID string `json:"workspace_id"`
	}{UserID: input.UserID, WorkspaceID: input.WorkspaceID})
	if err != nil {
		return errors.New("Workspace ownership request is unavailable")
	}
	request, err := http.NewRequestWithContext(ctx, http.MethodPost, client.endpoint.String()+workspaceOwnershipPath, bytes.NewReader(body))
	if err != nil {
		return errors.New("Workspace ownership request is unavailable")
	}
	request.Header.Set("Authorization", "Bearer "+bearer)
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Accept", "application/json")
	response, err := client.http.Do(request)
	request.Header.Del("Authorization")
	if err != nil {
		return errors.New("Workspace ownership service is unavailable")
	}
	defer response.Body.Close()
	if response.StatusCode == http.StatusNoContent {
		content, err := io.ReadAll(io.LimitReader(response.Body, 1))
		if err != nil || len(content) != 0 || response.ContentLength > 0 {
			return errors.New("Workspace ownership response is invalid")
		}
		return nil
	}
	_, _ = io.CopyN(io.Discard, response.Body, maximumWorkspaceOwnershipResponseBytes)
	if response.StatusCode == http.StatusBadRequest || response.StatusCode == http.StatusUnauthorized || response.StatusCode == http.StatusForbidden {
		return domain.ErrForbidden
	}
	return errors.New("Workspace ownership service is unavailable")
}

func validateWorkspaceOwnershipEndpoint(raw string, development bool, developmentHost string) (*url.URL, error) {
	endpoint, err := url.Parse(strings.TrimSpace(raw))
	if err != nil || endpoint.Host == "" || endpoint.User != nil || endpoint.RawQuery != "" || endpoint.Fragment != "" ||
		endpoint.RawPath != "" || endpoint.Path != "" && endpoint.Path != "/" {
		return nil, errors.New("Workspace ownership endpoint is invalid")
	}
	host := strings.ToLower(strings.TrimSuffix(endpoint.Hostname(), "."))
	developmentHost = normalizeDevelopmentHost(developmentHost)
	loopback := host == "localhost" || host == "127.0.0.1" || host == "::1"
	developmentHTTP := development && strings.EqualFold(endpoint.Scheme, "http") && (loopback || developmentHost != "" && host == developmentHost)
	if host == "" || !strings.EqualFold(endpoint.Scheme, "https") && !developmentHTTP || loopback && !development {
		return nil, errors.New("Workspace ownership endpoint must use HTTPS")
	}
	if address, parseErr := netip.ParseAddr(host); parseErr == nil && !allowedWorkspaceOwnershipAddress(address, development, host, developmentHost != "" && host == developmentHost) {
		return nil, errors.New("Workspace ownership endpoint address is forbidden")
	}
	port := endpoint.Port()
	if port == "" {
		if strings.EqualFold(endpoint.Scheme, "https") {
			port = "443"
		} else {
			port = "80"
		}
	}
	parsedPort, portErr := strconv.ParseUint(port, 10, 16)
	if portErr != nil || parsedPort == 0 {
		return nil, errors.New("Workspace ownership endpoint port is invalid")
	}
	endpoint.Scheme = strings.ToLower(endpoint.Scheme)
	endpoint.Host = net.JoinHostPort(host, port)
	endpoint.Path = ""
	return endpoint, nil
}

func hardenedWorkspaceOwnershipHTTPClient(endpoint *url.URL, development bool, developmentHost string, roots *x509.CertPool) *http.Client {
	host, port := endpoint.Hostname(), endpoint.Port()
	developmentServiceHost := development && normalizeDevelopmentHost(developmentHost) == host
	dialer := &net.Dialer{Timeout: 5 * time.Second, KeepAlive: 30 * time.Second}
	transport := &http.Transport{
		Proxy: nil,
		DialContext: func(ctx context.Context, network, address string) (net.Conn, error) {
			if network != "tcp" && network != "tcp4" && network != "tcp6" {
				return nil, errors.New("Workspace ownership transport network is forbidden")
			}
			addressHost, addressPort, err := net.SplitHostPort(address)
			if err != nil || !strings.EqualFold(strings.TrimSuffix(addressHost, "."), host) || addressPort != port {
				return nil, errors.New("Workspace ownership transport destination changed")
			}
			addresses, err := resolveWorkspaceOwnershipAddresses(ctx, host)
			if err != nil || len(addresses) == 0 {
				return nil, errors.New("Workspace ownership endpoint resolution failed")
			}
			for _, resolved := range addresses {
				if !allowedWorkspaceOwnershipAddress(resolved, development, host, developmentServiceHost) {
					return nil, errors.New("Workspace ownership endpoint has a forbidden address")
				}
			}
			for _, resolved := range addresses {
				connection, dialErr := dialer.DialContext(ctx, network, net.JoinHostPort(resolved.String(), port))
				if dialErr == nil {
					return connection, nil
				}
			}
			return nil, errors.New("Workspace ownership endpoint is unavailable")
		},
		DisableCompression:    true,
		ForceAttemptHTTP2:     true,
		MaxIdleConns:          16,
		MaxIdleConnsPerHost:   8,
		IdleConnTimeout:       30 * time.Second,
		TLSHandshakeTimeout:   5 * time.Second,
		ResponseHeaderTimeout: 5 * time.Second,
		TLSClientConfig:       &tls.Config{MinVersion: tls.VersionTLS13, RootCAs: roots},
	}
	return &http.Client{
		Transport: transport,
		Timeout:   5 * time.Second,
		CheckRedirect: func(*http.Request, []*http.Request) error {
			return errors.New("Workspace ownership redirects are forbidden")
		},
	}
}

func resolveWorkspaceOwnershipAddresses(ctx context.Context, host string) ([]netip.Addr, error) {
	if address, err := netip.ParseAddr(host); err == nil {
		return []netip.Addr{address.Unmap()}, nil
	}
	addresses, err := net.DefaultResolver.LookupNetIP(ctx, "ip", host)
	if err != nil {
		return nil, err
	}
	result := make([]netip.Addr, 0, len(addresses))
	for _, address := range addresses {
		result = append(result, address.Unmap())
	}
	return result, nil
}

func allowedWorkspaceOwnershipAddress(address netip.Addr, development bool, host string, developmentServiceHost bool) bool {
	address = address.Unmap()
	if netpolicy.IsAlwaysForbidden(address) {
		return false
	}
	if address.IsLoopback() {
		return development && (host == "localhost" || host == "127.0.0.1" || host == "::1")
	}
	if developmentServiceHost {
		return address.IsPrivate()
	}
	return true
}

func normalizeDevelopmentHost(value string) string {
	value = strings.ToLower(strings.TrimSuffix(strings.TrimSpace(value), "."))
	if value == "" || len(value) > 253 || net.ParseIP(value) != nil || value == "localhost" {
		return ""
	}
	for _, label := range strings.Split(value, ".") {
		if label == "" || len(label) > 63 || label[0] == '-' || label[len(label)-1] == '-' {
			return ""
		}
		for _, character := range label {
			if character >= 'a' && character <= 'z' || character >= '0' && character <= '9' || character == '-' {
				continue
			}
			return ""
		}
	}
	return value
}

var _ WorkspaceOwnershipVerifier = (*WorkspaceOwnershipClient)(nil)
