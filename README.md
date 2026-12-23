# Ergein Engine

Un motor chico para juegos 3D, escrito en [Duna](https://github.com/xace-subnormal/duna-lang). Los objetos son
datos (aspecto, choque y sistemas), las escenas son archivos que se releen mientras se editan, y el
comportamiento propio de un juego va en sistemas cortos.

## Empezar

Hace falta `dunac` 0.14.3 o más nuevo, SDL3 y una GPU con OpenGL 3.3.

```sh
cp -r plantilla/. .                  # un juego de ejemplo para partir (una sola vez: pisa lo que haya)
dunac run demo.duna                  # jugar, desde el menú
dunac run demo.duna -- paseo         # directo a una escena
dunac run visor.duna -- paseo        # editarla; las teclas están al principio de visor.duna
dunac test motor                     # las pruebas del motor
dunac test datos                     # las del contenido
```

`juego/`, `datos/`, `modelos/`, `texturas/`, `letras/`, `sonidos/` y `musica/` son del juego y **este repo los
ignora**: conviene guardarlos en otro.

## Dónde va cada cosa

| Carpeta | Qué hay |
|---|---|
| `datos/referencias/` | las escenas |
| `datos/objetos/`, `juego/bases.duna` | los objetos, en archivos o en código |
| `datos/dialogos/` | las conversaciones |
| `datos/materiales.duna` | colores y texturas |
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

Todo menos el menú y F5/F9 se cambia en Opciones > Controles; la pantalla completa está en Opciones > Imagen. Para sumar acciones: `motor/datos/controles.duna`.

## Distribuir

```sh
dunac dist --glibc demo.duna         # arma motoduna-linux/, que anda sin instalar Duna
```

El nombre sale de `name` en `duna.toml`, y lo que no se copia, de `exclude`. Con `--glibc` anda en casi cualquier
Linux x86-64 (Ubuntu 20.04, Debian 11, Fedora, Arch, SteamOS o más nuevos); se prepara una vez con `make glibc` y
`make install` en el código de Duna. Sin `--glibc`, el juego usa la biblioteca de C del sistema donde se armó.
