#!/usr/bin/env bash
# Builds media/ from the raw Google Flow downloads in assets/.
#
#   scripts/process.sh            build everything that has a source in assets/
#   scripts/process.sh F01 S01    only these codes
#   scripts/process.sh hero       only the eight scrubbed hero clips
#   scripts/process.sh films      only the thirteen films (full and small) and their posters
#   scripts/process.sh stills     only the ten stills
#   scripts/process.sh measure    preview the sparkle boxes in assets/measure/
#   scripts/process.sh clean      full-size stills without the mark, in assets/clean/,
#                                 to use as first frames for Frames-to-Video
#
# Name each download so it starts with its code from docs/ASSET-PROMPTS.md:
#   assets/F01-anything.mp4   assets/S01-anything.png
# Films can be mp4, mov, webm or gif. Anything under 20 frames a second, such as
# a GIF from Gemini, is smoothed to 30 so the scrub does not step.
# Needs ffmpeg and ffprobe, built with libx264 and libwebp.
set -euo pipefail
cd "$(dirname "$0")/.."

# ---------------------------------------------------------------- settings
# The sparkle mark as "x:y:w:h", measured on a 1920x1080 frame. Other sizes
# scale from it. "none" = the renders carry no visible mark, true of the ones
# made so far. If yours do, start from 1768:936:96:96, run `measure`, check
# assets/measure/ and correct it.
MARK="${MARK:-none}"
# Frames-to-Video copies a marked still's sparkle into the footage beside the
# mark. Clips on the black background get this wider box to clear both. Only
# used when MARK is set.
MARK_WIDE="${MARK_WIDE:-1640:860:264:204}"
JOBS="${JOBS:-2}"            # clips encoded side by side; x264 is threaded already
BUDGET_MB=50

# code:name            (F01-F08 are also the hero clips)
HERO="F01:biryani F02:butter-chicken F03:tandoori F04:seekh F05:paneer F06:dal F07:naan F08:lassi"
LOOPS="F09:spices F10:ingredients F11:gravy-pour F12:steam F13:storefront"
STILLS="S01:handi-dum S02:butter-chicken S03:tandoori S04:seekh S05:paneer S06:dal S07:naan S08:lassi S09:feast S10:embers"
# Not on plain black, so only the narrow box.
NARROW=" F13 S10 "
# Sources with black bars baked in: code=w:h:x:y, in the source's own pixels.
CROP="${CROP:-F09=640:304:0:28}"

# A keyframe every two frames: seeking from scroll never decodes more than one
# extra frame. Do not raise keyint, the hero scrub depends on it.
SCRUB="keyint=2:min-keyint=1:scenecut=0:bframes=0"

# Renders come back with a background slightly lighter than the page, which shows
# as a faint box. This pulls everything that dark down to black. "null" = off.
BLACK="${BLACK:-colorlevels=rimin=.055:gimin=.05:bimin=.045}"

# The films loop on the page. These dissolve their end into their start, because
# pouring or falling backwards looks wrong. Every other film plays forward, then back.
DISSOLVE=" F10 F11 F12 "

# ---------------------------------------------------------------- helpers
die()  { echo "error: $*" >&2; exit 1; }
src() {   # src <code>  ->  its file in assets/, best format first
  local ext f
  for ext in mp4 mov webm gif png jpg jpeg webp; do
    f=$(find assets -maxdepth 1 -type f -iname "$1*.$ext" | sort | sed -n 1p)
    [[ $f ]] && { echo "$f"; return 0; }
  done
  return 0
}
size() { ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0:s=x "$1" | head -n 1 | tr -d '\r'; }

# box <file> <x:y:w:h at 1080p>  ->  the box at this file's size, kept 1px inside
box() {
  local wh; wh=$(size "$1")
  awk -v W="${wh%x*}" -v H="${wh#*x}" -v b="$2" 'BEGIN {
    split(b, a, ":"); sx = W / 1920; sy = H / 1080
    x = int(a[1] * sx); y = int(a[2] * sy); w = int(a[3] * sx + .5); h = int(a[4] * sy + .5)
    if (x < 1) x = 1; if (y < 1) y = 1
    if (x + w > W - 1) w = W - 1 - x; if (y + h > H - 1) h = H - 1 - y
    printf "%d:%d:%d:%d", x, y, w, h }'
}
delogo() {   # delogo <file> <code>
  [[ $MARK == none ]] && { echo null; return 0; }
  local m=$MARK_WIDE; [[ $NARROW == *" $2 "* || $2 == S* ]] && m=$MARK
  local x y w h; IFS=: read -r x y w h <<<"$(box "$1" "$m")"
  echo "delogo=x=$x:y=$y:w=$w:h=$h"
}
smooth() {   # smooth <file>  ->  motion-interpolation filters if it is low frame rate
  ffprobe -v error -select_streams v:0 -show_entries stream=avg_frame_rate -of csv=p=0 "$1" | tr -d '\r' |
    awk -F/ '{ if ($1 / ($2 ? $2 : 1) < 20) printf ",deband=1thr=.03:2thr=.03:3thr=.03:range=12,tpad=stop=2:stop_mode=clone,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none" }'
}
bars() {   # bars <code>  ->  crop filter if CROP lists this code
  local c; for c in $CROP; do [[ ${c%%=*} == "$1" ]] && printf 'crop=%s,' "${c#*=}"; done; return 0
}
loop() {   # loop <code> <filters>  ->  the same filters, ending where they start
  local x=0.6 end
  [[ $DISSOLVE == *" $1 "* ]] || { echo "$2,format=yuv420p,split[a][b];[b]reverse[r];[a][r]concat"; return; }
  end=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$3" | tr -d '\r')
  echo "$2,fps=30,format=yuv420p,split[a][b];[a]trim=start=$x,setpts=PTS-STARTPTS,fps=30,settb=1/30[m];[b]trim=end=$x,setpts=PTS-STARTPTS,fps=30,settb=1/30[h];[m][h]xfade=duration=$x:offset=$(awk -v e="$end" -v x=$x 'BEGIN { print e - 2 * x - .03 }')"
}
ff() { ffmpeg -nostdin -hide_banner -loglevel error -y "$@"; }
encode() {   # encode <in> <out> <filter> <crf> [x264-params]
  ff -i "$1" -an -map 0:v:0 -vf "$3,format=yuv420p" -c:v libx264 -preset slow -profile:v high \
     -crf "$4" ${5:+-x264-params "$5"} -movflags +faststart "$2.part.mp4"
  mv -f "$2.part.mp4" "$2"
}
check_keys() {   # fail if any gap between keyframes is over two frames
  ffprobe -v error -select_streams v:0 -show_entries packet=flags -of csv=p=0 "$1" |
    awk -v f="$1" '{ n++ } /K/ { n = 0 } n > 1 { bad = 1 } END { if (bad) { print "error: keyframes too sparse in " f; exit 1 } }' >&2
}

hero_one() {   # hero_one <code:name>
  local code=${1%%:*} name=${1#*:} in f; in=$(src "$code")
  [[ $in ]] || { echo "skip   hero/$name  (no assets/$code*)"; return 0; }
  f=$(bars "$code")$(delogo "$in" "$code")$(smooth "$in")
  f="$f,$BLACK"
  encode "$in" "media/hero/$name.mp4"   "$f,scale=1280:-2:flags=lanczos" 26 "$SCRUB"
  encode "$in" "media/hero/$name-m.mp4" "$f,scale=720:-2"  27 "$SCRUB"
  check_keys "media/hero/$name.mp4"; check_keys "media/hero/$name-m.mp4"
  echo "built  hero/$name"
}
film_one() {
  local code=${1%%:*} name=${1#*:} in f; in=$(src "$code")
  [[ $in ]] || { echo "skip   v/$name  (no assets/$code*)"; return 0; }
  f=$(bars "$code")$(delogo "$in" "$code")$(smooth "$in")
  [[ " $HERO " == *" $1 "* ]] && f="$f,$BLACK"
  # Films are slowed to 0.8 speed here and made 60 frames a second. Played in the browser at a
  # lower frame rate, Chrome on Windows can lock the whole page's scrolling to the film's 30 fps.
  local master; master=$(mktemp -u "${TMPDIR:-/tmp}/film-XXXXXX").mp4
  ff -i "$in" -an -map 0:v:0 -vf "$(loop "$code" "$f" "$in"),setpts=1.25*PTS,minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none,format=yuv420p" \
     -c:v libx264 -preset veryfast -crf 12 "$master"
  encode "$master" "media/v/$name.mp4"   "scale=1280:-2:flags=lanczos" 27
  encode "$master" "media/v/$name-s.mp4" "scale=640:-2" 28   # for cards and small spots
  rm -f -- "$master"
  ff -i "media/v/$name.mp4" -frames:v 1 -q:v 4 "media/v/$name.jpg"
  echo "built  v/$name"
}
still_one() {
  local code=${1%%:*} name=${1#*:} in; in=$(src "$code")
  if [[ ! $in && -f media/hero/$name.mp4 ]]; then   # no photo: use the clip's own first frame
    ff -i "media/hero/$name.mp4" -frames:v 1 -c:v libwebp -quality 82 "media/img/$name.webp"
    echo "built  img/$name  (from the clip)"; return 0
  fi
  [[ $in ]] || { echo "skip   img/$name  (no assets/$code*)"; return 0; }
  ff -i "$in" -vf "$(delogo "$in" "$code"),scale='min(1600,iw)':-2" -frames:v 1 -c:v libwebp -quality 82 "media/img/$name.webp"
  echo "built  img/$name"
}
clean_one() {
  local code=${1%%:*} name=${1#*:} in; in=$(src "$code"); [[ $in ]] || return 0
  ff -i "$in" -vf "$(delogo "$in" "$code")" -frames:v 1 "assets/clean/$code-$name.png"; echo "clean  $code-$name.png"
}
measure_one() {   # red = the mark, yellow = the wide box
  local code=${1%%:*} in x y w h X Y WW HH; in=$(src "$code"); [[ $in ]] || return 0
  IFS=: read -r x y w h <<<"$(box "$in" "$MARK")"; IFS=: read -r X Y WW HH <<<"$(box "$in" "$MARK_WIDE")"
  ff -i "$in" -vf "drawbox=$X:$Y:$WW:$HH:yellow:2,drawbox=$x:$y:$w:$h:red:2,crop=iw/3:ih/3:iw*2/3:ih*2/3" -frames:v 1 "assets/measure/$code.png"
  echo "wrote  assets/measure/$code.png  (bottom-right third of $(size "$in"))"
}
pool() {   # pool <function> <items...>   runs JOBS at a time, stops on failure
  local fn=$1 fail=0; shift
  for item in "$@"; do
    while (( $(jobs -rp | wc -l) >= JOBS )); do wait -n || fail=1; done
    "$fn" "$item" &
  done
  while [[ $(jobs -p) ]]; do wait -n || { (( $? == 127 )) && break; fail=1; }; done
  (( fail == 0 )) || die "a clip failed, see above"
}

# ---------------------------------------------------------------- run
command -v ffmpeg >/dev/null && command -v ffprobe >/dev/null || die "ffmpeg and ffprobe must be installed and on your PATH"
[[ -d assets ]] || die "no assets/ folder. Put the raw Flow downloads there first."
enc=$(ffmpeg -hide_banner -encoders 2>/dev/null)
[[ $enc == *libx264* ]] || die "this ffmpeg has no libx264"
[[ $enc == *libwebp* ]] || die "this ffmpeg has no libwebp"
mkdir -p media/hero media/v media/img

case "${1:-all}" in
  hero)    pool hero_one $HERO ;;
  films)   pool film_one $HERO $LOOPS ;;
  stills)  pool still_one $STILLS ;;
  clean)   mkdir -p assets/clean;   pool clean_one $STILLS; exit ;;
  measure) [[ $MARK == none ]] && MARK=1768:936:96:96; mkdir -p assets/measure; pool measure_one $HERO $LOOPS $STILLS; exit ;;
  all)     pool hero_one $HERO; pool film_one $HERO $LOOPS; pool still_one $STILLS ;;
  [FSfs][0-9][0-9])
    for want in "$@"; do
      found=
      for item in $HERO $LOOPS $STILLS; do
        [[ ${item%%:*} == "${want^^}" ]] || continue; found=1
        [[ " $HERO " == *" $item "* ]] && hero_one "$item"
        if [[ $item == S* ]]; then still_one "$item"; else film_one "$item"; fi
      done
      [[ $found ]] || die "unknown code '$want'"
    done ;;
  *)       die "unknown step '$1'. Use hero, films, stills, clean, measure, a code like F01, or nothing." ;;
esac

mb=$(( $(du -sk media | cut -f1) / 1024 ))
echo "media/ is ${mb} MB"
(( mb <= BUDGET_MB )) || echo "warning: over the ${BUDGET_MB} MB budget. Trim clip length before touching keyint." >&2
