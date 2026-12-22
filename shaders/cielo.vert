// cielo.vert: un cuadro en el fondo de todo
layout(location = 0) in vec3 pos;
uniform vec4 lente;         // cuánto se abre la vista a lo ancho y a lo alto
uniform mat4 mirada;        // los ejes de la cámara
out vec3 hacia;

void main() {
    hacia = mat3(mirada) * vec3(pos.xy * lente.xy, 1.0);
    gl_Position = vec4(pos.xy, 0.99999, 1.0);
}
