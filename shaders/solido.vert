// solido.vert: un color parejo, sin luz (la grilla y las marcas del visor)
layout(location = 0) in vec3 pos;
layout(location = 8) in vec4 m0;
layout(location = 9) in vec4 m1;
layout(location = 10) in vec4 m2;
layout(location = 11) in vec4 m3;
uniform mat4 camara;

void main() {
    gl_Position = camara * mat4(m0, m1, m2, m3) * vec4(pos, 1.0);
}
