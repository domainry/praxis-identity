package databasehost

import (
	"database/sql/driver"
	"testing"

	"github.com/domainry/domainry-monitoring-sdk/contract"
)

func TestTypeObservationBranches(t *testing.T) {
	query := `SELECT SUM(CASE WHEN "locked_until" > $1 THEN $2 ELSE $3 END), CASE WHEN "id" = $4 THEN $5 ELSE $6 END`
	args := []driver.NamedValue{{Value: int64(120)}, {Value: 1}, {Value: int64(0)}, {Value: 1}, {Value: "ok"}, {Value: "pending"}}
	want := `SELECT SUM(CASE WHEN "locked_until" > $1 THEN $2::bigint ELSE $3::bigint END), CASE WHEN "id" = $4 THEN $5 ELSE $6 END`
	if got := typeObservationBranches(query, args); got != want {
		t.Fatalf("monitoring aggregate = %q", got)
	}
}

func TestObservedStatusPreservesOtherFailures(t *testing.T) {
	observation := contract.OwnerObservation{
		Dependencies: []contract.DependencyObservation{
			{Key: "identity.database", Required: true, State: contract.DependencyAvailable},
			{Key: "identity.auth_store", Required: true, State: contract.DependencyUnavailable},
		},
	}
	if observedStatus(observation) != contract.OwnerStatusUnavailable {
		t.Fatal("a healthy database hid an unavailable authentication store")
	}
	observation.Dependencies[1].State = contract.DependencyAvailable
	observation.Queues = []contract.QueueObservation{{State: contract.QueueStateGrowing}}
	if observedStatus(observation) != contract.OwnerStatusDegraded {
		t.Fatal("a growing publication queue must degrade the observation")
	}
}
