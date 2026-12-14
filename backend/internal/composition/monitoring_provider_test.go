package composition

import (
	"context"
	"testing"

	"github.com/domainry/domainry-monitoring-sdk/contract"
	"github.com/domainry/domainry-monitoring-sdk/modulehost"
)

type sourceMonitoringBindingStub struct {
	provider modulehost.Provider
}

func (stub sourceMonitoringBindingStub) MonitoringProvider() modulehost.Provider {
	return stub.provider
}

type compositionMonitoringProviderStub struct{}

func (compositionMonitoringProviderStub) Descriptor() contract.OwnerDescriptor {
	return contract.OwnerDescriptor{}
}

func (compositionMonitoringProviderStub) Observe(context.Context) (contract.OwnerObservation, error) {
	return contract.OwnerObservation{}, nil
}

func TestSourceOwnedMonitoringProviderFailsClosed(t *testing.T) {
	if _, err := sourceOwnedMonitoringProvider(struct{}{}); err == nil {
		t.Fatal("binding without source-owned Monitoring was accepted")
	}
	if _, err := sourceOwnedMonitoringProvider(sourceMonitoringBindingStub{}); err == nil {
		t.Fatal("binding with nil source-owned Monitoring was accepted")
	}
	expected := compositionMonitoringProviderStub{}
	provider, err := sourceOwnedMonitoringProvider(sourceMonitoringBindingStub{provider: expected})
	if err != nil || provider != expected {
		t.Fatalf("source-owned provider = %#v, %v", provider, err)
	}
}
