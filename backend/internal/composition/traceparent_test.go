package composition

import (
	"net/http"
	"net/http/httptest"
	"sync"
	"testing"

	"github.com/domainry/domainry-foundation/requestcontext"
	"github.com/domainry/domainry-foundation/telemetry"
)

func TestW3CTraceparentMiddlewarePreservesValidTraceIDAndIgnoresSpoofedRequestID(t *testing.T) {
	const (
		incomingTraceID    = "4bf92f3577b34da6a3ce929d0e0e4736"
		incomingParentSpan = "00f067aa0ba902b7"
		incomingHeader     = "00-" + incomingTraceID + "-" + incomingParentSpan + "-01"
		incomingTracestate = "vendor1=opaque1,vendor2=opaque2"
		spoofedRequestID   = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
	)

	var (
		ctxTraceparent string
		ctxTracestate  string
		ctxTraceID     string
		ctxSpanID      string
		outboundHeader = http.Header{}
	)
	handler := wrapW3CTraceparent(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		ctxTraceparent = traceparentFromContext(r.Context())
		ctxTracestate = tracestateFromContext(r.Context())
		ctxTraceID = requestcontext.TraceID(r.Context())
		ctxSpanID = requestcontext.SpanID(r.Context())
		telemetry.InjectHTTPContext(r.Context(), outboundHeader)
		w.WriteHeader(http.StatusOK)
	}))

	req := httptest.NewRequest(http.MethodGet, "/api/identity-management/v1/roles", nil)
	req.Header.Set("traceparent", incomingHeader)
	req.Header.Set("tracestate", incomingTracestate)
	req.Header.Set("X-Request-ID", spoofedRequestID)
	rec := httptest.NewRecorder()
	handler.ServeHTTP(rec, req)

	respTP := rec.Header().Get("Traceparent")
	parsed, ok := parseW3CTraceparent(respTP)
	if !ok {
		t.Fatalf("expected valid response traceparent, got %q", respTP)
	}
	if parsed.TraceID != incomingTraceID {
		t.Fatalf("trace_id=%q, want %q", parsed.TraceID, incomingTraceID)
	}
	if parsed.TraceID == spoofedRequestID {
		t.Fatal("trace_id was derived from spoofed X-Request-ID")
	}
	if parsed.SpanID == incomingParentSpan {
		t.Fatalf("expected fresh child span_id different from parent %q", incomingParentSpan)
	}
	if parsed.Flags != "01" {
		t.Fatalf("flags=%q, want 01", parsed.Flags)
	}
	if ctxTraceparent != respTP || ctxTraceID != incomingTraceID || ctxSpanID != parsed.SpanID {
		t.Fatalf("context mismatch: ctxTP=%q respTP=%q traceID=%q spanID=%q", ctxTraceparent, respTP, ctxTraceID, ctxSpanID)
	}
	if ctxTracestate != incomingTracestate || rec.Header().Get("Tracestate") != incomingTracestate {
		t.Fatalf("tracestate not preserved: ctx=%q resp=%q", ctxTracestate, rec.Header().Get("Tracestate"))
	}
	if outboundHeader.Get("Traceparent") != respTP {
		t.Fatalf("outbound telemetry header=%q, want %q", outboundHeader.Get("Traceparent"), respTP)
	}
}

func TestW3CTraceparentMiddlewareGeneratesFreshTraceOnMissingOrMalformedIgnoringRequestID(t *testing.T) {
	const spoofedRequestID = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"

	cases := []struct {
		name    string
		headers []string
	}{
		{name: "missing", headers: nil},
		{name: "empty", headers: []string{""}},
		{name: "all-zero trace id", headers: []string{"00-00000000000000000000000000000000-00f067aa0ba902b7-01"}},
		{name: "all-zero span id", headers: []string{"00-4bf92f3577b34da6a3ce929d0e0e4736-0000000000000000-01"}},
		{name: "version ff", headers: []string{"ff-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01"}},
		{name: "uppercase hex", headers: []string{"00-4BF92F3577B34DA6A3CE929D0E0E4736-00f067aa0ba902b7-01"}},
		{name: "short", headers: []string{"00-4bf92f35-00f067aa-01"}},
		{name: "multiple conflicting headers", headers: []string{
			"00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01",
			"00-11111111111111111111111111111111-2222222222222222-01",
		}},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			var ctxTraceID, ctxTracestate string
			handler := wrapW3CTraceparent(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				ctxTraceID = requestcontext.TraceID(r.Context())
				ctxTracestate = tracestateFromContext(r.Context())
				w.WriteHeader(http.StatusNoContent)
			}))
			req := httptest.NewRequest(http.MethodGet, "/live", nil)
			for _, value := range tc.headers {
				req.Header.Add("traceparent", value)
			}
			req.Header.Set("tracestate", "untrusted=1")
			req.Header.Set("X-Request-ID", spoofedRequestID)
			rec := httptest.NewRecorder()
			handler.ServeHTTP(rec, req)

			parsed, ok := parseW3CTraceparent(rec.Header().Get("Traceparent"))
			if !ok {
				t.Fatalf("expected valid generated traceparent, got %q", rec.Header().Get("Traceparent"))
			}
			if parsed.TraceID == spoofedRequestID || ctxTraceID == spoofedRequestID {
				t.Fatalf("trace_id illegally derived from X-Request-ID: %q", parsed.TraceID)
			}
			if parsed.TraceID != ctxTraceID {
				t.Fatalf("response trace_id %q != context trace_id %q", parsed.TraceID, ctxTraceID)
			}
			if ctxTracestate != "" || rec.Header().Get("Tracestate") != "" {
				t.Fatalf("untrusted tracestate must not be preserved on invalid/missing traceparent")
			}
		})
	}
}

func TestW3CTraceparentMiddlewareConcurrentRaceSafety(t *testing.T) {
	handler := wrapW3CTraceparent(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if traceparentFromContext(r.Context()) == "" {
			t.Error("missing context traceparent")
		}
		w.WriteHeader(http.StatusOK)
	}))

	const workers = 32
	results := make(chan string, workers)
	var wg sync.WaitGroup
	for range workers {
		wg.Add(1)
		go func() {
			defer wg.Done()
			req := httptest.NewRequest(http.MethodGet, "/ready", nil)
			req.Header.Set("X-Request-ID", "cccccccccccccccccccccccccccccccc")
			rec := httptest.NewRecorder()
			handler.ServeHTTP(rec, req)
			results <- rec.Header().Get("Traceparent")
		}()
	}
	wg.Wait()
	close(results)

	seen := make(map[string]struct{}, workers)
	for tp := range results {
		parsed, ok := parseW3CTraceparent(tp)
		if !ok || parsed.TraceID == "cccccccccccccccccccccccccccccccc" {
			t.Fatalf("invalid concurrent traceparent %q", tp)
		}
		if _, dup := seen[parsed.TraceID]; dup {
			t.Fatalf("duplicate generated trace_id %q", parsed.TraceID)
		}
		seen[parsed.TraceID] = struct{}{}
	}
}
