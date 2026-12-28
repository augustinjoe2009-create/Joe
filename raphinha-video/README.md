# Raphinha, film d'animation muet (60 s)

Vidéo verticale 1080x1920, 30 images/s, 1800 images, sans son ni texte. Faite avec Remotion, tout est dessiné en SVG.

- `npm install` puis `npm run studio` : prévisualiser (une composition par scène)
- `npm run stills` : une image fixe par scène dans `out/stills`
- `npm run render` : exporter `out/raphinha.mp4`

Organisation :
- `src/components/Raphinha.tsx` : personnage réutilisable, visage unique, paramètre `age`
- `src/components/Person.tsx`, `Head.tsx`, `src/poses.ts` : corps articulé et mouvements
- `src/scenes/` : un composant par scène
- `src/Video.tsx` : montage et transitions par le ballon
