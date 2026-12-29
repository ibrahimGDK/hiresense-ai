function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** Keep user text inside escaped XML data tags instead of prompt structure. */
export function formatUntrustedInput(
  label: string,
  values: Record<string, string>
): string {
  const fields = Object.entries(values)
    .map(([name, value]) => `  <${name}>${escapeXml(value)}</${name}>`)
    .join("\n");

  return `<untrusted_user_data label="${escapeXml(label)}">\n${fields}\n</untrusted_user_data>`;
}
