// modelo.vert: con texturas; lo usan los modelos y los materiales con textura
layout(location = 0) in vec3 pos;
layout(location = 1) in vec3 normal;
layout(location = 2) in vec2 uv;
layout(location = 3) in vec3 color_v;
uniform mat4 camara;
uniform mat4 modelo;
uniform vec2 repetir;
out vec3 n;
out vec2 coord;
out vec3 c;

void main() {
    // la inversa traspuesta: las normales siguen bien con una escala distinta por eje
    n = transpose(inverse(mat3(modelo))) * normal;
    coord = uv * repetir;
    c = color_v;
    gl_Position = camara * modelo * vec4(pos, 1.0);
}
