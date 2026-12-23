# Tu primer juego

En esta guía se hace un juego chico, de cero: una isla con tres cristales que hay que juntar para activar una palanca.
Sirve para ver las tres partes del motor: **objetos**, **escenas** y **sistemas**. Para los detalles de cada cosa está
la [referencia](referencia.md), y para escribir comportamiento propio, [Programar sistemas](programar.md).

![La isla al empezar, y la palanca lanzando un cubo](../imagenes/isla.jpg)

## Antes de empezar

Hace falta `dunac` 0.14.3 o más nuevo, SDL3 y una GPU con OpenGL 3.3. Con el repo bajado, se copia el juego de ejemplo:

```sh
cp -r plantilla/. .                  # una sola vez: pisa lo que haya
dunac run demo.duna -- paseo
```

Si aparece una plaza con un personaje azul, está todo listo. Se camina con WASD y el ratón, se salta con espacio y se
usa con E.

## Cómo está armado

- Un **objeto** dice qué es algo: cómo se ve, con qué choca y a qué sistemas pertenece. Es solo datos.
- Una **escena** dice dónde hay uno: una lista de referencias a objetos, cada una con su lugar.
- Un **sistema** es lo que hace que algo pase. Trabaja con todos los objetos que lo nombran.

Por eso no hay una clase "cofre" ni un código "del cofre": hay un objeto que está en los sistemas `usable` y `recoge`.

## 1. La escena

`datos/referencias/isla.json`, con un suelo, agua alrededor, el jugador y la cámara que lo sigue:

```json
{
  "camara": "camara",
  "entorno": {"hora": 17, "niebla": 0.01},
  "refs": {
    "camara": {"base": "camara_sigue", "pos": [0, 2, -9]},
    "jugador": {"base": "jugador", "pos": [0, 0.05, -5]},
    "suelo": {"base": "bloque", "pos": [0, -0.5, 0], "escala": [16, 1, 16]},
    "mar": {"base": "lago", "pos": [0, -2, 0], "escala": [80, 3, 80]}
  }
}
```

Las medidas van en metros: `x` es hacia la derecha, `y` hacia arriba y `z` hacia adelante. El objeto `bloque` es un cubo
de 1 m, así que su `escala` es lo que mide. `pos` es su centro, y por eso el suelo está en `-0.5`: queda a ras de 0.

```sh
dunac run demo.duna -- isla          # jugarla
dunac run visor.duna -- isla         # editarla con el ratón
```

En el visor se mueven las cosas y se guardan solas en el archivo. También se puede dejar abierto y cambiar el JSON a
mano: lo relee.

## 2. Un objeto

`datos/objetos/cristal.json`:

```json
{
  "aspecto": {"malla": "cubo", "material": "cristal"},
  "choque": {"forma": "caja", "medidas": [1.5, 1.5, 1.5], "sensor": true},
  "sistemas": {
    "gira": {"velocidad": 90},
    "luz": {"rojo": 0.3, "verde": 0.8, "azul": 1, "fuerza": 3, "alcance": 5, "sombra": 0},
    "recoge": {"dato": "cristales", "dice": "Tienes {cristales} de 3 cristales", "sonido": "moneda"}
  }
}
```

- `aspecto`: un cubo con el material `cristal`, que todavía no existe.
- `choque`: es un `sensor`, que se entera de quién lo cruza y no frena a nadie.
- `sistemas`: alumbra, y al tocarlo suma 1 a `cristales`. `{cristales}` se reemplaza por cuántos hay. `gira` es un
  sistema nuestro, y se escribe en el paso 4.

El material va en `datos/materiales.json`, que se puede cambiar mientras el juego corre:

```json
{
  "cristal": {"color": [0.2, 0.6, 0.8], "emision": [0.1, 0.8, 1.2], "rugosidad": 0.2}
}
```

Con `emision` por encima de 1, brilla.

## 3. Algo que se usa

`datos/objetos/palanca.json`:

```json
{
  "aspecto": {"malla": "cubo", "material": "dorado"},
  "choque": {"forma": "caja", "medidas": [1, 1, 1]},
  "sistemas": {
    "usable": {"texto": "Activar"},
    "pide": {"dato": "cristales", "cuanto": 3, "dice": "Faltan cristales: tienes {cristales}"},
    "lanza": {"objeto": "cubo_rojo"}
  }
}
```

`usable` hace que aparezca "E Activar" al mirarla de cerca, y `pide` no deja usarla hasta tener 3 cristales. `lanza`
también es nuestro.

Se agregan a `refs`, en la escena. Si se la abre ahora, el motor avisa que no existe el sistema `gira`: falta el paso que
sigue.

```json
    "cristal_1": {"base": "cristal", "pos": [-3, 0.6, 0], "escala": [0.4, 0.4, 0.4]},
    "cristal_2": {"base": "cristal", "pos": [3, 0.6, 1], "escala": [0.4, 0.4, 0.4]},
    "cristal_3": {"base": "cristal", "pos": [0, 0.6, -2], "escala": [0.4, 0.4, 0.4]},
    "palanca": {"base": "palanca", "pos": [0, 0.5, 5], "escala": [0.5, 1, 0.5]}
```

## 4. Los sistemas

`gira` y `lanza` no vienen con el motor, así que hay que escribirlos. `juego/sistemas.duna` queda así:

```duna
use "../motor/avmath/types.duna" as t
use "../motor/avmath/v3.duna"
use "../motor/avmath/q.duna"
use "../motor/ecs/ecs.duna"
use "../motor/ecs/usar.duna"
use "../motor/ecs/particulas.duna"
use "../motor/datos/datos.duna"
use "../motor/datos/instancias.duna"
use "../motor/sonido/sonar.duna"
use math

const todos: [string: ecs.Valores] = [
    "gira": ecs.numeros(["velocidad": 45.0]),
    "lanza": ecs.Valores(["fuerza": 6.0], ["objeto": ""]),
]

// Lo que está en "gira" da vueltas sobre sí mismo, tantos grados por segundo
process gira
    on     changed(ecs.Cuadro)
    read   ecs.Cuadro, ecs.Miembros
    update ecs.Transforms
= {
    ecs.Transforms = ecs.con(ecs.Transforms, ecs.miembros(ecs.Miembros, "gira"), (tr, v) =>
        tr with { rot: q.normalize(q.mul(q.axis_angle(v3.J, math.radians(ecs.valor(v, "velocidad")) * ecs.Cuadro.dt), tr.rot)) })
}

// Al usar algo que está en "lanza", sale un objeto hacia arriba, con chispas y sonido.
// unsafe para cortar el ciclo: lo que pide se cumple en el cuadro siguiente
unsafe process lanza
    on     each(usar.Usado)
    read   usar.Usado, ecs.Miembros, ecs.Transforms
    update instancias.Pedidos, particulas.Pedidos, sonar.Pedidos
= {
    match ecs.miembros(ecs.Miembros, "lanza")[usar.Usado] {
        error(_) => {}
        ok(v) => {
            let desde = (ecs.Transforms[usar.Usado] else ecs.sin_transform).pos + v3.J * 1.5
            let que = datos.en(ecs.texto(v, "objeto"), ecs.en(desde))
            instancias.Pedidos = instancias.Pedidos + [instancias.Poner(que, t.Vec3(1.0, ecs.valor(v, "fuerza"), 0.0))]
            particulas.Pedidos = particulas.Pedidos + [particulas.Estallido(particulas.con(["rapidez": 3.0, "abre": 180.0, "mide": 0.1, "suma": 1.0]), "", desde, 30)]
            sonar.Pedidos = sonar.Pedidos + [sonar.en("abrir", desde)]
        }
    }
}
```

`todos` dice qué valores lleva cada sistema y cuánto valen si el objeto no los escribe. Cada `process` declara cuándo
corre (`on`), qué lee y qué cambia, y con eso Duna los ordena y los reparte entre hilos.

Para que corran hay que nombrarlos en `demo.duna`. Arriba, junto a los otros `use`:

```duna
use "juego/sistemas.duna"
```

y en `init`, junto a los otros `start`:

```duna
    start sistemas.gira
    start sistemas.lanza
```

Listo: `dunac run demo.duna -- isla`. Los cristales giran, se juntan al tocarlos, y con los tres la palanca lanza un cubo.

## 5. Que se empiece por ahí

En `juego/menus.duna`, el botón de partida nueva dice a qué escena va:

```duna
        menu.Boton("Nueva partida", menu.Nueva("isla")),
```

Y sin nada más, `dunac run demo.duna` abre el menú, y F5 y F9 guardan y cargan: qué cristales se juntaron se recuerda solo.

## 6. Repartirlo

```sh
dunac dist --glibc demo.duna
```

Arma una carpeta que anda sin instalar Duna. El nombre sale de `duna.toml`; ver el [README](../README.md#distribuir).

Si algo no anda, la consola dice qué archivo es y por qué.

## Para seguir

- Poner un modelo propio: un glTF en `modelos/`, y `"aspecto": {"modelo": "nombre"}`.
- Alguien con quien hablar: el objeto `vecino`, y una conversación en `datos/dialogos/`.
- Otra escena, con el objeto `puerta` o `umbral` para llegar.
- Todo lo que un objeto puede hacer sin programar: la [referencia](referencia.md).
