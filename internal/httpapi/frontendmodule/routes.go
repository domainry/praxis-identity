package frontendmodule

import (
	"bytes"
	"crypto/sha256"
	"crypto/subtle"
	"embed"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"errors"
	"net/http"
	"strconv"
	"strings"
)

const (
	ModuleBasePath = "/praxis/modules/praxis-identity/0.8.0"
	manifestPath   = ModuleBasePath + "/module.json"
	assetName      = "praxis-identity-module.v0.8.0.js"
	assetPath      = ModuleBasePath + "/" + assetName
)

//go:embed assets/module.json assets/praxis-identity-module.v0.8.0.js
var distribution embed.FS

type descriptor struct {
	Schema                string            `json:"schema"`
	ModuleKey             string            `json:"module_key"`
	OwnerService          string            `json:"owner_service"`
	Version               string            `json:"version"`
	ShellContractVersion  string            `json:"shell_contract_version"`
	FrontendEntry         string            `json:"frontend_entry"`
	ContentDigestSHA256   string            `json:"content_digest_sha256"`
	Integrity             string            `json:"integrity"`
	Routes                []descriptorRoute `json:"routes"`
	Navigation            []navigationItem  `json:"navigation"`
	APIBindings           []apiBinding      `json:"api_bindings"`
	Locales               []string          `json:"locales"`
	MinimumConsoleVersion string            `json:"minimum_console_version"`
}

type descriptorRoute struct {
	Path                 string   `json:"path"`
	Export               string   `json:"export"`
	RequiredCapabilities []string `json:"required_capabilities"`
}

type navigationItem struct {
	Group                string            `json:"group"`
	Key                  string            `json:"key"`
	Route                string            `json:"route"`
	Icon                 string            `json:"icon"`
	Labels               map[string]string `json:"labels"`
	RequiredCapabilities []string          `json:"required_capabilities"`
}

type apiBinding struct {
	Audience           string   `json:"audience"`
	PathPrefixes       []string `json:"path_prefixes"`
	Methods            []string `json:"methods"`
	BrowserSessionPath string   `json:"browser_session_path"`
}

type routes struct {
	manifest []byte
	asset    []byte
	etag     string
}

func NewRoutes() (http.Handler, error) {
	manifest, err := distribution.ReadFile("assets/module.json")
	if err != nil {
		return nil, errors.New("read embedded Praxis Identity frontend descriptor")
	}
	asset, err := distribution.ReadFile("assets/" + assetName)
	if err != nil {
		return nil, errors.New("read embedded Praxis Identity frontend module")
	}
	return newRoutes(manifest, asset)
}

func newRoutes(manifest, asset []byte) (http.Handler, error) {
	if len(manifest) == 0 || len(manifest) > 32<<10 || len(asset) == 0 || len(asset) > 4<<20 {
		return nil, errors.New("Praxis Identity frontend distribution size is invalid")
	}
	decoder := json.NewDecoder(bytes.NewReader(manifest))
	decoder.DisallowUnknownFields()
	var value descriptor
	if err := decoder.Decode(&value); err != nil {
		return nil, errors.New("decode Praxis Identity frontend descriptor")
	}
	if decoder.Decode(&struct{}{}) == nil {
		return nil, errors.New("Praxis Identity frontend descriptor has trailing JSON")
	}
	if err := validateDescriptor(value, asset); err != nil {
		return nil, err
	}
	return &routes{
		manifest: bytes.Clone(manifest),
		asset:    bytes.Clone(asset),
		etag:     `"sha256-` + value.ContentDigestSHA256 + `"`,
	}, nil
}

func validateDescriptor(value descriptor, asset []byte) error {
	readCapability := []string{"praxis_service_workload_key.read"}
	organizationReadCapability := []string{"identity.organization_units.list"}
	memberReadCapability := []string{"identity.users.search"}
	roleReadCapability := []string{"identity.roles.search"}
	serviceAccountReadCapability := []string{"identity.users.search"}
	ssoReadCapability := []string{"auth.providers.manage_list"}
	accessPolicyReadCapability := []string{"identity.access_reviews.list"}
	if value.Schema != "praxis-console-source-module-v1" || value.ModuleKey != "praxis-identity" || value.OwnerService != "praxis-identity" ||
		value.Version != "0.8.0" || value.ShellContractVersion != "praxis-console-shell-v1" || value.FrontendEntry != assetPath ||
		value.MinimumConsoleVersion != "0.1.0" || len(value.Routes) != 7 || value.Routes[0].Path != "/identity/workload-keys" ||
		value.Routes[0].Export != "mountPraxisIdentityModule" || !exactStrings(value.Routes[0].RequiredCapabilities, readCapability) ||
		value.Routes[1].Path != "/organizations" || value.Routes[1].Export != "mountPraxisIdentityOrganizationsModule" ||
		!exactStrings(value.Routes[1].RequiredCapabilities, organizationReadCapability) ||
		value.Routes[2].Path != "/members" || value.Routes[2].Export != "mountPraxisIdentityMembersModule" ||
		!exactStrings(value.Routes[2].RequiredCapabilities, memberReadCapability) ||
		value.Routes[3].Path != "/roles" || value.Routes[3].Export != "mountPraxisIdentityRolesModule" ||
		!exactStrings(value.Routes[3].RequiredCapabilities, roleReadCapability) ||
		value.Routes[4].Path != "/service-accounts" || value.Routes[4].Export != "mountPraxisIdentityServiceAccountsModule" ||
		!exactStrings(value.Routes[4].RequiredCapabilities, serviceAccountReadCapability) ||
		value.Routes[5].Path != "/sso" || value.Routes[5].Export != "mountPraxisIdentitySSOModule" ||
		!exactStrings(value.Routes[5].RequiredCapabilities, ssoReadCapability) ||
		value.Routes[6].Path != "/access-policies" || value.Routes[6].Export != "mountPraxisIdentityAccessPoliciesModule" ||
		!exactStrings(value.Routes[6].RequiredCapabilities, accessPolicyReadCapability) || len(value.Navigation) != 7 ||
		value.Navigation[0].Group != "identity" || value.Navigation[0].Key != "workload-keys" ||
		value.Navigation[0].Route != "/identity/workload-keys" || value.Navigation[0].Icon != "key-round" ||
		!exactLabels(value.Navigation[0].Labels, map[string]string{"en-US": "Workload keys", "zh-CN": "工作负载密钥", "ja-JP": "ワークロードキー"}) ||
		!exactStrings(value.Navigation[0].RequiredCapabilities, readCapability) || value.Navigation[1].Group != "identity" ||
		value.Navigation[1].Key != "organizations" || value.Navigation[1].Route != "/organizations" || value.Navigation[1].Icon != "network" ||
		!exactLabels(value.Navigation[1].Labels, map[string]string{"en-US": "Organizations", "zh-CN": "组织管理", "ja-JP": "組織管理"}) ||
		!exactStrings(value.Navigation[1].RequiredCapabilities, organizationReadCapability) || value.Navigation[2].Group != "identity" ||
		value.Navigation[2].Key != "members" || value.Navigation[2].Route != "/members" || value.Navigation[2].Icon != "users" ||
		!exactLabels(value.Navigation[2].Labels, map[string]string{"en-US": "Members", "zh-CN": "成员管理", "ja-JP": "メンバー管理"}) ||
		!exactStrings(value.Navigation[2].RequiredCapabilities, memberReadCapability) || value.Navigation[3].Group != "identity" ||
		value.Navigation[3].Key != "roles" || value.Navigation[3].Route != "/roles" || value.Navigation[3].Icon != "shield-check" ||
		!exactLabels(value.Navigation[3].Labels, map[string]string{"en-US": "Roles", "zh-CN": "角色权限", "ja-JP": "ロールと権限"}) ||
		!exactStrings(value.Navigation[3].RequiredCapabilities, roleReadCapability) || value.Navigation[4].Group != "identity" ||
		value.Navigation[4].Key != "service-accounts" || value.Navigation[4].Route != "/service-accounts" || value.Navigation[4].Icon != "bot" ||
		!exactLabels(value.Navigation[4].Labels, map[string]string{"en-US": "Service accounts", "zh-CN": "服务账号", "ja-JP": "サービスアカウント"}) ||
		!exactStrings(value.Navigation[4].RequiredCapabilities, serviceAccountReadCapability) || value.Navigation[5].Group != "identity" ||
		value.Navigation[5].Key != "sso" || value.Navigation[5].Route != "/sso" || value.Navigation[5].Icon != "fingerprint" ||
		!exactLabels(value.Navigation[5].Labels, map[string]string{"en-US": "Single sign-on", "zh-CN": "单点登录", "ja-JP": "シングルサインオン"}) ||
		!exactStrings(value.Navigation[5].RequiredCapabilities, ssoReadCapability) || value.Navigation[6].Group != "security" ||
		value.Navigation[6].Key != "access-policies" || value.Navigation[6].Route != "/access-policies" || value.Navigation[6].Icon != "lock-keyhole" ||
		!exactLabels(value.Navigation[6].Labels, map[string]string{"en-US": "Access governance", "zh-CN": "访问治理", "ja-JP": "アクセスガバナンス"}) ||
		!exactStrings(value.Navigation[6].RequiredCapabilities, accessPolicyReadCapability) ||
		len(value.APIBindings) != 1 || value.APIBindings[0].Audience != "praxis-identity" ||
		!exactStrings(value.APIBindings[0].PathPrefixes, []string{"/praxis/management/"}) ||
		!exactStrings(value.APIBindings[0].Methods, []string{"GET", "POST", "PATCH", "PUT", "DELETE"}) || value.APIBindings[0].BrowserSessionPath != "/api/identity/v1/auth" ||
		!exactStrings(value.Locales, []string{"en-US", "zh-CN", "ja-JP"}) {
		return errors.New("Praxis Identity frontend descriptor contract is invalid")
	}
	digest := sha256.Sum256(asset)
	declared, err := hex.DecodeString(value.ContentDigestSHA256)
	if err != nil || len(declared) != sha256.Size || subtle.ConstantTimeCompare(declared, digest[:]) != 1 {
		return errors.New("Praxis Identity frontend digest does not match embedded module")
	}
	integrityPrefix := "sha256-"
	if !strings.HasPrefix(value.Integrity, integrityPrefix) {
		return errors.New("Praxis Identity frontend integrity is invalid")
	}
	declaredIntegrity, err := base64.StdEncoding.DecodeString(strings.TrimPrefix(value.Integrity, integrityPrefix))
	if err != nil || len(declaredIntegrity) != sha256.Size || subtle.ConstantTimeCompare(declaredIntegrity, digest[:]) != 1 {
		return errors.New("Praxis Identity frontend integrity does not match embedded module")
	}
	return nil
}

func exactLabels(actual, expected map[string]string) bool {
	if len(actual) != len(expected) {
		return false
	}
	for locale, label := range expected {
		if actual[locale] != label {
			return false
		}
	}
	return true
}

func exactStrings(actual, expected []string) bool {
	if len(actual) != len(expected) {
		return false
	}
	for index := range expected {
		if actual[index] != expected[index] {
			return false
		}
	}
	return true
}

func (handler *routes) ServeHTTP(response http.ResponseWriter, request *http.Request) {
	setSecurityHeaders(response.Header())
	if request.URL.RawQuery != "" || request.URL.Fragment != "" {
		http.Error(response, http.StatusText(http.StatusBadRequest), http.StatusBadRequest)
		return
	}
	if request.Method != http.MethodGet && request.Method != http.MethodHead {
		response.Header().Set("Allow", "GET, HEAD")
		http.Error(response, http.StatusText(http.StatusMethodNotAllowed), http.StatusMethodNotAllowed)
		return
	}
	switch request.URL.Path {
	case manifestPath:
		response.Header().Set("Cache-Control", "no-store")
		response.Header().Set("Content-Type", "application/json")
		handler.write(response, request, handler.manifest)
	case assetPath:
		response.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
		response.Header().Set("Content-Type", "text/javascript; charset=utf-8")
		response.Header().Set("ETag", handler.etag)
		if request.Header.Get("If-None-Match") == handler.etag {
			response.WriteHeader(http.StatusNotModified)
			return
		}
		handler.write(response, request, handler.asset)
	default:
		http.NotFound(response, request)
	}
}

func (handler *routes) write(response http.ResponseWriter, request *http.Request, content []byte) {
	response.Header().Set("Content-Length", strconv.Itoa(len(content)))
	response.WriteHeader(http.StatusOK)
	if request.Method == http.MethodHead {
		return
	}
	_, _ = response.Write(content)
}

func setSecurityHeaders(header http.Header) {
	header.Set("Content-Security-Policy", "default-src 'none'; base-uri 'none'; frame-ancestors 'none'")
	header.Set("Cross-Origin-Resource-Policy", "same-origin")
	header.Set("Referrer-Policy", "no-referrer")
	header.Set("X-Content-Type-Options", "nosniff")
	header.Set("X-Frame-Options", "DENY")
	header.Set("X-Robots-Tag", "noindex, nofollow")
}
