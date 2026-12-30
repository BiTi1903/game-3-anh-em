#!/usr/bin/env bash
# Runs inside the image of the editor: reads the scripts for mistakes, without a licence.
set -euo pipefail
data=$(dirname "$(find / -path '*/Managed/UnityEngine/UnityEngine.CoreModule.dll' -not -path '*PlaybackEngines*' 2>/dev/null | head -1)")/../..
csc=$(find "$data" -name csc.dll | head -1) dotnet=$(find "$data" -type f -name dotnet | head -1)
net=$(find "$data" -name netstandard.dll -path '*2.1*' | head -1)
echo "$csc | $dotnet | $net"
refs=("-r:$net"); for f in "$data"/Managed/UnityEngine/*.dll; do refs+=("-r:$f"); done
for f in "$(dirname "$net")"/../../compat/2.1.0/shims/*/*.dll; do [[ -f "$f" ]] && refs+=("-r:$f"); done
"$dotnet" "$csc" -nologo -target:library -langversion:9 -nostdlib -define:UNITY_EDITOR -nowarn:CS0649,CS0169,CS0414,CS1701,CS1702 -out:/tmp/trial.dll "${refs[@]}" /unity/Assets/Scripts/*.cs /unity/Assets/Editor/*.cs /unity/tools/check/Urp.cs
echo "Scripts are fine."
