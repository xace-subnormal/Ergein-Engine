// agua.frag: olas que solo mueven el brillo, más opaca cuanto más honda, espuma en la orilla, y
// reflejos del cielo y de lo que está en pantalla. Ver recursos.agua
in vec3 p;
in vec3 n;
in vec4 en_pantalla;
uniform vec4 color;
uniform float turbia;
uniform float olas;
uniform float espuma;
uniform sampler2D texture0; // la profundidad
uniform sampler2D texture1; // el cuadro anterior
out vec4 salida;
#incluir comun.glsl
#incluir luz.glsl
#incluir fino.glsl

// La pendiente de cinco olas que van cada una para su lado
vec2 pendiente(vec2 q, float t) {
    vec2 s = vec2(0.0);
    vec2 d = vec2(0.8, 0.6);
    float k = 1.1, a = 0.05;
    for (int i = 0; i < 5; i++) {
        s += d * cos(dot(d, q) * k + t * sqrt(9.8 * k) * 0.5) * a * k;
        d = vec2(d.x * -0.737 - d.y * 0.676, d.x * 0.676 - d.y * 0.737);
        k *= 1.83;
        a *= 0.5;
    }
    return s;
}

void main() {
    vec3 v = ojo.xyz - p;
    float lejos = length(v);
    v /= lejos;
    vec3 nn = normalize(n);
    // de las caras de atrás solo importa la superficie, vista desde abajo del agua
    if (dot(nn, v) < 0.0 && nn.y < 0.7) discard;
    if (nn.y > 0.7) {
        vec2 s = pendiente(p.xz, ojo.w) * olas / (1.0 + lejos * 0.03);
        nn = normalize(vec3(-s.x, 1.0, -s.y));
    }
    if (dot(nn, v) < 0.0) nn = -nn;
    float z = en_pantalla.w;
    vec2 uv = en_pantalla.xy / z * vec2(0.5, -0.5) + 0.5;
    float honda = max(metros(texture0, uv) - z, 0.0) * lejos / z;
    float tapa = 1.0 - exp(-honda * turbia);

    float x = 1.0 - max(dot(nn, v), 0.0);
    float f = 0.02 + 0.98 * x * x * x * x * x;
    vec3 rf = reflect(-v, nn);
    rf.y = abs(rf.y);
    vec3 espejo = cielo(rf);
    if (efectos.y > 0.5 && fino.z > 0.5) {
        vec3 q = transpose(mat3(mirada)) * (p - ojo.xyz);
        vec3 t = seguir_rayo(texture0, q, transpose(mat3(mirada)) * rf, azar(gl_FragCoord.xy));
        espejo = mix(espejo, decodificar(textureLod(texture1, t.xy, 0.0).rgb), t.z);
    }
    vec3 suya = lineal(color.rgb) * (ambiente.rgb + sol_color.rgb * max(sol.y, 0.0) * 0.35);
    float orilla = espuma * (1.0 - smoothstep(0.0, 0.25 + 0.1 * sin(ojo.w * 1.3 + p.x * 2.0 + p.z * 1.7), honda));
    suya = mix(suya, ambiente.rgb + sol_color.rgb * 0.3, orilla);
    tapa = max(tapa, orilla * 0.7);
    float a = 1.0 - (1.0 - tapa) * (1.0 - f);
    salida = vec4(codificar(con_niebla(mix(suya, espejo, f / max(a, 0.001) * step(0.001, f)), p)), clamp(a, 0.0, 1.0));
}
