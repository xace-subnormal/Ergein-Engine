# Ergein Engine

**English** · [Español](README.md)

![A character walks down a pier at sunset, towards a plaza with a campfire](imagenes/muestra.gif)

A small engine for 3D games, written in [Duna](https://github.com/xace-subnormal/duna-lang). Objects are data (looks,
collision and systems), scenes are files that reload while you edit them, and a game's own behavior lives in short
systems.

| | |
|---|---|
| ![The plaza: people strolling, a campfire and someone collapsed](imagenes/plaza.jpg) | ![Water with waves and floating things](imagenes/lago.jpg) |
| ![A ramp, stairs, doors and coins](imagenes/paseo.jpg) | ![The scene editor](imagenes/visor.jpg) |

These are the example game's `muestra`, `lago` and `paseo` scenes, and `muestra` in the editor.

**Before you start:** the code, its comments and the file names are in Spanish. The example game's menus also come in
English and follow the system language. The engine is experimental: it has only been tested on Linux, and things may
change between versions.

## What it has

- **Rendering:** sun by time of day, shadows, baked light, fog, water, particles, ambient occlusion, screen-space
  reflections and temporal antialiasing.
- **Physics:** rigid bodies, joints, triangle meshes, raycasts, buoyancy and ragdolls.
- **Characters:** glTF animation with blending and layers, foot and look-at IK, and pathfinding.
- **Game:** dialogue, doors, items, saves, menus, gamepad, rebindable controls, sound and translations.
- **Large worlds:** scenes made of several files, where whatever is far away goes to sleep.

## Getting started

You need `dunac` 0.14.3 or newer, SDL3 and a GPU with OpenGL 3.3.

```sh
cp -r plantilla/. .                  # an example game to start from (only once: it overwrites what is there)
dunac run demo.duna                  # play, from the menu
dunac run demo.duna -- muestra       # straight into a scene, the one above
dunac run visor.duna -- paseo        # edit one; the keys are listed at the top of visor.duna
dunac test motor                     # the engine's tests
dunac test datos                     # the content's tests
```

`juego/`, `datos/`, `modelos/`, `texturas/`, `letras/`, `sonidos/` and `musica/` belong to your game and **this repo
ignores them**: keep them in a repo of their own.

## Documentation

In Spanish for now; the code samples and the tables can be followed with a translator.

- [Your first game](docs/guia.md): an island with crystals and a lever, step by step.
- [Reference](docs/referencia.md): objects, scenes, systems, materials, dialogue, options and the editor.
- [Writing systems](docs/programar.md): your own behavior, with recipes.

## Where things go

| Folder | What is in it |
|---|---|
| `datos/referencias/` | scenes |
| `datos/objetos/`, `juego/bases.duna` | objects, as files or as code |
| `datos/dialogos/` | conversations |
| `datos/materiales.duna`, `datos/materiales.json` | colors and textures; the second one can change while you play |
| `datos/idiomas/` | translations (`motor/datos/idioma.duna`) |
| `juego/sistemas.duna` | your own behavior; there is an example inside |
| `juego/menus.duna` | your own menus |
| `modelos/`, `texturas/`, `sonidos/`, `musica/` | glTF, PNG and JPEG, wav and qoa: used by name, without the extension |

The systems that come with the engine, with all their values, are in `motor/datos/objetos.duna`.

## Controls

| | Keyboard and mouse | Gamepad |
|---|---|---|
| Walk, look | WASD, mouse | sticks |
| Run, jump, use | Shift, Space, E | LT, A, X |
| Menu | Esc | Start |
| Quick save and load | F5, F9 | |
| Frames per second | F3 | |

Everything except the menu, F3, F5 and F9 can be rebound in Options > Controls; fullscreen is in Options > Video. To add actions: `motor/datos/controles.duna`.

## Example scenes

They all open the same way, with `demo.duna` to play and `visor.duna` to edit. In the editor, `i` changes the values
of systems, light and materials.

- `muestra`: the one at the top of this page.
- `paseo`: stairs, a ramp, doors, coins and people who walk on their own.
- `taller`: hinges, a chain, a motor, and something attached to something else.
- `lago`: water that things float in (`motor/fisica/flotar.duna`) and a reflective floor.
- `figuras`: one follows you with their gaze, one places their feet on a step (`motor/ecs/ik.duna`) and one collapses
  (`motor/ecs/muneco.duna`).
- `mundo`: `taller`, `lago` and `figuras` in one. It is put together with `"partes"` (`motor/datos/escenas.duna`), and
  `"cerca"` puts to sleep whatever is far away (`motor/datos/lejos.duna`). The editor only shows the file being
  edited, not its parts.

Options > Video turns each effect on and off separately: ambient occlusion, reflections and sun shafts in the fog.
Antialiasing can be fast (FXAA), temporal (TAA) or off; temporal is the one that leaves the other effects cleanest.

## Distributing

```sh
dunac dist --glibc demo.duna         # builds ergein-engine-linux/, which runs without installing Duna
```

The name comes from `name` in `duna.toml`, and what gets left out, from `exclude`. With `--glibc` it runs on almost any
x86-64 Linux (Ubuntu 20.04, Debian 11, Fedora, Arch, SteamOS or newer); set it up once with `make glibc` and
`make install` in Duna's source. Without `--glibc`, the game uses the C library of the system it was built on.

## License

[MIT](LICENSE). The template's font, DejaVu Sans, has its own in `plantilla/letras/LICENCIA.txt`.
