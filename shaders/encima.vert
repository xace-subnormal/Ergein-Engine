// encima.vert: como solido, pero va directo a la pantalla y nada lo tapa (el gizmo)
layout(location = 0) in vec3 pos;
layout(location = 8) in vec4 m0;
layout(location = 9) in vec4 m1;
layout(location = 10) in vec4 m2;
layout(location = 11) in vec4 m3;
uniform mat4 camara;

void main() {
    gl_Position = camara * mat4(m0, m1, m2, m3) * vec4(pos, 1.0);
    // aprieta la profundidad contra el plano cercano
    gl_Position.z = gl_Position.z * 0.01 - gl_Position.w * 0.99;
}
