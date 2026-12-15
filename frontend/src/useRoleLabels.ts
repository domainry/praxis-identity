import { useEffect, useMemo, useState } from "react";
import type { PraxisIdentityHost } from "./contracts";
import { roleClient, rolePermissions } from "./project-client";
import { roleOptions } from "./choices";

export function useRoleLabels(host: PraxisIdentityHost, assignments: { roleId: string }[], assignable: { roleId: string; label: string }[]) {
  const known = useMemo(() => new Map(assignable.map(role => [role.roleId, role.label])), [assignable]);
  const [catalog, setCatalog] = useState<Map<string, string>>();
  const missing = assignments.some(item => !known.has(item.roleId));

  // Already granted roles can be absent from the assignable list. Use the directory for display only.
  useEffect(() => {
    setCatalog(undefined);
    if (!missing || !host.hasCapability(rolePermissions.search)) return;
    const controller = new AbortController();
    roleOptions(roleClient(host), controller.signal).then(roles => {
      if (!controller.signal.aborted) setCatalog(new Map(roles.map(role => [role.roleId, role.label])));
    }).catch(() => {
      // A directory failure must not block reviewing existing assignments by identifier.
    });
    return () => controller.abort();
  }, [host, missing]);

  return useMemo(() => catalog ? new Map([...catalog, ...known]) : known, [catalog, known]);
}
