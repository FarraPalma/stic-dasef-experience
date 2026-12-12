import { useEffect, useRef, useState } from 'react'

// Solo la representación espacial se detiene. El reloj operativo y sus plazos continúan.
export function useVisualTime(revision: unknown, now: number) {
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(preference.matches)
    preference.addEventListener('change', update)
    return () => preference.removeEventListener('change', update)
  }, [])
  const snapshot = useRef({ revision, now, reduced })
  if (snapshot.current.revision !== revision || snapshot.current.reduced !== reduced) snapshot.current = { revision, now, reduced }
  return reduced ? snapshot.current.now : now
}
