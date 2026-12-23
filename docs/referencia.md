# Referencia

Todo lo que se puede hacer con archivos, sin programar. Si algo está mal escrito, el motor dice en la consola qué archivo
es y qué esperaba. Los nombres de los archivos van sin extensión: `modelos/arbol.glb` es `"arbol"`.

- [Objetos](#objetos) · [Escenas](#escenas) · [Sistemas](#sistemas) · [Materiales](#materiales)
- [Diálogos](#diálogos) · [Sonido](#sonido) · [Idiomas](#idiomas) · [Partidas](#partidas) · [Opciones](#opciones)
- [El visor](#el-visor)

## Objetos

Un archivo por objeto, en `datos/objetos/`. Las tres partes son opcionales:

```json
{
  "aspecto": {"malla": "cubo", "material": "rojo"},
  "choque": {"forma": "caja", "medidas": [1, 1, 1]},
  "sistemas": {"fisica": {"masa": 2}}
}
```

También se describen con código, en `juego/bases.duna`. Si un objeto está en los dos lados, manda el archivo en lo que dice.

### Aspecto

- `{"malla": "cubo", "material": "rojo"}`: las mallas son `cubo`, de 1 m, y `persona`, de 1.8 m con el origen en los pies.
- `{"modelo": "zorro"}`: un glTF de `modelos/`, con sus materiales.

Un modelo animado dice qué animación usa para cada papel:

```json
{
  "modelo": "figura",
  "animaciones": {"quieto": "Quieto", "camina": "Camina", "corre": "Corre", "ataca": "Golpea"},
  "capas": {"ataca": "Torso"},
  "eventos": {"ataca": {"golpe": 0.35}}
}
```

Un personaje usa solo `quieto`, `camina`, `corre` y `salta`; los demás los pide un sistema. `capas` hace que un papel
mueva solo lo que cuelga de ese hueso: ataca con el torso mientras las piernas caminan. `eventos` avisa a los tantos
segundos. Los nombres de las animaciones se ven en el visor, con `v`.

### Choque

| `forma` | Lleva |
|---|---|
| `caja` | `medidas`: ancho, alto y largo |
| `esfera` | `radio` |
| `capsula` | `radio` y `alto`, contando las puntas |
| `malla` | nada, y usa los triángulos del aspecto; o `modelo`, para usar los de otro. Solo para lo que no cae |

Todas pueden llevar `centro`, `giro` (en grados), `friccion` (0.5) y `sensor` (`true`: no frena, solo se entera). Con
varias formas, `choque` es una lista. Las medidas son antes de aplicar la escala de la escena.

Sin el sistema `fisica`, lo que choca es fijo.

## Escenas

Un archivo por escena, en `datos/referencias/`:

```json
{
  "camara": "camara",
  "entorno": {"hora": 17, "niebla": 0.01},
  "refs": {
    "camara": {"base": "camara_sigue", "pos": [0, 2, -9]},
    "farol_1": {"base": "farol", "pos": [2, 0, 1], "giro": [0, 90, 0], "escala": [1, 2, 1],
                "sistemas": {"luz": {"alcance": 12}}}
  }
}
```

`camara` es el nombre de la referencia desde la que se mira. En `refs`, cada una dice su objeto (`base`) y su lugar;
`giro` y `escala` son opcionales, y `sistemas` cambia valores solo para esa. Solo se puede cambiar un sistema en el que
el objeto ya está.

### Entorno

| | |
|---|---|
| `hora` | de 0 a 24: de ahí salen el sol, el cielo y la luz |
| `dia` | con `hora`, cuántos minutos dura un día entero; sin él, la hora queda fija |
| `luz`, `fondo` | en vez de `hora`: hacia dónde está el sol, y el color del horizonte (de 0 a 255) |
| `sol`, `ambiente`, `suelo` | con `luz`: cuánta luz de cada color; pueden pasar de 1 |
| `niebla`, `altura_niebla` | cuánto tapa cada metro, y a cuántos metros de altura baja a un tercio |
| `exposicion`, `adaptar` | cuánta luz entra, y cuánto se acostumbra el ojo |
| `cerca` | desde cuántos metros se duerme lo lejano; 0, nunca |

### Mundos grandes

Una escena se puede armar con otras:

```json
"partes": {"bosque": {"escena": "bosque", "pos": [120, 0, 0]}}
```

De cada una vienen sus objetos, sin su cámara, su jugador ni su entorno, y su `arbol` pasa a llamarse `bosque/arbol`. Una
parte no puede tener partes, y no usa su luz horneada.

Con `cerca` en el entorno, lo que está más lejos no se dibuja ni se simula, y al acercarse sigue como estaba. Conviene
que la niebla tape el borde.

## Sistemas

Los que trae el motor. Entre paréntesis, cuánto vale cada cosa si no se dice; la lista exacta está en
`motor/datos/objetos.duna`.

### Física

| Sistema | Qué hace | Valores |
|---|---|---|
| `fisica` | cae, choca y se empuja | `masa` (1), `rebote` (0), `sin_giro` (0). Con masa 0 no se mueve |
| `junta` | lo une a otro, o al mundo | ver abajo |
| `agua` | lo que entra en su caja flota | `empuje` (1.7; con menos de 1 se hunde), `frena` (2), `x`, `z`: la corriente |
| `flota` | flota distinto que las demás | `empuje` (1.7) |

`junta` lleva `a` (el otro; vacío, el mundo), `clase` (`bola`, `bisagra`, `resorte` o `cuerda`) y `x`, `y`, `z`: por dónde,
desde su origen. Además:

- **bisagra**: `ex`, `ey` (1), `ez` son el eje; `desde` y `hasta`, los grados que gira; `gira` y `torque`, un motor.
- **resorte y cuerda**: `ax`, `ay`, `az` son el otro extremo; `largo` (0: la distancia al empezar); y el resorte,
  `ritmo` (2) y `amortigua` (0.2).

```json
"junta": {"clase": "bisagra", "x": -0.5, "desde": -100, "hasta": 100}
```

### Personajes

| Sistema | Qué hace | Valores |
|---|---|---|
| `personaje` | camina, salta y sube escalones. Necesita `fisica` y un choque | `velocidad` (4), `salto` (1), `escalon` (0.35), `pendiente` (50), `aire` (0.3), `pasos`: el sonido |
| `jugador` | lo maneja quien juega | `corre` (1.8), `sensibilidad` (1) |
| `persigue` | va con el jugador | `distancia` (2.5), `desde` (0: siempre), `rapidez` (1) |
| `ronda` | va de una referencia a otra | `por`: `"a, b, c"`, `rapidez` (0.4), `espera` (2) |
| `pasea` | da vueltas por ahí | `radio` (6) o `zona`, `rapidez` (0.35), `espera` (4) |
| `zona` | un lugar para pasear; mide lo que su escala | `costo` (1; menos, la prefieren) |
| `mirada` | sigue a alguien con la cabeza | `hueso`, `a` (vacío: el jugador), `alcance` (6), `hasta` (70 grados) |
| `pies` | apoya cada pie donde está el suelo | `izquierda`, `derecha`: `"Muslo.L, Pierna.L, Pie.L"`, `hasta` (0.35) |
| `muneco` | se desploma | `x`, `y`, `z`: con qué velocidad sale |

`mirada`, `pies` y `muneco` necesitan un modelo con huesos.

### Usar, abrir y recoger

| Sistema | Qué hace | Valores |
|---|---|---|
| `usable` | se usa con E, de cerca | `texto` (Usar), `distancia` (2.5), `sonido` |
| `recoge` | suma a un dato de la partida, y desaparece | `dato`, `cuanto` (1), `dice`, `sonido`, `queda` (1: no desaparece) |
| `pide` | no se usa ni se cruza sin un dato | `dato`, `cuanto` (1) o `es` (un texto), `gasta` (1: se lo queda), `dice`, `sonido` |
| `puerta` | lleva a otra escena | `escena`, `llegada`: la referencia donde se aparece |
| `habla` | empieza una conversación al usarlo | `dialogo` |

`recoge` y `puerta` funcionan al usarlos, si el objeto también es `usable`, o al tocarlos, si tiene un choque que es
`sensor`.

### Cámara, luz y sonido

| Sistema | Qué hace | Valores |
|---|---|---|
| `camara` | se puede mirar desde ahí | `fov` (70) |
| `sigue` | la cámara va con el jugador | `distancia` (4; 0, primera persona), `alto` (1.6) |
| `luz` | alumbra | `rojo`, `verde`, `azul`, `fuerza` (5), `alcance` (8), `angulo` (0: para todos lados), `baja`, `alto`, `sombra` (1) |
| `particulas` | fuego, humo, chispas | `cuantas` por segundo, `vida`, `rapidez`, `abre`, `radio`, `cae`, `frena`, `mide`, `termina`, `rojo`, `verde`, `azul`, `opacidad`, `suma` (1: brilla), `textura` |
| `suena` | suena siempre, donde está | `sonido`, `volumen` (1), `tono` (1), `lejos` (15) |
| `musica` | la música de la escena | `pieza`, `volumen` (1) |
| `pegado` | va con otro objeto | `a`, `hueso`; con hueso, `x`, `y`, `z` y `gx`, `gy`, `gz` desde él |

Para una espada en la mano: `"pegado": {"a": "guerrero", "hueso": "Mano.R", "y": 0.1}`.

## Materiales

En `datos/materiales.json`, que se relee mientras se juega:

```json
{
  "neon": {"color": [0.1, 0.1, 0.1], "emision": [0, 2, 3], "rugosidad": 0.4},
  "ladrillo": {"textura": "ladrillo", "repetir": [4, 2]}
}
```

`color` y `emision` van de 0 a 1, y con más de 1 en `emision` brilla; `rugosidad`, de 0 (espejo) a 1 (tiza); `metal`, 0 o 1.
Uno del modelo se cambia por su nombre.

Con código van en `datos/materiales.duna`. Ahí también se hace el agua, con el color, cuánto tapa por metro, las olas y la
espuma:

```duna
    "agua": recursos.agua(t.Vec3(0.12, 0.42, 0.45), 0.5, 1.0, 0.6),
```

El agua que se ve y la que hace flotar son dos cosas: el objeto `lago` tiene ese material y está en el sistema `agua`.

## Diálogos

Uno por archivo, en `datos/dialogos/`. Se empieza por `inicio`:

```json
{
  "inicio": {
    "quien": "Guardia",
    "dice": "Son 5 monedas, y tienes {monedas}.",
    "respuestas": [
      {"texto": "Aquí tienes", "si": {"monedas": 5}, "suma": {"monedas": -5, "llave": 1}, "va": "gracias"},
      {"texto": "Después vuelvo"}
    ]
  },
  "gracias": {"quien": "Guardia", "dice": "Toma la llave."}
}
```

| | |
|---|---|
| `dice` | lo que se lee; una lista son varias pantallas |
| `va` | la parte que sigue; sin ella, se termina |
| `si`, `sin` | la respuesta aparece si hay al menos tanto de cada dato, o si hay menos |
| `suma`, `pone` | cambian los datos de la partida |
| `avisa` | un texto para un sistema del juego |
| `si_no` | en una parte que lleva `si` o `sin`: a cuál ir si no se cumplen |

## Sonido

En `sonidos/`, los efectos, en wav o qoa, mejor cortos y de un canal. En `musica/`, las piezas largas, en qoa:
`dunac qoa pieza.wav` las convierte. Lo que se agrega se oye sin reiniciar.

## Idiomas

El juego se escribe en un idioma, y cada otro es un archivo de `datos/idiomas/`, con cada texto y cómo se lee ahí:

```json
{"idioma": "English", "Seguir": "Resume", "Tienes {monedas} monedas": "You have {monedas} coins"}
```

Vale para menús, diálogos y avisos. Al empezar se usa el del sistema, y se cambia en Opciones.

## Partidas

Se guardan en `partidas/`, desde el menú o con F5, y F9 vuelve a la última rápida. De cada escena se recuerda lo que
cambió: qué se movió, qué se recogió y los valores de cada sistema. Lo demás sale de los archivos, así que se puede seguir
editando el juego sin perder las partidas. Si se cambia el nombre de una referencia, se olvida lo que tenía.

## Opciones

En `opciones.json`, y se cambian desde el menú. Las de imagen:

| Opción | Qué hace |
|---|---|
| Resolución | la de la escena; los textos y menús no cambian |
| Sombras | cuán nítidas |
| Reflejos | de lo que está en pantalla, en pisos pulidos y en el agua |
| Rayos de sol | en la niebla |
| Sombra en los rincones | donde se juntan las cosas |
| Suavizado de bordes | rápido (FXAA), entre cuadros (TAA) o ninguno. Entre cuadros limpia el grano de los demás efectos |

Para una GPU lenta: menos resolución y sombras, y apagar los tres efectos con el suavizado en Rápido, que ahorra una
pasada entera.

F3 muestra los cuadros por segundo, cuántas cosas se dibujan y cuántos cuerpos se mueven.

## El visor

```sh
dunac run visor.duna -- isla             # una escena
dunac run visor.duna -- objeto cristal   # un objeto, para ajustar con qué choca
```

| | |
|---|---|
| clic | elegir, y arrastrar las flechas. Con ctrl, de a pasos |
| 1, 2, 3 | mover, girar, escalar |
| botón derecho | mirar; con WASD, Q y E se vuela |
| p, c, r | poner un objeto, copiar el elegido, quitarlo |
| i | los valores de lo elegido, o la luz del lugar |
| h, k | ver con qué choca cada cosa, y por dónde se puede caminar |
| n, m | atrasar y adelantar la hora |
| b | hornear la luz de lo que no se mueve |
| enter | abrir el objeto de lo elegido |
| u | deshacer |

La lista completa está al principio de `visor.duna`. La luz horneada hay que repetirla si después se mueve algo fijo o una
lámpara; el juego avisa si quedó vieja.
