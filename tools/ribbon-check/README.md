# Ribbon text check

Measures how far each ribbon's curved text (mo-arch.js) is from the middle of the ribbon's front band.

1. From the repo root: `python3 -m http.server 8765`
2. In this folder: `mkdir -p ms && node shoot.js && python3 measure.py`

For every ribbon it prints the band (top-bottom edge in the centre column), the ink of the letters and the
offset. Aim for under 1px. To fix an offset, lower `cy` in mo-arch.js by the printed "of H" value (a
positive offset means the text is too low).
