// interfaz.vert: lo que va pegado a la pantalla. Cada copia es un rectángulo; ver
// motor/interfaz/pintar.duna
layout(location = 0) in vec3 pos;
layout(location = 8) in vec4 caja;      // esquina de arriba a la izquierda, ancho y alto
layout(location = 9) in vec4 en;        // qué parte de la textura
layout(location = 10) in vec4 tinte;
layout(location = 11) in vec4 forma;    // clase (0 panel, 1 letra, 2 imagen), radio y borde
uniform vec2 pantalla;
out vec2 coord;
out vec2 desde_centro;
flat out vec2 mitad;
flat out vec4 color;
flat out vec4 como;

void main() {
    vec2 q = vec2(pos.x, -pos.y) * 0.5 + 0.5;
    vec2 p = (caja.xy + q * caja.zw) / pantalla;
    coord = mix(en.xy, en.zw, q);
    mitad = caja.zw * 0.5;
    desde_centro = (q - 0.5) * caja.zw;
    color = tinte;
    como = forma;
    gl_Position = vec4(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0, -0.999, 1.0);
}
