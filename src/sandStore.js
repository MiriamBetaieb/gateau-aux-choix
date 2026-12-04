// Petit magasin partagé : la gravure de 2006 y dépose son sable,
// et le pied de page de 2046 le récupère pour former une dune.
const state = { damage: 0, colors: [] }
const subs = new Set()

export const sand = {
  get: () => state,
  set(patch) {
    Object.assign(state, patch)
    subs.forEach(f => f(state))
  },
  subscribe(f) {
    subs.add(f)
    return () => subs.delete(f)
  },
}
