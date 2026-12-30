#!/usr/bin/env python3
# minimal stand-in for the blender command: blender -b --factory-startup -P script.py -- args
import sys, os, runpy
a = sys.argv[1:]
if '--version' in a:
    import bpy; print('Blender ' + bpy.app.version_string); sys.exit(0)
i = a.index('-P') if '-P' in a else a.index('--python'); f = os.path.abspath(a[i + 1])
sys.path.insert(0, os.path.dirname(f))
import bpy
bpy.ops.wm.read_factory_settings()
sys.argv = ['blender'] + a
runpy.run_path(f, run_name='__main__')
