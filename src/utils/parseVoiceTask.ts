export function cleanVoiceText(transcript: string): string {
  const normalized = transcript.trim().replace(/\s+/g, " ");
  if (!normalized) return "";
  const capitalized =
    normalized.charAt(0).toUpperCase() + normalized.slice(1);
  return /[.!?]$/.test(capitalized) ? capitalized : `${capitalized}.`;
}
