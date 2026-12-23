# Programar sistemas

Un sistema es un proceso de Duna que trabaja con los objetos que lo nombran. Esta página muestra cómo se escribe uno y
las cosas que más se necesitan. Conviene haber hecho antes [Tu primer juego](guia.md).

## Lo mínimo

1. En `todos`, de `juego/sistemas.duna`: el nombre, y sus valores de siempre. Si lleva textos,
   `ecs.Valores(["fuerza": 6.0], ["objeto": ""])`.
2. El `process`.
3. En `demo.duna`, su `start`.

```duna
// Lo que está en "gira" da vueltas sobre sí mismo, tantos grados por segundo
process gira
    on     changed(ecs.Cuadro)
    read   ecs.Cuadro, ecs.Miembros
    update ecs.Transforms
= {
    ecs.Transforms = ecs.con(ecs.Transforms, ecs.miembros(ecs.Miembros, "gira"), (tr, v) =>
        tr with { rot: q.normalize(q.mul(q.axis_angle(v3.J, math.radians(ecs.valor(v, "velocidad")) * ecs.Cuadro.dt), tr.rot)) })
}
```

Un objeto entra con `"sistemas": {"gira": {"velocidad": 90}}`, y en la escena cada uno puede tener su propio valor.

- `ecs.miembros(ecs.Miembros, "gira")` da los que están, cada uno por su id y con sus valores.
- `ecs.valor(v, "velocidad")` y `ecs.texto(v, "objeto")` leen un valor.
- `ecs.Cuadro.dt` son los segundos del último cuadro. Con un menú abierto el juego se detiene y `ecs.Cuadro` no cambia:
  conviene usarlo en vez de `Frame`.

## Qué se puede leer y cambiar

| Dato | Qué es |
|---|---|
| `ecs.Transforms` | dónde está cada cosa: `pos`, `rot`, `escala` |
| `ecs.Miembros` | quién está en cada sistema, y con qué valores |
| `ecs.Visibles`, `ecs.Luces` | cómo se ve, y su luz |
| `ecs.Entorno`, `ecs.CamaraActiva` | la luz del lugar, y el id de la cámara |
| `fisica.Cuerpos` | la masa y la velocidad (`vel`) de lo que se mueve |
| `fisica.Toques` | qué toca a qué |
| `jugador.Quien` | el id del jugador, o -1 |
| `partida.Datos` | monedas, misiones: lo que no es de ningún objeto |
| `instancias.Origenes` | de qué referencia salió cada id |

## Si aparece un ciclo entre procesos

Pasa cuando un proceso lee lo que otro escribe, y ese otro lee lo que escribe el primero. Duna no compila y dice cuáles son:

```
error: hay un ciclo entre procesos: particulas.largar → sistemas.lanza → pegar.llevar → particulas.largar
```

Se corta con `unsafe process` en el propio: corre antes que los demás, con los datos del cuadro anterior. Para casi todo
lo de un juego, esa sesentava de segundo no se nota.

## Recetas

Los `use` de cada una salen de los nombres: `controles` es `motor/datos/controles.duna`, `rayo` es
`motor/fisica/rayo.duna`, y así. Cada archivo del motor empieza explicando cómo se usa.

### Poner cosas, chispas y sonidos

```duna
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

`instancias.poner("bala", ecs.en(p))` es más corto si no hace falta velocidad, y `instancias.Quitar(id)` quita. Los
pedidos se cumplen al empezar el cuadro siguiente.

### Una tecla propia

Se agrega en `juego/nivel.duna`, dentro de `preparar` (con `controles.Todas` en su `write`), y aparece sola en el menú de
controles:

```duna
    controles.Todas = controles.del_motor + [controles.Accion("atacar", "Atacar", "f", "mando y")]
```

El sistema pregunta por la acción, no por la tecla:

```duna
process atacar
    on     changed(ecs.Cuadro)
    read   ecs.Cuadro, controles.Acciones, jugador.Quien
    update animar.Acciones
= {
    if lists.has(controles.Acciones, "atacar") and jugador.Quien >= 0 {
        animar.Acciones = animar.Acciones with [jugador.Quien: animar.Accion("ataca", false)]
    }
}
```

El papel `ataca` tiene que estar en las `animaciones` del aspecto; el objeto `figura` de la plantilla lo tiene.

### Qué hay adelante

```duna
unsafe process disparar
    on     each(Key)
    read   Key, ecs.Transforms, ecs.CamaraActiva, jugador.Quien, fisica.Cuerpos, fisica.Colisionadores
    update instancias.Pedidos
= {
    if Key == "r" {
        let camara = ecs.Transforms[ecs.CamaraActiva] else ecs.sin_transform
        let is = paso.items(ecs.Transforms, fisica.Cuerpos, fisica.Colisionadores)
        let d = rayo.lanzar(is, camara.pos, q.rotate(camara.rot, v3.K), 50.0, [jugador.Quien])
        if d.id >= 0 and contains(fisica.Cuerpos, d.id) { instancias.Pedidos = instancias.Pedidos + [instancias.Quitar(d.id)] }
    }
}
```

### Un menú que hace algo

En `juego/menus.duna`:

```duna
    "tienda": menu.Menu("Tienda", [
        menu.Boton("Pan: 2 monedas", menu.Avisar("pan")),
        menu.Boton("Salir", menu.Volver),
    ], false),
```

Se abre con `menu.Abiertos = menu.Abiertos + ["tienda"]`, y esto lo atiende:

```duna
process comprar
    on     each(menu.Hecho)
    read   menu.Hecho
    update partida.Datos
= {
    match menu.Hecho {
        Avisar(que) => {
            let tiene = ecs.valor(partida.Datos, "monedas")
            if que == "pan" and tiene >= 2.0 {
                partida.Datos = ecs.encima(partida.Datos, ecs.numeros(["monedas": tiene - 2.0, "panes": ecs.valor(partida.Datos, "panes") + 1.0]))
            }
        }
        else => {}
    }
}
```

### Un diálogo que cambia algo, y pasar a otra escena

Si una respuesta del diálogo lleva `"avisa": "zarpar"`:

```duna
process viajar
    on     each(charla.Avisado)
    read   charla.Avisado
    write  escenas.Pedida
= {
    if charla.Avisado == "zarpar" { escenas.Pedida = escenas.Destino("paseo", "frente_puerta") }
}
```

El jugador aparece donde está la referencia `frente_puerta` de esa escena.

### Mandar a alguien a un lugar

```duna
unsafe process llamar
    on     each(Key)
    read   Key, ecs.Miembros, ecs.Transforms, jugador.Quien
    update andar.Ordenes
= {
    if Key == "t" {
        let donde = (ecs.Transforms[jugador.Quien] else ecs.sin_transform).pos
        andar.Ordenes = fold(keys(ecs.miembros(ecs.Miembros, "pasea")), andar.Ordenes, (os, id) => os with [id: andar.Orden(donde, 1.0)])
    }
}
```

Va esquivando lo que hay en el medio. Al llegar, su id se publica en `andar.Llego`.

### Que algo quede guardado

La partida recuerda sola qué se movió, qué se quitó o se puso, y los valores de cada sistema. Entonces, lo que cambie
de estado conviene tenerlo en un valor:

```duna
unsafe process abrir
    on     each(usar.Usado)
    read   usar.Usado
    update ecs.Miembros
= {
    if contains(ecs.miembros(ecs.Miembros, "baul"), usar.Usado) {
        ecs.Miembros = ecs.con_valor(ecs.Miembros, "baul", usar.Usado, "abierto", 1.0)
    }
}
```

Lo que un sistema tenga en su propia `arena` no se guarda.

## Pruebas

Un archivo que termina en `_test.duna` puede llevar pruebas, y se corren con `dunac test juego`. Sirven mejor para
funciones puras: conviene que el proceso solo lea, llame a una función y escriba. Las del motor son buenos ejemplos.

Para probar el juego sin tocarlo, y quedarse con el último cuadro:

```sh
DUNA_FRAMES=300 DUNA_KEYS="20-140:w;150-152:e" DUNA_CAPTURE=final.ppm dunac run demo.duna -- isla
```
