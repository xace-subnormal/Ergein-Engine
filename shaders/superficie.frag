// superficie.frag: materiales con rugosidad y metal (GGX), sol con sombra, hasta 48 luces a la vista,
// cielo y niebla. texture0 color, 1 emisión, 2 relieve, 3 oclusión, rugosidad y metal
in vec3 p;
in vec3 n;
in vec2 coord;
in vec3 c;
in vec4 en_pantalla;
in vec3 donde;
uniform vec4 color;
uniform vec3 emision;
uniform float corte;
uniform float parejo;
uniform float rugosidad;
uniform float metal;
uniform float relieve;
uniform float oclusion;
uniform float opaco;       // 1 si no es transparente: entonces la opacidad dice cuánto refleja
uniform sampler2D texture0;
uniform sampler2D texture1;
uniform sampler2D texture2;
uniform sampler2D texture3;
uniform sampler2D texture4;
uniform sampler2D texture5;
uniform sampler2D texture6;
uniform sampler2D texture7;
out vec4 salida;
#incluir comun.glsl
#incluir luz.glsl

struct Material { vec3 difuso; vec3 f0; float a2; float k; };

// La luz que sale hacia v de una que llega de l: la parte mate y el brillo
vec3 reflejar(Material m, vec3 n, vec3 v, float nv, vec3 l) {
    float nl = max(dot(n, l), 0.0);
    if (nl <= 0.0) return vec3(0.0);
    vec3 h = normalize(v + l);
    float nh = max(dot(n, h), 0.0);
    float d = nh * nh * (m.a2 - 1.0) + 1.0;
    float brillo = m.a2 / (d * d) / (4.0 * mix(nl, 1.0, m.k) * mix(nv, 1.0, m.k));
    float x = 1.0 - max(dot(v, h), 0.0);
    float x2 = x * x;
    vec3 f = m.f0 + (1.0 - m.f0) * x2 * x2 * x;
    return (m.difuso * (1.0 - f) + min(f * brillo, vec3(40.0))) * nl;
}

float guardado(vec3 t) { return dot(t, vec3(1.0, 1.0 / 255.0, 1.0 / 65025.0)); }

// Cuánta luz pasa: 9 comparaciones suavizadas, con 16 lecturas. t es la esquina en texeles
float pasa(sampler2D mapa, vec2 uv, float z, vec2 desde, vec2 hasta) {
    vec2 t = uv * vec2(textureSize(mapa, 0)) - 1.5;
    vec2 b = floor(t);
    vec2 f = t - b;
    vec4 px = vec4(1.0 - f.x, 1.0, 1.0, f.x);
    vec4 py = vec4(1.0 - f.y, 1.0, 1.0, f.y);
    float total = 0.0;
    for (int y = 0; y < 4; y++) {
        for (int x = 0; x < 4; x++) {
            ivec2 q = ivec2(clamp(b + vec2(x, y), desde, hasta));
            total += (guardado(texelFetch(mapa, q, 0).rgb) >= z ? 1.0 : 0.0) * px[x] * py[y];
        }
    }
    return total / 9.0;
}

// Lo horneado, ver motor/graphics/horneado.duna: si a esta hora le da el sol
float da_el_sol(vec4 h) {
    const float w = 1.5 / 255.0;
    float m = suelo.w;
    float da = (h.x < w ? 1.0 : smoothstep(h.x - w, h.x + w, m)) * (h.y > 1.0 - w ? 1.0 : 1.0 - smoothstep(h.y - w, h.y + w, m));
    if (h.w > h.z) da *= 1.0 - smoothstep(h.z - w, h.z + w, m) * (1.0 - smoothstep(h.w - w, h.w + w, m));
    return h.y > h.x ? da : 0.0;
}

// Se mezcla el resultado de los 4 texels y no sus horas: entre dos huecos distintos no hay otro
float sol_horneado() {
    if (donde.z < 0.5) return 1.0;
    vec2 t = donde.xy * vec2(textureSize(texture7, 0)) - 0.5;
    ivec2 b = ivec2(floor(t));
    vec2 f = fract(t);
    return mix(mix(da_el_sol(texelFetch(texture7, b, 0)), da_el_sol(texelFetch(texture7, b + ivec2(1, 0), 0)), f.x),
        mix(da_el_sol(texelFetch(texture7, b + ivec2(0, 1), 0)), da_el_sol(texelFetch(texture7, b + ivec2(1, 1), 0)), f.x), f.y);
}

// Donde no llegan las sombras en tiempo real siguen las horneadas
float sombra_del_sol(vec3 ng, float nl) {
    if (sol.w < 0.5) return 1.0;
    // se mira un poco afuera de la superficie, más si la luz llega de costado
    float lado = 1.0 - nl;
    vec3 a = (sombra_sol[0] * vec4(p + ng * (0.015 + 0.03 * lado), 1.0)).xyz;
    if (max(abs(a.x), abs(a.y)) < 0.98) {
        return pasa(texture4, vec2(a.x, -a.y) * 0.5 + 0.5, a.z * 0.5 + 0.4998, vec2(0.0), vec2(textureSize(texture4, 0) - 1));
    }
    vec3 b = (sombra_sol[1] * vec4(p + ng * (0.06 + 0.12 * lado), 1.0)).xyz;
    float borde = max(abs(b.x), abs(b.y));
    if (borde > 0.98) return sol_horneado();
    float s = pasa(texture5, vec2(b.x, -b.y) * 0.5 + 0.5, b.z * 0.5 + 0.4996, vec2(0.0), vec2(textureSize(texture5, 0) - 1));
    return borde < 0.85 ? s : mix(s, sol_horneado(), smoothstep(0.85, 0.98, borde));
}

float sombra_del_foco(int k, vec3 ng, float alcance) {
    vec4 q = sombra_foco[k] * vec4(p + ng * 0.03, 1.0);
    vec2 uv = vec2(q.x, -q.y) / q.w * 0.5 + 0.5;
    vec2 lado = vec2(textureSize(texture6, 0)) * 0.5;
    vec2 casilla = vec2(k % 2, k / 2);
    return pasa(texture6, (casilla + uv) * 0.5, q.w / alcance - 0.002, casilla * lado, (casilla + 1.0) * lado - 1.0);
}

vec3 de_luz(int i, Material m, vec3 n, vec3 ng, vec3 v, float nv, vec3 canales) {
    vec4 a = luces[i * 3];
    vec3 d = a.xyz - p;
    float d2 = dot(d, d);
    float r = d2 / (a.w * a.w);
    if (r >= 1.0) return vec3(0.0);
    vec4 b = luces[i * 3 + 1];
    vec4 e = luces[i * 3 + 2];
    vec3 l = d / sqrt(max(d2, 1e-6));
    // cae con el cuadrado de la distancia, y llega justo a 0 en su alcance
    float corta = 1.0 - r * r;
    float cuanta = corta * corta / max(d2, 0.01);
    float cuales = floor((e.w + 2.0) / 4.0);
    float afuera = e.w - 4.0 * cuales;
    int canal = int(cuales) / 5;
    int sombra = int(cuales) % 5;
    if (canal > 0 && sombra == 0) cuanta *= canales[canal - 1];
    if (afuera > -1.5) {
        cuanta *= smoothstep(afuera, b.w, dot(-l, e.xyz));
        if (cuanta <= 0.0) return vec3(0.0);
        if (sombra > 0) cuanta *= sombra_del_foco(sombra - 1, ng, a.w);
    }
    return reflejar(m, n, v, nv, l) * b.rgb * cuanta;
}

vec3 con_relieve(vec3 n) {
    vec3 t = texture(texture2, coord).xyz * 2.0 - 1.0;
    vec3 p1 = dFdx(p);
    vec3 p2 = dFdy(p);
    vec2 u1 = dFdx(coord);
    vec2 u2 = dFdy(coord);
    vec3 a = cross(p2, n);
    vec3 b = cross(n, p1);
    float giro = sign(dot(cross(p1, p2), n));
    vec3 tx = (a * u1.x + b * u2.x) * giro;
    vec3 ty = (a * u1.y + b * u2.y) * giro;
    float k = max(dot(tx, tx), dot(ty, ty));
    if (k < 1e-20) return n;
    k = inversesqrt(k);
    // en la imagen y crece hacia abajo, y en el relieve hacia arriba
    return normalize(tx * (k * t.x * relieve) - ty * (k * t.y * relieve) + n * max(t.z, 0.01));
}

void main() {
    vec4 base = texture(texture0, coord) * color;
    if (base.a < corte) discard;
    vec3 tinte = lineal(base.rgb) * lineal(c);
    vec3 propia = lineal(texture(texture1, coord).rgb) * lineal(emision);
    vec3 total;
    float refleja = 0.0;
    if (parejo > 0.5) {
        total = tinte + propia;
    } else {
        vec3 orm = texture(texture3, coord).rgb;
        vec3 v = normalize(ojo.xyz - p);
        // la cara de verdad, mirando a la cámara: una hoja se ilumina por los dos lados
        vec3 ng = cross(dFdx(p), dFdy(p));
        ng = dot(ng, v) < 0.0 ? -normalize(ng) : normalize(ng);
        vec3 nn = normalize(n);
        if (dot(nn, ng) < 0.0) nn = -nn;
        if (relieve > 0.0) nn = con_relieve(nn);
        float nv = max(dot(nn, v), 0.02);
        float r = clamp(rugosidad * orm.g, 0.05, 1.0);
        // donde la normal cambia mucho dentro de un píxel, el brillo parpadea: se hace más rugoso
        vec3 cx = dFdx(nn);
        vec3 cy = dFdy(nn);
        float a = min(r * r + min(dot(cx, cx) + dot(cy, cy), 0.3), 1.0);
        float me = metal * orm.b;
        Material m = Material(tinte * (1.0 - me), mix(vec3(0.04), tinte, me), a * a, a * 0.5);

        vec4 fija = donde.z > 0.5 ? textureLod(texture7, donde.xy + vec2(0.0, 0.5), 0.0) : vec4(1.0);

        float nl = dot(nn, sol.xyz);
        total = nl > 0.0 ? reflejar(m, nn, v, nv, sol.xyz) * sol_color.rgb * sombra_del_sol(ng, max(dot(ng, sol.xyz), 0.0)) : vec3(0.0);

        // solo las luces que tocan esta zona de la pantalla y esta distancia
        vec2 q = clamp(en_pantalla.xy / en_pantalla.w * 0.5 + 0.5, 0.0, 0.9999);
        int zona = int(q.y * 9.0) * 16 + int(q.x * 16.0);
        int franja = clamp(int(log2(max(dot(p - ojo.xyz, adelante.xyz), 0.01) * 2.0) * 4.0) + 1, 0, 31);
        vec2 za = zona % 2 == 0 ? zonas[zona / 2].xy : zonas[zona / 2].zw;
        vec2 fa = franja % 2 == 0 ? franjas[franja / 2].xy : franjas[franja / 2].zw;
        for (int g = 0; g < 2; g++) {
            uint bits = uint(za[g]) & uint(fa[g]);
            while (bits != 0u) {
                uint uno = bits & (~bits + 1u);
                bits ^= uno;
                total += de_luz(g * 24 + int(log2(float(uno)) + 0.5), m, nn, ng, v, nv, fija.yzw);
            }
        }

        // lo que llega de todos lados: mate según hacia dónde mira, y el reflejo del cielo
        vec3 arriba = ambiente.rgb;
        vec3 mate = mix(suelo.rgb, arriba, nn.y * 0.5 + 0.5);
        vec3 rf = reflect(-v, nn);
        vec3 espejo = reflejo_cielo(rf, r);
        vec4 k = r * vec4(-1.0, -0.0275, -0.572, 0.022) + vec4(1.0, 0.0425, 1.04, -0.04);
        float a004 = min(k.x * k.x, exp2(-9.28 * nv)) * k.x + k.y;
        vec2 ab = vec2(-1.04, 1.04) * a004 + k.zw;
        vec3 fr = m.f0 * ab.x + ab.y;
        refleja = max(fr.r, max(fr.g, fr.b)) * (1.0 - smoothstep(0.25, 0.55, r));
        total += (m.difuso * mate + fr * espejo) * mix(1.0, orm.r, oclusion) * fija.x + propia;
    }
    salida = vec4(codificar(con_niebla(total, p)) + ruido(gl_FragCoord.xy) / 255.0, opaco > 0.5 ? 1.0 - refleja : base.a);
}
