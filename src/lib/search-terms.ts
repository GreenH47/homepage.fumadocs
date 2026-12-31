export function expandQuery(query: string) {
  return query
    .trim()
    .normalize('NFKC')
    .replace(/\s+/g, ' ')
    .replace(/[‐‑‒–—]/g, '-')
    .replace(/^how (?:to|do i|can i) (?=\S)/i, '')
    .replace(/\bcloud[\s-]?init\b/gi, 'cloud-init')
    .replace(/\bbit[\s-]?warden\b/gi, 'Bitwarden')
    .replace(/\bpower[\s-]?shell\b/gi, 'PowerShell')
    .replace(/\bpostgres\b/gi, 'PostgreSQL')
    .replace(/\bexo\b/gi, 'Exchange Online')
    .replace(/\bazure ad\b/gi, 'Entra ID')
    .replace(/\bvirtual machines?\b/gi, 'VM')
    .replace(/\bwin(?:dows)?\s*(10|11)\b/gi, 'Windows $1')
    .replace(/\bWindows (10|11) (?:to (?:a )?)?domain\b/gi, 'Windows $1 Active Directory')
    .replace(/\bwi[\s-]?fi\b/gi, 'Wi-Fi')
    .replace(/\b(?:oof|ooo)\b/gi, 'out of office')
    .replace(/\b(?:ms?|microsoft|office|o)\s?365\b/gi, 'Microsoft 365')
    .replace(/\bad\b/gi, 'Active Directory')
    .replace(/\bk8s\b/gi, 'Kubernetes')
    .replace(/\bpve\b/gi, 'Proxmox VE')
    .replace(/\bpbs\b/gi, 'Proxmox Backup Server')
    .replace(/\bsc\s?300\b/gi, 'SC-300');
}

export function tagKey(tag: string) {
  const key = expandQuery(tag).toLowerCase();
  return key === 'proxmox ve' ? 'proxmox' : key;
}
