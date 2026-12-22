// solido.vert: un color parejo, sin luz (la grilla y las marcas del visor)
layout(location = 0) in vec3 pos;
uniform mat4 camara;
uniform mat4 modelo;

void main() {
    gl_Position = camara * modelo * vec4(pos, 1.0);
}
