# Para arreglar en Duna

Lo que el motor necesita y depende del runtime o de `dunac`, no de este repo. Los seis puntos que había (pantalla
completa, `dist` para glibc, nombres de teclas según el teclado, teclas sin nombre, `exclude` y mando por cuadros)
están en la 0.14.3.

## Pendiente

1. **Cuánto tarda cada proceso.** El medidor (F3, `motor/ecs/medidor.duna`) solo puede mostrar el cuadro entero: un
   programa no puede saber cuánto tardó cada proceso, y `DUNA_TRACE=1` muestra las oleadas pero no los tiempos.
   Serviría un dato del sistema de solo lectura, por ejemplo `Timings: [string: float]`, los segundos que tardó cada
   proceso en el último cuadro, y mejor si solo se mide cuando algún proceso lo lee. También el tiempo de GPU, si
   se puede.
