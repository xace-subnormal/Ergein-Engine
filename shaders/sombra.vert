// sombra.vert: la escena vista desde una luz; guarda a qué distancia está lo más cercano
layout(location = 0) in vec3 pos;
layout(location = 2) in vec2 uv;
layout(location = 8) in vec4 m0;
layout(location = 9) in vec4 m1;
layout(location = 10) in vec4 m2;
layout(location = 11) in vec4 m3;
layout(location = 12) in vec4 lugar;
#ifdef HUESOS
uniform sampler2D texture1;
#incluir huesos.glsl
#endif
uniform mat4 desde_luz;
uniform vec4 casilla;       // qué parte de la textura le toca: escala y corrimiento; z: el alcance, o 0 si es el sol; w: 1 si es toda, vista desde la cámara
uniform vec2 repetir;
out vec2 coord;
out float distancia;
out vec3 adentro;

void main() {
    vec4 q = vec4(pos, 1.0);
#ifdef HUESOS
    q.xyz = q * mover(texture1, lugar);
#endif
    q = desde_luz * mat4(m0, m1, m2, m3) * q;
    coord = uv * repetir;
    distancia = casilla.z > 0.0 ? q.w / casilla.z : q.z * 0.5 + 0.5;
    bool una = casilla.z > 0.0 && casilla.w < 0.5;
    adentro = vec3(q.xy, una ? q.w : 0.0);
    float k = una ? 0.5 : 1.0;
    gl_Position = vec4(q.xy * k + casilla.xy * q.w, q.zw);
}
