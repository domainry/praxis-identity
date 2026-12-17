package identitymodule

import (
	"crypto/sha256"
	"crypto/x509"
	"encoding/base64"
	"encoding/json"
	"encoding/pem"
	"encoding/xml"
	"fmt"
	"io"
	"net/http"
	"slices"
	"strings"
	"time"
)

const SAMLMetadataPath = SSOManagementBasePath + "/saml/metadata"
const metadataNS = "urn:oasis:names:tc:SAML:2.0:metadata"
const redirectBinding = "urn:oasis:names:tc:SAML:2.0:bindings:HTTP-Redirect"
const postBinding = "urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST"

type samlDocument struct {
	EntityID  string         `xml:"entityID,attr"`
	Entities  []samlDocument `xml:"urn:oasis:names:tc:SAML:2.0:metadata EntityDescriptor"`
	Groups    []samlDocument `xml:"urn:oasis:names:tc:SAML:2.0:metadata EntitiesDescriptor"`
	Providers []struct {
		Services []struct {
			Binding  string `xml:"Binding,attr"`
			Location string `xml:"Location,attr"`
		} `xml:"urn:oasis:names:tc:SAML:2.0:metadata SingleSignOnService"`
		Keys []struct {
			Use   string `xml:"use,attr"`
			Infos []struct {
				Data []struct {
					Certificates []string `xml:"http://www.w3.org/2000/09/xmldsig# X509Certificate"`
				} `xml:"http://www.w3.org/2000/09/xmldsig# X509Data"`
			} `xml:"http://www.w3.org/2000/09/xmldsig# KeyInfo"`
		} `xml:"urn:oasis:names:tc:SAML:2.0:metadata KeyDescriptor"`
	} `xml:"urn:oasis:names:tc:SAML:2.0:metadata IDPSSODescriptor"`
}
type samlPreview struct {
	Entity       string            `json:"entity"`
	Redirect     []string          `json:"redirect"`
	Post         []string          `json:"post"`
	Certificates []samlCertificate `json:"certificates"`
	Issues       []string          `json:"issues"`
}
type samlCertificate struct {
	PEM     string `json:"pem"`
	SHA256  string `json:"sha256"`
	Expires string `json:"expires"`
}

func (p *samlPreview) issue(key string) {
	if !slices.Contains(p.Issues, key) {
		p.Issues = append(p.Issues, key)
	}
}
func SAMLMetadata(origins []string) http.Handler {
	trusted := trustedManagementOrigins(origins)
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-store")
		if r.Method != http.MethodPost {
			w.Header().Set("Allow", "POST")
			writeMethodNotAllowed(w, r)
			return
		}
		if r.URL.RawPath != "" || r.URL.RawQuery != "" {
			writeNotFound(w, r)
			return
		}
		if !validateEnterpriseWriteBoundary(w, r, trusted) {
			return
		}
		var input struct {
			XML string `json:"xml"`
		}
		if !decodeManagementJSON(w, r, 1<<20, "invalid_saml_metadata", &input) {
			return
		}
		preview := parseSAMLMetadata(input.XML, time.Now().UTC())
		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(preview)
	})
}

// Reject directives and ambiguous trees before unmarshalling the IdP fields.
func metadataRoot(raw string) string {
	decoder := xml.NewDecoder(strings.NewReader(raw))
	depth, root := 0, ""
	for {
		token, err := decoder.Token()
		if err == io.EOF && depth == 0 {
			return root
		}
		if err != nil {
			return ""
		}
		switch t := token.(type) {
		case xml.StartElement:
			if depth == 0 {
				if root != "" || t.Name.Space != metadataNS || (t.Name.Local != "EntityDescriptor" && t.Name.Local != "EntitiesDescriptor") {
					return ""
				}
				root = t.Name.Local
			}
			depth++
			if depth > 32 {
				return ""
			}
			attrs := map[xml.Name]bool{}
			for _, a := range t.Attr {
				if attrs[a.Name] {
					return ""
				}
				attrs[a.Name] = true
			}
		case xml.EndElement:
			depth--
		case xml.Directive:
			return ""
		case xml.CharData:
			if depth == 0 && strings.TrimSpace(string(t)) != "" {
				return ""
			}
		}
	}
}

func parseSAMLMetadata(raw string, now time.Time) samlPreview {
	p := samlPreview{Redirect: []string{}, Post: []string{}, Issues: []string{}, Certificates: []samlCertificate{}}
	if len(raw) > 512<<10 {
		p.issue("size")
		return p
	}
	raw = strings.TrimPrefix(strings.TrimSpace(raw), "\ufeff")
	var doc samlDocument
	root := metadataRoot(raw)
	if root == "" || xml.Unmarshal([]byte(raw), &doc) != nil {
		p.issue("xml")
		return p
	}
	if root == "EntitiesDescriptor" {
		var ids []samlDocument
		var collect func(samlDocument)
		collect = func(group samlDocument) {
			for _, item := range group.Entities {
				if len(item.Providers) > 0 {
					ids = append(ids, item)
				}
			}
			for _, sub := range group.Groups {
				collect(sub)
			}
		}
		collect(doc)
		if len(ids) > 1 {
			p.issue("multiple")
			return p
		}
		if len(ids) == 0 {
			p.issue("idp")
			return p
		}
		doc = ids[0]
	}
	if len(doc.Providers) == 0 {
		p.issue("idp")
		return p
	}
	p.Entity = strings.TrimSpace(doc.EntityID)
	if !validSSOIssuer(p.Entity) {
		p.issue("entity")
	}
	seen := map[string]bool{}
	current := false
	var bundle strings.Builder
	for _, provider := range doc.Providers {
		for _, svc := range provider.Services {
			if !validSSOEndpoint(svc.Location) {
				continue
			}
			switch svc.Binding {
			case redirectBinding:
				if !slices.Contains(p.Redirect, svc.Location) && len(p.Redirect) < 16 {
					p.Redirect = append(p.Redirect, svc.Location)
				}
			case postBinding:
				if !slices.Contains(p.Post, svc.Location) && len(p.Post) < 16 {
					p.Post = append(p.Post, svc.Location)
				}
			}
		}
		for _, key := range provider.Keys {
			if key.Use != "" && key.Use != "signing" {
				continue
			}
			for _, info := range key.Infos {
				for _, data := range info.Data {
					for _, encoded := range data.Certificates {
						raw, err := base64.StdEncoding.DecodeString(strings.Join(strings.Fields(encoded), ""))
						if err != nil || len(raw) > 48<<10 {
							p.issue("invalid_certificate")
							continue
						}
						cert, err := x509.ParseCertificate(raw)
						if err != nil {
							p.issue("invalid_certificate")
							continue
						}
						fingerprint := fmt.Sprintf("%X", sha256.Sum256(raw))
						if seen[fingerprint] {
							continue
						}
						seen[fingerprint] = true
						if len(seen) > 4 {
							p.issue("limit")
							continue
						}
						text := string(pem.EncodeToMemory(&pem.Block{Type: "CERTIFICATE", Bytes: raw}))
						bundle.WriteString(text)
						if bundle.Len() > 64<<10 {
							p.issue("limit")
							continue
						}
						if !now.Before(cert.NotBefore) && now.Before(cert.NotAfter) {
							current = true
						}
						p.Certificates = append(p.Certificates, samlCertificate{text, fingerprint, cert.NotAfter.UTC().Format(time.RFC3339)})
					}
				}
			}
		}
	}
	if len(p.Redirect) == 0 {
		if len(p.Post) > 0 {
			p.issue("post_only")
		} else {
			p.issue("redirect")
		}
	}
	if len(p.Certificates) == 0 {
		p.issue("certificate")
	} else if !current {
		p.issue("expired")
	}
	return p
}
