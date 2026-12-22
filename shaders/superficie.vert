// superficie.vert: todo lo que recibe luz. Cada copia trae su matriz
layout(location = 0) in vec3 pos;
layout(location = 1) in vec3 normal;
layout(location = 2) in vec2 uv;
layout(location = 3) in vec3 color_v;
layout(location = 8) in vec4 m0;
layout(location = 9) in vec4 m1;
layout(location = 10) in vec4 m2;
layout(location = 11) in vec4 m3;
uniform mat4 camara;
uniform vec2 repetir;
out vec3 p;
out vec3 n;
out vec2 coord;
out vec3 c;
out vec4 en_pantalla;

void main() {
    vec4 w = mat4(m0, m1, m2, m3) * vec4(pos, 1.0);
    p = w.xyz;
    // con una escala distinta por eje las normales se dividen por ella: basta el largo al cuadrado
    vec3 e = vec3(dot(m0.xyz, m0.xyz), dot(m1.xyz, m1.xyz), dot(m2.xyz, m2.xyz));
    n = mat3(m0.xyz, m1.xyz, m2.xyz) * (normal / max(e, vec3(1e-8)));
    coord = uv * repetir;
    c = color_v;
    gl_Position = camara * w;
    en_pantalla = gl_Position;
}
