export type GuideStop = {
  name: string
  neighborhood: string | null
  visitMinutes: number
}

export function isGuideEnabled(): boolean {
  return process.env.NODE_ENV === 'development' && process.env.CWB_GUIDE_PROVIDER === 'codex-cli'
}

export async function getGuideProvider() {
  if (process.env.NODE_ENV !== 'development' || !isGuideEnabled()) return null
  const { generateCodexNotes } = await import('./codex-cli')
  return generateCodexNotes
}
