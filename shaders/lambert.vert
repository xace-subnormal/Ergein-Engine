// lambert.vert
layout(location = 0) in vec3 pos;
layout(location = 1) in vec3 normal;
layout(location = 3) in vec3 color_v;
uniform mat4 camara;
uniform mat4 modelo;
out vec3 n;
out vec3 c;

void main() {
    n = mat3(modelo) * normal;
    c = color_v;
    gl_Position = camara * modelo * vec4(pos, 1.0);
}
