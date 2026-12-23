// particulas.frag: una mancha suave, o una textura con su transparencia
in vec2 desde_centro;
flat in vec4 color;
uniform vec3 alumbra;
uniform float con_textura;
uniform sampler2D texture0;
out vec4 salida;
#incluir comun.glsl

void main() {
    vec4 t = texture(texture0, vec2(desde_centro.x, -desde_centro.y) * 0.5 + 0.5);
    float borde = max(1.0 - dot(desde_centro, desde_centro), 0.0);
    vec4 c = con_textura > 0.5 ? t * color : vec4(color.rgb, color.a * borde * borde);
    if (c.a < 0.004) discard;
    salida = vec4(codificar(lineal(c.rgb) * alumbra), c.a);
}
