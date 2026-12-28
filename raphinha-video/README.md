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

## Voix off

- `out/raphinha.mp4` : version muette ; `out/raphinha-voix-off.mp4` : version avec voix ; `out/voix-off.wav` : voix seule
- `voix/texte.json` : texte (noms propres écrits phonétiquement) et minutage ; `voix/generer.py` et `voix/mixer.py` : scripts utilisés avec `piper-tts`
- Voix de synthèse : Piper `fr_FR-siwis-medium`, d'après le corpus SIWIS (Université d'Édimbourg, https://datashare.is.ed.ac.uk/handle/10283/2353), licence CC-BY 4.0 : créditer la source en cas de publication
- `out/raphinha-voix-clement.mp4` : version avec la voix fournie (ElevenLabs), calée par `voix/caler.py`
