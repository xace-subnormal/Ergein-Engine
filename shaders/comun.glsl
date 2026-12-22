// comun.glsl: lo que comparten los shaders de la escena.
// La escena se dibuja en una textura de 8 bits por canal, que cualquier GPU tiene. Para que
// quepa luz más fuerte que el blanco se guarda codificada: e = raíz(x / (1 + x))
vec3 lineal(vec3 c) { return pow(max(c, vec3(0.0)), vec3(2.2)); }
vec3 codificar(vec3 x) {
    x = max(x, vec3(0.0));
    return sqrt(x / (1.0 + x));
}
vec3 decodificar(vec3 e) {
    vec3 q = min(e * e, vec3(0.992));
    return q / (1.0 - q);
}
// Ruido parejo de menos de un nivel: evita las bandas en los degradados
float ruido(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))) - 0.5; }
