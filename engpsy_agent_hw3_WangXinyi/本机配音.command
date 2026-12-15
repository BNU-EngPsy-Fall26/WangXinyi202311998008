#!/bin/bash
set -e
cd "$(dirname "$0")"
envdir="$HOME/.xgj-ai/venv"
python3 -c "import sys; assert sys.version_info >= (3,10), '请先安装 Python 3.10 或更新版本'"
if [ ! -x "$envdir/bin/python" ]; then python3 -m venv "$envdir"; fi
if ! "$envdir/bin/python" -c 'import numpy,sherpa_onnx' 2>/dev/null; then
 "$envdir/bin/python" -m pip install numpy sherpa-onnx==2.0.4
fi
exec "$envdir/bin/python" local_voice.py
