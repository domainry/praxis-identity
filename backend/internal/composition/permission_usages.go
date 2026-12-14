package composition

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"time"

	"github.com/domainry/domainry-foundation/action"
)

type permissionUsages struct {
	local   action.PermissionUsageProvider
	sources map[string]action.PermissionUsageProvider
}

func (provider permissionUsages) QueryPermissionUsages(ctx context.Context, request action.PermissionUsageRequest) (action.PermissionUsageSnapshot, error) {
	snapshot, err := provider.local.QueryPermissionUsages(ctx, request)
	if err != nil {
		return action.PermissionUsageSnapshot{}, err
	}
	type result struct {
		index    int
		owner    action.PermissionUsageOwnerSnapshot
		revision string
	}
	revisions := make([]string, len(request.Queries))
	results := make(chan result, len(provider.sources))
	active := 0
	for index, query := range request.Queries {
		source := provider.sources[query.SourceOwner]
		if source == nil || snapshot.Owners[index].Available {
			continue
		}
		active++
		go func() {
			callContext, cancel := context.WithTimeout(ctx, 3*time.Second)
			defer cancel()
			single := action.PermissionUsageRequest{ContractVersion: request.ContractVersion, Queries: []action.PermissionUsageQuery{query}}
			remote, err := source.QueryPermissionUsages(callContext, single)
			owner := action.PermissionUsageOwnerSnapshot{SourceOwner: query.SourceOwner}
			if err != nil || remote.ValidateFor(single) != nil {
				results <- result{index: index, owner: owner}
				return
			}
			owner = remote.Owners[0]
			// Identity treats an available owner as grantable. Return an unavailable
			// owner when any requested permission lacks an executable usage.
			seen := make(map[string]bool, len(owner.Usages))
			for _, usage := range owner.Usages {
				seen[usage.Permission.Key] = true
			}
			if len(seen) != len(query.PermissionKeys) {
				owner.Available = false
				owner.Usages = nil
			}
			results <- result{index: index, owner: owner, revision: remote.RegistryRevision}
		}()
	}
	for range active {
		current := <-results
		snapshot.Owners[current.index] = current.owner
		revisions[current.index] = current.revision
	}
	revision := sha256.New()
	_, _ = revision.Write([]byte(snapshot.RegistryRevision))
	for _, value := range revisions {
		_, _ = revision.Write([]byte{0})
		_, _ = revision.Write([]byte(value))
	}
	snapshot.RegistryRevision = hex.EncodeToString(revision.Sum(nil))
	return snapshot, snapshot.ValidateFor(request)
}
