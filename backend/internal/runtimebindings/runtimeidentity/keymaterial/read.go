package keymaterial

import public "github.com/domainry/praxis-identity-sdk/securefile"

type Policy = public.Policy

func Read(path string, policy Policy) ([]byte, error) {
	return public.Read(path, policy)
}
