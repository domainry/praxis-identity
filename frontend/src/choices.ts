import type { PraxisIdentityHost } from "./contracts";
import type { Choice } from "./choice";
import { memberClient, roleClient, organizationClient, serviceAccountClient } from "./project-client";
import { organizationChoices } from "./organizations";

async function allPages<T>(load: (after?: string) => Promise<{ items: T[]; nextCursor?: string; hasNext: boolean }>, signal?: AbortSignal) {
  const values: T[] = [];
  const seen = new Set<string>();
  let after: string | undefined;
  while (true) {
    signal?.throwIfAborted();
    const page = await load(after);
    values.push(...page.items);
    if (!page.hasNext) return values;
    if (!page.nextCursor || seen.has(page.nextCursor)) throw new Error("invalid_cursor");
    after = page.nextCursor;
    seen.add(after);
  }
}

export function roleOptions(client: ReturnType<typeof roleClient>, signal?: AbortSignal) {
  return allPages(after => client.list({ after }, signal), signal);
}

export async function actorChoices(host: PraxisIdentityHost, signal: AbortSignal): Promise<Choice[]> {
  const client = serviceAccountClient(host);
  const groups = await Promise.all((["service", "automation"] as const).map(type =>
    allPages(after => client.list({ type, after, status: "active" }, signal), signal)));
  return groups.flat().filter(item => item.status === "active").map(item =>
    ({ value: item.userId, label: item.name, detail: item.email + " · " + item.userId }));
}

export async function provideChoices(host: PraxisIdentityHost, kind: string, signal: AbortSignal): Promise<Choice[]> {
  switch (kind) {
    case "organizations":
      return organizationChoices(await organizationClient(host).listActiveOptions(signal));
    case "roles":
      return (await roleOptions(roleClient(host), signal)).filter(item => item.status === "active")
        .map(role => ({ value: role.key, label: role.label, detail: role.key }));
    case "members":
      return (await memberClient(host).listActiveOptions(signal)).map(member => ({
        value: member.userId, label: member.name, detail: [member.email, member.workerNumber, member.userId].filter(Boolean).join(" · "),
      }));
    default: throw new Error("unknown_choice");
  }
}
