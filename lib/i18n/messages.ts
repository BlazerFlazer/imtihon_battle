import type { Messages } from 'next-intl';

export type Namespace = keyof Messages;

/** The namespaces client components on a page need: the rest of the dictionary stays on the server. */
export function pickMessages(
  messages: Messages,
  namespaces: readonly Namespace[],
): Partial<Messages> {
  const picked: Partial<Record<Namespace, unknown>> = {};
  for (const ns of namespaces) picked[ns] = messages[ns];
  return picked as Partial<Messages>;
}
