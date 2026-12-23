// interfaz.frag
in vec2 coord;
in vec2 desde_centro;
flat in vec2 mitad;
flat in vec4 color;
flat in vec4 como;
uniform sampler2D texture0;
out vec4 salida;

void main() {
    if (como.x < 0.5) {
        // distancia al borde de un rectángulo de puntas redondas
        vec2 q = abs(desde_centro) - mitad + como.y;
        float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - como.y;
        salida = vec4(color.rgb, color.a * clamp(0.5 - d / fwidth(d), 0.0, 1.0));
    } else if (como.x < 1.5) {
        float d = texture(texture0, coord).r;
        float suave = max(fwidth(d) * 0.75, 0.001);
        float dentro = smoothstep(0.5 - suave, 0.5 + suave, d);
        // borde: un contorno oscuro, para leerla sobre cualquier fondo
        float hasta = 0.5 - como.z;
        float fuera = como.z > 0.0 ? smoothstep(hasta - suave, hasta + suave, d) : dentro;
        salida = vec4(color.rgb * mix(0.0, 1.0, dentro / max(fuera, 0.001)), color.a * fuera);
    } else {
        salida = texture(texture0, coord) * color;
    }
}
