// sombra.frag: la distancia repartida en tres canales de 8 bits
in vec2 coord;
in float distancia;
in vec3 adentro;
uniform float corte;
uniform sampler2D texture0;
out vec4 salida;

void main() {
    if (adentro.z > 0.0 && max(abs(adentro.x), abs(adentro.y)) > adentro.z) discard;
    if (corte > 0.0 && texture(texture0, coord).a < corte) discard;
    vec3 e = fract(clamp(distancia, 0.0, 0.99999) * vec3(1.0, 255.0, 65025.0));
    salida = vec4(e.x - e.y / 255.0, e.y - e.z / 255.0, e.z, 1.0);
}
