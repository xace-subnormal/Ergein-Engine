// agua.vert
layout(location = 0) in vec3 pos;
layout(location = 1) in vec3 normal;
layout(location = 8) in vec4 m0;
layout(location = 9) in vec4 m1;
layout(location = 10) in vec4 m2;
layout(location = 11) in vec4 m3;
uniform mat4 camara;
out vec3 p;
out vec3 n;
out vec4 en_pantalla;

void main() {
    vec4 w = mat4(m0, m1, m2, m3) * vec4(pos, 1.0);
    p = w.xyz;
    n = mat3(m0.xyz, m1.xyz, m2.xyz) * (normal / max(vec3(dot(m0.xyz, m0.xyz), dot(m1.xyz, m1.xyz), dot(m2.xyz, m2.xyz)), vec3(1e-8)));
    en_pantalla = camara * w;
    gl_Position = en_pantalla;
}
