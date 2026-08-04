# ASSOUN 3D Monument Portfolio

Stack alignée sur les patterns **pmndrs** :

- [@react-three/fiber](https://github.com/pmndrs/react-three-fiber)
- [@react-three/drei](https://github.com/pmndrs/drei) (Environment, Lightformer, AccumulativeShadows, MeshReflectorMaterial, RoundedBox)
- [@react-three/postprocessing](https://github.com/pmndrs/react-postprocessing) (N8AO, Bloom, ACES)
- [GSAP](https://github.com/greensock/GSAP) (camera `quickTo`)
- [Lenis](https://github.com/darkroomengineering/lenis) (scroll climb)

## Realism pipeline

1. IBL via `Environment` + `Lightformer` (soleil chaud + fill ciel)
2. `meshPhysicalMaterial` + textures procédurales (pierre / sable)
3. Soft shadows : `ContactShadows` + `AccumulativeShadows` / `RandomizedLight`
4. Sol pierre avec `MeshReflectorMaterial` (miroir très discret)
5. PostFX : N8AO + Bloom léger + Vignette + ACES Filmic
6. Caméra cinématique GSAP liée au scroll Lenis

## Run

```bash
npm install
npm run db:seed
npm run dev
```

Ouvre http://localhost:3001 (ou 3000). Hard refresh `Ctrl+Shift+R`.
