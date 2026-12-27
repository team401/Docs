import upgrades from './omio-upgrades.json' with { type: 'json' };

/** Whether an Omio upgrade is finished. Stops the build if the name is wrong. */
export function isDone(id: string): boolean {
  const upgrade = upgrades.find((item) => item.id === id);
  if (!upgrade) throw new Error(`No Omio upgrade called "${id}"`);
  return upgrade.done;
}
