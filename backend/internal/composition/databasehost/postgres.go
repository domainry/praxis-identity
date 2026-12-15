package databasehost

import (
	"context"
	"database/sql"
	"database/sql/driver"
	"regexp"
	"strconv"
	"strings"

	"github.com/domainry/domainry-monitoring-sdk/contract"
	"github.com/domainry/domainry-monitoring-sdk/modulehost"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/stdlib"
)

type observationRead struct{}

type MonitoringSource struct {
	modulehost.Provider
	Host *Host
}

func (source MonitoringSource) Observe(ctx context.Context) (contract.OwnerObservation, error) {
	if source.Host.driver != "postgres" {
		return source.Provider.Observe(ctx)
	}
	observation, err := source.Provider.Observe(context.WithValue(ctx, observationRead{}, true))
	if err != nil {
		return contract.OwnerObservation{}, err
	}
	// The embedded provider has no standalone PostgreSQL profile when it borrows
	// our pool. Probe the same pool and schema the tenant catalog actually uses.
	for i := range observation.Dependencies {
		if dep := &observation.Dependencies[i]; dep.Key == "identity.database" {
			dep.State = source.Host.databaseState(ctx)
			dep.Meta = contract.AvailableMeta(observation.ObservedAt, "identity_database", "status", 0)
			observation.Status = observedStatus(observation)
			break
		}
	}
	return observation, nil
}

type postgresConnector struct{ driver.Connector }
type postgresConn struct{ *stdlib.Conn }

func openDatabase(sqlDriver, dsn string) (*sql.DB, error) {
	if sqlDriver != "pgx" {
		return sql.Open(sqlDriver, dsn)
	}
	config, err := pgx.ParseConfig(dsn)
	if err != nil {
		return nil, err
	}
	return sql.OpenDB(postgresConnector{stdlib.GetConnector(*config)}), nil
}

func (connector postgresConnector) Connect(ctx context.Context) (driver.Conn, error) {
	conn, err := connector.Connector.Connect(ctx)
	if err != nil {
		return nil, err
	}
	return postgresConn{conn.(*stdlib.Conn)}, nil
}

var caseBranch = regexp.MustCompile(`(THEN|ELSE) (\$[1-9][0-9]*)\b`)

func (conn postgresConn) QueryContext(ctx context.Context, query string, args []driver.NamedValue) (driver.Rows, error) {
	if ctx.Value(observationRead{}) == true {
		query = typeObservationBranches(query, args)
	}
	return conn.Conn.QueryContext(ctx, query, args)
}

// Identity binds both sides of the lockout counter CASE. PostgreSQL resolves two
// untyped branches to text before binding, so SUM cannot select a numeric overload.
func typeObservationBranches(query string, args []driver.NamedValue) string {
	return caseBranch.ReplaceAllStringFunc(query, func(branch string) string {
		_, parameter, _ := strings.Cut(branch, "$")
		index, err := strconv.Atoi(parameter)
		if err != nil || index > len(args) {
			return branch
		}
		switch args[index-1].Value.(type) {
		case int, int32, int64:
			return branch + "::bigint"
		}
		return branch
	})
}

func (host *Host) databaseState(ctx context.Context) contract.DependencyState {
	const query = `SELECT NOT pg_is_in_recovery()
		AND current_setting('transaction_read_only') = 'off'
		AND has_schema_privilege($1::text, 'USAGE')
		AND has_table_privilege(quote_ident($1::text) || '.' || quote_ident($2::text), 'SELECT')
		AND has_table_privilege(quote_ident($1::text) || '.' || quote_ident($2::text), 'UPDATE')`
	var ready bool
	if err := host.database.QueryRowContext(ctx, query, host.schema, tenantCatalogTable).Scan(&ready); err != nil || !ready {
		return contract.DependencyUnavailable
	}
	if stats := host.database.Stats(); stats.MaxOpenConnections > 0 && stats.InUse >= stats.MaxOpenConnections {
		return contract.DependencyDegraded
	}
	return contract.DependencyAvailable
}

func observedStatus(observation contract.OwnerObservation) contract.OwnerStatus {
	state := contract.OwnerStatusHealthy
	for _, dep := range observation.Dependencies {
		if !dep.Required {
			continue
		}
		if dep.State == contract.DependencyUnavailable {
			return contract.OwnerStatusUnavailable
		}
		if dep.State != contract.DependencyAvailable {
			state = contract.OwnerStatusDegraded
		}
	}
	for _, capacity := range observation.Capacities {
		if capacity.Meta.Availability == contract.AvailabilityUnknown || capacity.State == contract.CapacityStateWarning ||
			capacity.State == contract.CapacityStateCritical || capacity.State == contract.CapacityStateExhausted {
			return contract.OwnerStatusDegraded
		}
	}
	for _, queue := range observation.Queues {
		if queue.State == contract.QueueStateNotConverging || queue.State == contract.QueueStateGrowing {
			return contract.OwnerStatusDegraded
		}
	}
	return state
}
