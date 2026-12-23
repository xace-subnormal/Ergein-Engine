// fino.glsl: lo que se sabe de la escena por su profundidad, y los reflejos de lo que está en pantalla
uniform vec4 lente;
uniform mat4 mirada;
uniform vec4 fino;          // y: número de cuadro; z: si hay cuadro anterior
uniform vec4 efectos;       // cuáles se usan: rincones, reflejos, rayos de sol, y mezclar cuadros

const float alcance = 300.0;        // el de render.duna
float metros(sampler2D mapa, vec2 uv) {
    vec3 t = textureLod(mapa, uv, 0.0).rgb;
    return dot(t, vec3(1.0, 1.0 / 255.0, 1.0 / 65025.0)) * alcance;
}

// Desde la cámara, en sus ejes: x a la derecha, y arriba, z adelante
vec3 visto(vec2 uv, float z) { return vec3((uv.x * 2.0 - 1.0) * lente.x, (1.0 - uv.y * 2.0) * lente.y, 1.0) * z; }
vec2 en_uv(vec3 q) { return vec2(q.x / lente.x, -q.y / lente.y) / q.z * 0.5 + 0.5; }

// Distinto en cada cuadro, para que el promedio de varios sea parejo
float azar(vec2 p) { return fract(52.9829189 * fract(dot(p + 5.588238 * mod(fino.y, 64.0), vec2(0.06711056, 0.00583715)))); }

// Sigue un rayo por la pantalla: dónde toca algo, y en z cuánto vale (0: no tocó)
vec3 seguir_rayo(sampler2D mapa, vec3 q, vec3 d, float azar_) {
    float paso = 0.06 + q.z * 0.02;
    float x = paso * (0.3 + azar_);
    float antes = 0.0;
    for (int i = 0; i < 24; i++) {
        vec3 s = q + d * x;
        if (s.z < 0.05) break;
        vec2 uv = en_uv(s);
        if (max(abs(uv.x - 0.5), abs(uv.y - 0.5)) > 0.5) break;
        float falta = s.z - metros(mapa, uv);
        if (falta > 0.0 && falta < paso * 1.5 + 0.05) {
            // más fino entre los dos últimos pasos
            float a = antes, b = x;
            for (int k = 0; k < 4; k++) {
                float m = (a + b) * 0.5;
                vec3 e = q + d * m;
                if (e.z > metros(mapa, en_uv(e))) b = m; else a = m;
            }
            uv = en_uv(q + d * b);
            vec2 l = abs(uv - 0.5) * 2.0;
            return vec3(uv, (1.0 - smoothstep(0.8, 1.0, max(l.x, l.y))) * (1.0 - float(i) / 24.0 * 0.5));
        }
        antes = x;
        paso *= 1.17;
        x += paso;
    }
    return vec3(0.0);
}
