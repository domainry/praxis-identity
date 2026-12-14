package composition

import (
	"context"
	cryptorand "crypto/rand"
	"encoding/hex"
	"net/http"
	"strings"

	"github.com/domainry/domainry-foundation/telemetry"
)

const (
	traceparentHeaderName = "Traceparent"
	tracestateHeaderName  = "Tracestate"
	maxTracestateBytes    = 512
)

type traceparentContextKey struct{}
type tracestateContextKey struct{}
type traceparentAppliedKey struct{}

type parsedTraceparent struct {
	TraceID string
	SpanID  string
	Flags   string
}

func parseW3CTraceparent(raw string) (parsedTraceparent, bool) {
	raw = strings.TrimSpace(raw)
	if len(raw) != 55 || raw[0] != '0' || raw[1] != '0' || raw[2] != '-' || raw[35] != '-' || raw[52] != '-' {
		return parsedTraceparent{}, false
	}
	traceID := raw[3:35]
	spanID := raw[36:52]
	flags := raw[53:55]
	if !isLowerHexNonZero(traceID) || !isLowerHexNonZero(spanID) || !isLowerHex(flags) {
		return parsedTraceparent{}, false
	}
	return parsedTraceparent{TraceID: traceID, SpanID: spanID, Flags: flags}, true
}

func isLowerHex(value string) bool {
	if value == "" {
		return false
	}
	for i := 0; i < len(value); i++ {
		c := value[i]
		if !((c >= '0' && c <= '9') || (c >= 'a' && c <= 'f')) {
			return false
		}
	}
	return true
}

func isLowerHexNonZero(value string) bool {
	if !isLowerHex(value) {
		return false
	}
	for i := 0; i < len(value); i++ {
		if value[i] != '0' {
			return true
		}
	}
	return false
}

func randomHexBytes(size int, avoid string) string {
	buf := make([]byte, size)
	for {
		_, _ = cryptorand.Read(buf)
		encoded := hex.EncodeToString(buf)
		if isLowerHexNonZero(encoded) && encoded != avoid {
			return encoded
		}
	}
}

func sanitizeTracestate(values []string) string {
	if len(values) == 0 {
		return ""
	}
	parts := make([]string, 0, len(values))
	for _, value := range values {
		trimmed := strings.TrimSpace(value)
		if trimmed == "" {
			continue
		}
		if strings.ContainsAny(trimmed, "\r\n\x00") {
			return ""
		}
		parts = append(parts, trimmed)
	}
	joined := strings.Join(parts, ",")
	if len(joined) > maxTracestateBytes {
		return ""
	}
	return joined
}

func traceparentFromContext(ctx context.Context) string {
	if ctx == nil {
		return ""
	}
	if value, ok := ctx.Value(traceparentContextKey{}).(string); ok {
		if _, valid := parseW3CTraceparent(value); valid {
			return value
		}
	}
	return ""
}

func tracestateFromContext(ctx context.Context) string {
	if ctx == nil {
		return ""
	}
	value, _ := ctx.Value(tracestateContextKey{}).(string)
	return value
}

func wrapW3CTraceparent(next http.Handler) http.Handler {
	if next == nil {
		next = http.NotFoundHandler()
	}
	return http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		if applied, _ := request.Context().Value(traceparentAppliedKey{}).(bool); applied {
			next.ServeHTTP(response, request)
			return
		}
		var traceID, spanID, flags, tracestate string
		if values := request.Header.Values(traceparentHeaderName); len(values) == 1 {
			if parsed, ok := parseW3CTraceparent(values[0]); ok {
				traceID = parsed.TraceID
				spanID = randomHexBytes(8, parsed.SpanID)
				flags = parsed.Flags
				tracestate = sanitizeTracestate(request.Header.Values(tracestateHeaderName))
			}
		}
		if traceID == "" {
			traceID = randomHexBytes(16, "")
			spanID = randomHexBytes(8, "")
			flags = "01"
		}
		childTraceparent := "00-" + traceID + "-" + spanID + "-" + flags

		carrier := http.Header{traceparentHeaderName: []string{childTraceparent}}
		if tracestate != "" {
			carrier.Set(tracestateHeaderName, tracestate)
		}
		ctx := telemetry.ExtractHTTPContext(request.Context(), carrier)
		ctx = context.WithValue(ctx, traceparentContextKey{}, childTraceparent)
		if tracestate != "" {
			ctx = context.WithValue(ctx, tracestateContextKey{}, tracestate)
		}
		ctx = context.WithValue(ctx, traceparentAppliedKey{}, true)

		response.Header().Set(traceparentHeaderName, childTraceparent)
		if tracestate != "" {
			response.Header().Set(tracestateHeaderName, tracestate)
		}
		next.ServeHTTP(response, request.WithContext(ctx))
	})
}
