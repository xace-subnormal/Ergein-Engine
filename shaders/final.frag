// final.frag: de la escena a la pantalla: bordes suaves, resplandor, exposición y color de película
in vec2 coord;
uniform float exposicion;
uniform float adaptar;
uniform float bordes;       // 0 sin suavizar; 1 aquí, con FXAA; 2 ya vienen suaves de compuesta.frag
uniform sampler2D texture0;
out vec4 salida;
#incluir comun.glsl

float gris(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }

// Suaviza los escalones de los bordes, a lo largo del borde (FXAA)
vec3 suave() {
    vec2 t = 1.0 / vec2(textureSize(texture0, 0));
    vec3 m = textureLod(texture0, coord, 0.0).rgb;
    float a = gris(textureLod(texture0, coord + vec2(-t.x, -t.y), 0.0).rgb);
    float b = gris(textureLod(texture0, coord + vec2(t.x, -t.y), 0.0).rgb);
    float d = gris(textureLod(texture0, coord + vec2(-t.x, t.y), 0.0).rgb);
    float e = gris(textureLod(texture0, coord + vec2(t.x, t.y), 0.0).rgb);
    float g = gris(m);
    float lo = min(g, min(min(a, b), min(d, e)));
    float hi = max(g, max(max(a, b), max(d, e)));
    if (hi - lo < max(0.03, hi * 0.1)) return m;
    vec2 dir = vec2(-((a + b) - (d + e)), (a + d) - (b + e));
    float menor = min(abs(dir.x), abs(dir.y)) + max((a + b + d + e) * 0.03, 0.008);
    dir = clamp(dir / menor, vec2(-8.0), vec2(8.0)) * t;
    vec3 c1 = (textureLod(texture0, coord - dir / 6.0, 0.0).rgb + textureLod(texture0, coord + dir / 6.0, 0.0).rgb) * 0.5;
    vec3 c2 = c1 * 0.5 + (textureLod(texture0, coord - dir * 0.5, 0.0).rgb + textureLod(texture0, coord + dir * 0.5, 0.0).rgb) * 0.25;
    float k = gris(c2);
    return k < lo || k > hi ? c1 : c2;
}

// Le devuelve el filo que pierde al mezclar cuadros
vec3 nitida() {
    vec2 t = 1.0 / vec2(textureSize(texture0, 0));
    vec3 m = textureLod(texture0, coord, 0.0).rgb;
    vec3 a = textureLod(texture0, coord + vec2(t.x, 0.0), 0.0).rgb;
    vec3 b = textureLod(texture0, coord - vec2(t.x, 0.0), 0.0).rgb;
    vec3 c = textureLod(texture0, coord + vec2(0.0, t.y), 0.0).rgb;
    vec3 d = textureLod(texture0, coord - vec2(0.0, t.y), 0.0).rgb;
    return clamp(m + (m - (a + b + c + d) * 0.25) * 0.35, min(m, min(min(a, b), min(c, d))), max(m, max(max(a, b), max(c, d))));
}

// La GPU ya hizo versiones chicas de la escena: cada una es un desenfoque más ancho, gratis
vec3 borrosa(float nivel) {
    vec2 t = exp2(nivel) / vec2(textureSize(texture0, 0));
    return (decodificar(textureLod(texture0, coord + t * vec2(0.5, 0.25), nivel).rgb)
        + decodificar(textureLod(texture0, coord + t * vec2(-0.25, 0.5), nivel).rgb)
        + decodificar(textureLod(texture0, coord + t * vec2(-0.5, -0.25), nivel).rgb)
        + decodificar(textureLod(texture0, coord + t * vec2(0.25, -0.5), nivel).rgb)) * 0.25;
}

vec3 pelicula(vec3 x) { return clamp(x * (2.51 * x + 0.03) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }

void main() {
    vec3 c = decodificar(bordes > 1.5 ? nitida() : bordes > 0.5 ? suave() : textureLod(texture0, coord, 0.0).rgb);
    vec3 halo = borrosa(2.0) * 0.3 + borrosa(3.0) * 0.3 + borrosa(4.0) * 0.2 + borrosa(5.0) * 0.2;
    c = mix(c, halo, 0.07);
    // el nivel más chico es el promedio de todo: cuánta luz entra al ojo
    float promedio = gris(decodificar(textureLod(texture0, vec2(0.5), 20.0).rgb));
    c *= exposicion * mix(1.0, clamp(0.25 / max(promedio, 0.001), 0.4, 2.0), adaptar);
    vec2 q = coord - 0.5;
    c *= 1.0 - dot(q, q) * 0.45;
    salida = vec4(pow(pelicula(c * 0.8), vec3(1.0 / 2.2)) + ruido(gl_FragCoord.xy) / 255.0, 1.0);
}
