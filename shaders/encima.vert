// encima.vert: como solido, pero nada lo tapa (el gizmo)
layout(location = 0) in vec3 pos;
uniform mat4 camara;
uniform mat4 modelo;

void main() {
    gl_Position = camara * modelo * vec4(pos, 1.0);
    // aprieta la profundidad contra el plano cercano
    gl_Position.z = gl_Position.z * 0.01 - gl_Position.w * 0.99;
}
