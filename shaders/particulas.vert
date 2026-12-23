// particulas.vert: cada copia es una mancha que mira a la cámara; ver motor/ecs/particulas.duna
layout(location = 0) in vec3 pos;
layout(location = 8) in vec4 lugar;     // el centro, y cuánto mide
layout(location = 9) in vec4 tinte;
uniform mat4 camara;
uniform mat4 mirada;
out vec2 desde_centro;
flat out vec4 color;

void main() {
    desde_centro = pos.xy;
    vec3 p = lugar.xyz + (mirada[0].xyz * pos.x + mirada[1].xyz * pos.y) * lugar.w * 0.5;
    gl_Position = camara * vec4(p, 1.0);
    // muy cerca de la cámara se borra, para que no tape todo de golpe
    color = vec4(tinte.rgb, tinte.a * smoothstep(0.15, 0.9, (camara * vec4(lugar.xyz, 1.0)).w));
}
