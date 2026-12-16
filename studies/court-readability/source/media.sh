#!/bin/sh
# Run in the study folder after export.cjs with its frame directory as argument.
set -eu
film=${1:?Pass the path to the exported frames}
ffmpeg -hide_banner -v error -y -framerate 30 -i "$film/%03d.png" \
  -c:v libx264 -pix_fmt yuv420p -movflags +faststart -crf 16 "Both outcomes.mp4"
# Only sketches A and B on the top row, at normal speed for five seconds.
ffmpeg -hide_banner -v error -y -framerate 30 -t 5 -i "$film/%03d.png" \
  -filter_complex "crop=1018:322:502:0,fps=20,split[a][b];[a]palettegen=stats_mode=full[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle" \
  -loop 0 "Court sketches.gif"
