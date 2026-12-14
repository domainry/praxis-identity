package identitymonitoring

import (
	"sync"
	"time"
)

const (
	ObservationWindow = 5 * time.Minute
	MaximumEvents     = 8192
)

type Operation uint8

const (
	OperationAuthentication Operation = iota + 1
	OperationSSOAuthentication
	OperationSSOCallback
	OperationTokenExchange
	OperationOrganizationRead
	OperationOrganizationMutation
	OperationMemberRead
	OperationMemberMutation
	OperationRoleRead
	OperationRoleMutation
	OperationServiceAccountRead
	OperationServiceAccountMutation
	OperationWorkloadIdentityRead
	OperationWorkloadIdentityMutation
	OperationSSOManagementRead
	OperationSSOManagementMutation
	OperationAccessPolicyRead
	OperationAccessPolicyMutation
	OperationTrustedDeviceRead
	OperationTrustedDeviceMutation
	OperationResourceDelegationRead
	OperationResourceDelegationMutation
	OperationAccountSecurity
)

func (operation Operation) Valid() bool {
	switch operation {
	case OperationAuthentication, OperationSSOAuthentication, OperationSSOCallback, OperationTokenExchange,
		OperationOrganizationRead, OperationOrganizationMutation, OperationMemberRead, OperationMemberMutation,
		OperationRoleRead, OperationRoleMutation, OperationServiceAccountRead, OperationServiceAccountMutation,
		OperationWorkloadIdentityRead, OperationWorkloadIdentityMutation,
		OperationSSOManagementRead, OperationSSOManagementMutation, OperationAccessPolicyRead, OperationAccessPolicyMutation,
		OperationTrustedDeviceRead, OperationTrustedDeviceMutation, OperationResourceDelegationRead, OperationResourceDelegationMutation,
		OperationAccountSecurity:
		return true
	default:
		return false
	}
}

type Event struct {
	Operation       Operation
	OccurredAt      time.Time
	Successful      bool
	SecurityFailure bool
	ServerFailure   bool
}

type Outcome struct {
	Total int64
	Good  int64
	Bad   int64
}

type Snapshot struct {
	ObservedAt              time.Time
	Authentication          Outcome
	SSOAuthentication       Outcome
	SSOCallbackAvailability Outcome
	TokenExchange           Outcome
	OrganizationRead        Outcome
	OrganizationWrite       Outcome
	MemberRead              Outcome
	MemberWrite             Outcome
	RoleRead                Outcome
	RoleWrite               Outcome
	ServiceAccountRead      Outcome
	ServiceAccountWrite     Outcome
	WorkloadIdentityRead    Outcome
	WorkloadIdentityWrite   Outcome
	SSOManagementRead       Outcome
	SSOManagementWrite      Outcome
	AccessPolicyRead        Outcome
	AccessPolicyWrite       Outcome
	TrustedDeviceRead       Outcome
	TrustedDeviceWrite      Outcome
	ResourceDelegationRead  Outcome
	ResourceDelegationWrite Outcome
	AccountSecurity         Outcome
	SecurityFailures        int64
}

type Recorder struct {
	mu     sync.Mutex
	events []Event
}

func NewRecorder() *Recorder {
	return &Recorder{events: make([]Event, 0, MaximumEvents)}
}

type HTTPStatus int

func (status HTTPStatus) Valid() bool {
	return status >= 100 && status <= 599
}

func (recorder *Recorder) Record(operation Operation, status int, occurredAt time.Time) {
	if recorder == nil || !operation.Valid() || occurredAt.IsZero() || !HTTPStatus(status).Valid() {
		return
	}
	event := Event{
		Operation: operation, OccurredAt: occurredAt.UTC(),
		Successful:      status >= 200 && status < 400,
		SecurityFailure: status == 401 || status == 403 || status == 429,
		ServerFailure:   status >= 500,
	}
	recorder.mu.Lock()
	defer recorder.mu.Unlock()
	if len(recorder.events) == MaximumEvents {
		copy(recorder.events, recorder.events[1:])
		recorder.events[len(recorder.events)-1] = event
		return
	}
	recorder.events = append(recorder.events, event)
}

func (recorder *Recorder) Snapshot(observedAt time.Time) Snapshot {
	observedAt = observedAt.UTC()
	snapshot := Snapshot{ObservedAt: observedAt}
	if recorder == nil || observedAt.IsZero() {
		return snapshot
	}
	cutoff := observedAt.Add(-ObservationWindow)
	recorder.mu.Lock()
	defer recorder.mu.Unlock()
	first := 0
	for first < len(recorder.events) && recorder.events[first].OccurredAt.Before(cutoff) {
		first++
	}
	if first > 0 {
		copy(recorder.events, recorder.events[first:])
		recorder.events = recorder.events[:len(recorder.events)-first]
	}
	for _, event := range recorder.events {
		if event.OccurredAt.After(observedAt) {
			continue
		}
		snapshot.outcome(event.Operation).record(event.Successful)
		if event.Operation == OperationSSOCallback && (event.Successful || event.ServerFailure) {
			snapshot.SSOCallbackAvailability.record(event.Successful)
		}
		if event.SecurityFailure {
			snapshot.SecurityFailures++
		}
	}
	return snapshot
}

func (outcome *Outcome) record(successful bool) {
	outcome.Total++
	if successful {
		outcome.Good++
	} else {
		outcome.Bad++
	}
}

func (snapshot *Snapshot) outcome(operation Operation) *Outcome {
	switch operation {
	case OperationAuthentication:
		return &snapshot.Authentication
	case OperationSSOAuthentication, OperationSSOCallback:
		return &snapshot.SSOAuthentication
	case OperationTokenExchange:
		return &snapshot.TokenExchange
	case OperationOrganizationRead:
		return &snapshot.OrganizationRead
	case OperationOrganizationMutation:
		return &snapshot.OrganizationWrite
	case OperationMemberRead:
		return &snapshot.MemberRead
	case OperationMemberMutation:
		return &snapshot.MemberWrite
	case OperationRoleRead:
		return &snapshot.RoleRead
	case OperationRoleMutation:
		return &snapshot.RoleWrite
	case OperationServiceAccountRead:
		return &snapshot.ServiceAccountRead
	case OperationServiceAccountMutation:
		return &snapshot.ServiceAccountWrite
	case OperationWorkloadIdentityRead:
		return &snapshot.WorkloadIdentityRead
	case OperationWorkloadIdentityMutation:
		return &snapshot.WorkloadIdentityWrite
	case OperationSSOManagementRead:
		return &snapshot.SSOManagementRead
	case OperationSSOManagementMutation:
		return &snapshot.SSOManagementWrite
	case OperationAccessPolicyRead:
		return &snapshot.AccessPolicyRead
	case OperationAccessPolicyMutation:
		return &snapshot.AccessPolicyWrite
	case OperationTrustedDeviceRead:
		return &snapshot.TrustedDeviceRead
	case OperationTrustedDeviceMutation:
		return &snapshot.TrustedDeviceWrite
	case OperationResourceDelegationRead:
		return &snapshot.ResourceDelegationRead
	case OperationResourceDelegationMutation:
		return &snapshot.ResourceDelegationWrite
	default:
		return &snapshot.AccountSecurity
	}
}
