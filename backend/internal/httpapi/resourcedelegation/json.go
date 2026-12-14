package resourcedelegation

import (
	"encoding/json"
	"net/http"

	"github.com/domainry/domainry-foundation/httpresponse"
)

func writeJSON(response http.ResponseWriter, status int, value any) {
	response.Header().Set("Content-Type", "application/json")
	response.Header().Set("Cache-Control", "no-store")
	response.WriteHeader(status)
	_ = json.NewEncoder(response).Encode(value)
}

func writeError(response http.ResponseWriter, status int, code string) {
	response.Header().Set("Cache-Control", "no-store")
	httpresponse.WriteJSON(response, status, struct {
		Error string `json:"error"`
	}{Error: code})
}
