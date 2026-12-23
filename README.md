# Ergein Engine

[English](README.en.md) · **Español**

![Un personaje camina por un muelle al atardecer, hacia una plaza con una fogata](imagenes/muestra.gif)

Un motor chico para juegos 3D, escrito en [Duna](https://github.com/xace-subnormal/duna-lang). Los objetos son
datos (aspecto, choque y sistemas), las escenas son archivos que se releen mientras se editan, y el
comportamiento propio de un juego va en sistemas cortos.

| | |
|---|---|
| ![La plaza: gente que pasea, una fogata y alguien desplomado](imagenes/plaza.jpg) | ![Agua con olas y cosas que flotan](imagenes/lago.jpg) |
| ![Rampa, escalera, puertas y monedas](imagenes/paseo.jpg) | ![El visor, para editar las escenas](imagenes/visor.jpg) |

Son las escenas `muestra`, `lago` y `paseo` del juego de ejemplo, y `muestra` en el visor.

## Empezar

Hace falta `dunac` 0.14.3 o más nuevo, SDL3 y una GPU con OpenGL 3.3.

```sh
cp -r plantilla/. .                  # un juego de ejemplo para partir (una sola vez: pisa lo que haya)
dunac run demo.duna                  # jugar, desde el menú
dunac run demo.duna -- muestra       # directo a una escena, la de arriba
dunac run visor.duna -- paseo        # editarla; las teclas están al principio de visor.duna
dunac test motor                     # las pruebas del motor
dunac test datos                     # las del contenido
```

`juego/`, `datos/`, `modelos/`, `texturas/`, `letras/`, `sonidos/` y `musica/` son del juego y **este repo los
ignora**: conviene guardarlos en otro.

## Documentación

- [Tu primer juego](docs/guia.md): una isla con cristales y una palanca, paso a paso.
- [Referencia](docs/referencia.md): objetos, escenas, sistemas, materiales, diálogos, opciones y el visor.
- [Programar sistemas](docs/programar.md): comportamiento propio, con recetas.

## Dónde va cada cosa

| Carpeta | Qué hay |
|---|---|
| `datos/referencias/` | las escenas |
| `datos/objetos/`, `juego/bases.duna` | los objetos, en archivos o en código |
| `datos/dialogos/` | las conversaciones |
| `datos/materiales.duna`, `datos/materiales.json` | colores y texturas; el segundo se cambia mientras se juega |
| `datos/idiomas/` | los textos en otros idiomas (`motor/datos/idioma.duna`) |
| `juego/sistemas.duna` | el comportamiento propio; ahí hay un ejemplo |
| `juego/menus.duna` | los menús propios |
| `modelos/`, `texturas/`, `sonidos/`, `musica/` | glTF, PNG y JPEG, wav y qoa: se usan por su nombre, sin extensión |

Los sistemas que trae el motor, con todos sus valores, están en `motor/datos/objetos.duna`.

## Controles

| | Teclado y ratón | Mando |
|---|---|---|
| Caminar, mirar | WASD, ratón | palancas |
| Correr, saltar, usar | Shift, Espacio, E | LT, A, X |
| Menú | Esc | Start |
| Guardar y cargar rápido | F5, F9 | |
| Cuadros por segundo | F3 | |

Todo menos el menú, F3, F5 y F9 se cambia en Opciones > Controles; la pantalla completa está en Opciones > Imagen. Para sumar acciones: `motor/datos/controles.duna`.

## Editar

`dunac run visor.duna -- taller` abre una escena para moverle las cosas con el ratón; la lista de teclas está al
principio de `visor.duna`. Con `i` se cambian los valores de los sistemas, la luz y los materiales. La escena
`taller` (`dunac run demo.duna -- taller`) muestra bisagras, una cadena, un motor y algo pegado a otra cosa.

Otras escenas de ejemplo, que se abren igual:

- `muestra`: la del principio de esta página.
- `lago`: agua en la que las cosas flotan (`motor/fisica/flotar.duna`) y un piso que refleja.
- `figuras`: alguien que sigue con la mirada, otro que apoya los pies en un escalón (`motor/ecs/ik.duna`) y otro que
  se desploma (`motor/ecs/muneco.duna`).
- `mundo`: `taller`, `lago` y `figuras` en una sola. Se arma con `"partes"` (`motor/datos/escenas.duna`), y con `"cerca"` lo que
  queda lejos se duerme (`motor/datos/lejos.duna`). El visor muestra solo lo del archivo que edita, no sus partes.

En Opciones > Imagen se prende y apaga cada efecto por separado: la sombra en los rincones, los reflejos y los rayos de
sol en la niebla. El suavizado de bordes puede ser rápido (FXAA), entre cuadros (TAA) o ninguno; entre cuadros es el
que deja más limpios a los demás.

## Distribuir

```sh
dunac dist --glibc demo.duna         # arma ergein-engine-linux/, que anda sin instalar Duna
```

El nombre sale de `name` en `duna.toml`, y lo que no se copia, de `exclude`. Con `--glibc` anda en casi cualquier
Linux x86-64 (Ubuntu 20.04, Debian 11, Fedora, Arch, SteamOS o más nuevos); se prepara una vez con `make glibc` y
`make install` en el código de Duna. Sin `--glibc`, el juego usa la biblioteca de C del sistema donde se armó.

## Licencia

[MIT](LICENSE). La letra de la plantilla, DejaVu Sans, tiene la suya en `plantilla/letras/LICENCIA.txt`.
