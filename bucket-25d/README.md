# Bucket Short, 2.5D version

Scene source for a 34.8 s vertical Short, timed to `som/voz.wav`. Status: final rendered and checked (1080x1920, 30 fps, -14 LUFS). The mp4 (59 MB) is not in the repo.

Built with the 2-5d-skill and the engine "Historias em codigo" by paullabs (github.com/paullabs/historias-em-codigo). Free to use, including in monetized videos; it may not be sold, and this credit stays with every copy. See `LICENSE-2-5d-skill.txt`.

To run on a machine without a graphics card or the Blender program:
1. `pip install bpy`, then point `BLENDER` at `setup/blender-shim.py` (its first line must name the Python that has `bpy`).
2. Install `libegl1 libgl1 libgles2`.
3. In the engine's `motor/cena3.py`, the depth pass sets `BLENDER_EEVEE`. Change it to `CYCLES` on the CPU with 1 sample, no denoising and 0 bounces.
