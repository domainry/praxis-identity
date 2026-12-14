package identitymonitoring

import (
	"testing"
	"time"
)

func TestRecorderBoundsAndAggregatesClosedOutcomes(t *testing.T) {
	now := time.Date(2026, time.December, 11, 10, 0, 0, 0, time.UTC)
	recorder := NewRecorder()
	for index := 0; index < MaximumEvents+1; index++ {
		recorder.Record(OperationAuthentication, 200, now)
	}
	if len(recorder.events) != MaximumEvents {
		t.Fatalf("event buffer = %d, want %d", len(recorder.events), MaximumEvents)
	}
	recorder.Record(OperationSSOAuthentication, 401, now)
	recorder.Record(OperationTokenExchange, 503, now)
	recorder.Record(OperationOrganizationRead, 200, now)
	recorder.Record(OperationOrganizationMutation, 403, now)
	recorder.Record(OperationMemberRead, 200, now)
	recorder.Record(OperationMemberMutation, 403, now)
	recorder.Record(OperationRoleRead, 200, now)
	recorder.Record(OperationRoleMutation, 403, now)
	recorder.Record(OperationServiceAccountRead, 200, now)
	recorder.Record(OperationServiceAccountMutation, 403, now)
	recorder.Record(OperationWorkloadIdentityRead, 200, now)
	recorder.Record(OperationWorkloadIdentityMutation, 403, now)
	recorder.Record(OperationSSOManagementRead, 200, now)
	recorder.Record(OperationSSOManagementMutation, 403, now)
	recorder.Record(OperationAccessPolicyRead, 200, now)
	recorder.Record(OperationAccessPolicyMutation, 403, now)
	recorder.Record(OperationTrustedDeviceRead, 200, now)
	recorder.Record(OperationTrustedDeviceMutation, 403, now)
	recorder.Record(OperationResourceDelegationRead, 200, now)
	recorder.Record(OperationResourceDelegationMutation, 403, now)
	recorder.Record(OperationAccountSecurity, 403, now)
	snapshot := recorder.Snapshot(now)
	if snapshot.Authentication.Total != MaximumEvents-21 || snapshot.Authentication.Bad != 0 ||
		snapshot.SSOAuthentication.Bad != 1 || snapshot.TokenExchange.Bad != 1 ||
		snapshot.OrganizationRead.Good != 1 || snapshot.OrganizationWrite.Bad != 1 ||
		snapshot.MemberRead.Good != 1 || snapshot.MemberWrite.Bad != 1 ||
		snapshot.RoleRead.Good != 1 || snapshot.RoleWrite.Bad != 1 ||
		snapshot.ServiceAccountRead.Good != 1 || snapshot.ServiceAccountWrite.Bad != 1 ||
		snapshot.WorkloadIdentityRead.Good != 1 || snapshot.WorkloadIdentityWrite.Bad != 1 ||
		snapshot.SSOManagementRead.Good != 1 || snapshot.SSOManagementWrite.Bad != 1 ||
		snapshot.AccessPolicyRead.Good != 1 || snapshot.AccessPolicyWrite.Bad != 1 ||
		snapshot.TrustedDeviceRead.Good != 1 || snapshot.TrustedDeviceWrite.Bad != 1 ||
		snapshot.ResourceDelegationRead.Good != 1 || snapshot.ResourceDelegationWrite.Bad != 1 ||
		snapshot.AccountSecurity.Bad != 1 || snapshot.SecurityFailures != 11 {
		t.Fatalf("unexpected snapshot: %#v", snapshot)
	}
}

func TestRecorderDropsExpiredAndFutureEvents(t *testing.T) {
	now := time.Date(2026, time.December, 11, 10, 0, 0, 0, time.UTC)
	recorder := NewRecorder()
	recorder.Record(OperationAuthentication, 200, now.Add(-ObservationWindow-time.Second))
	recorder.Record(OperationAuthentication, 200, now.Add(time.Second))
	if snapshot := recorder.Snapshot(now); snapshot.Authentication.Total != 0 {
		t.Fatalf("authentication total = %d, want 0", snapshot.Authentication.Total)
	}
}
