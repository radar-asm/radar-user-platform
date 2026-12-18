interface ActionablePortIdentity {
  port: number;
  protocol: number | null;
  service: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function formatDeltaItem(item: unknown): string {
  if (typeof item === "string") return item;
  if (!isRecord(item)) return "Changed item";

  const port = item["port"];
  if (typeof port === "number") {
    const service = item["service"];
    return typeof service === "string"
      ? `${String(port)} · ${service}`
      : String(port);
  }

  const cveId = item["cveId"];
  if (typeof cveId === "string") {
    const severity = item["severity"];
    return typeof severity === "string"
      ? `${cveId} (${severity})`
      : cveId;
  }

  const technology = item["name"];
  if (typeof technology === "string") {
    const version = item["version"];
    return typeof version === "string"
      ? `${technology} ${version}`
      : technology;
  }

  return "Changed item";
}

function formatDeltaArray(items: unknown[]): string {
  const visibleItems = items.slice(0, 4).map(formatDeltaItem).join(", ");
  const remainingItems = items.length - 4;

  return remainingItems > 0
    ? `${visibleItems} +${String(remainingItems)} more`
    : visibleItems;
}

function truncateDeltaValue(value: string): string {
  return value.length > 90 ? `${value.slice(0, 87)}...` : value;
}

export function formatDeltaValue(value: string | null): string {
  if (value === null || value.trim() === "") return "—";

  try {
    const parsed: unknown = JSON.parse(value);
    if (Array.isArray(parsed)) return formatDeltaArray(parsed);
  } catch {
    return truncateDeltaValue(value);
  }

  return truncateDeltaValue(value);
}

export function getActionablePortKey(port: ActionablePortIdentity): string {
  return [
    String(port.port),
    String(port.protocol ?? "unknown"),
    port.service ?? "unknown",
  ].join(":");
}

export function getActionableChangeKey(
  hostname: string,
  field: string | null,
  changeType: number,
  index: number,
): string {
  return [
    hostname,
    field ?? String(changeType),
    String(index),
  ].join(":");
}
