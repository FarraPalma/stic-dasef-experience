import { useEffect, useRef, useState } from 'react'

// Solo la representación espacial se detiene. El reloj operativo y sus plazos continúan.
export function useVisualTime(revision: unknown, now: number, paused = false) {
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(preference.matches)
    preference.addEventListener('change', update)
    return () => preference.removeEventListener('change', update)
  }, [])
  const frozen = reduced || paused
  const snapshot = useRef({ revision, now, frozen })
  if (!frozen || snapshot.current.revision !== revision || snapshot.current.frozen !== frozen) snapshot.current = { revision, now, frozen }
  return frozen ? snapshot.current.now : now
}
