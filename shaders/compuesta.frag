// compuesta.frag: en una sola pasada, oclusión, reflejos, rayos de sol en la niebla, y la mezcla con
// los cuadros anteriores, que suaviza los bordes y el grano de lo demás. En la opacidad queda la raíz
// de la profundidad, para el cuadro siguiente
in vec2 coord;
uniform mat4 previa;        // la cámara del cuadro anterior
uniform sampler2D texture0; // la escena; su opacidad: 1 menos cuánto refleja
uniform sampler2D texture1; // la profundidad
uniform sampler2D texture2; // el resultado anterior
uniform sampler2D texture3; // la sombra del sol, cerca y lejos
uniform sampler2D texture4;
out vec4 salida;
#incluir comun.glsl
#incluir luz.glsl
#incluir fino.glsl

// Hacia dónde mira la superficie, con el vecino más parejo de cada lado
vec3 cara(vec3 p) {
    vec2 t = 1.0 / vec2(textureSize(texture1, 0));
    vec3 a = visto(coord + vec2(t.x, 0.0), metros(texture1, coord + vec2(t.x, 0.0))) - p;
    vec3 b = p - visto(coord - vec2(t.x, 0.0), metros(texture1, coord - vec2(t.x, 0.0)));
    vec3 c = visto(coord - vec2(0.0, t.y), metros(texture1, coord - vec2(0.0, t.y))) - p;
    vec3 d = p - visto(coord + vec2(0.0, t.y), metros(texture1, coord + vec2(0.0, t.y)));
    vec3 n = cross(abs(c.z) < abs(d.z) ? c : d, abs(a.z) < abs(b.z) ? a : b);
    n = normalize(n);
    return dot(n, p) > 0.0 ? -n : n;
}

// Cuánto tapan los rincones: 8 lecturas alrededor, a menos de medio metro
float rincones(vec3 p, vec3 n) {
    float radio = min(0.5 / p.z / lente.y * 0.5, 0.25);
    float giro = azar(gl_FragCoord.xy) * 6.2832;
    float total = 0.0;
    for (int i = 0; i < 8; i++) {
        float a = giro + float(i) * 2.3999;
        float r = radio * sqrt((float(i) + 0.5) / 8.0);
        vec2 uv = coord + vec2(cos(a) * lente.y / lente.x, sin(a)) * r;
        vec3 v = visto(uv, metros(texture1, uv)) - p;
        float d2 = dot(v, v);
        total += max(dot(v, n) - 0.01 - p.z * 0.002, 0.0) / (d2 + 0.02) * max(1.0 - d2 * 2.0, 0.0);
    }
    return max(1.0 - total * 0.14, 0.25);
}

// Qué parte del camino hasta ahí está al sol: 10 lecturas de las sombras
float al_sol(vec3 hacia, float largo) {
    float da = 0.0;
    float corrido = azar(gl_FragCoord.yx + 17.0);
    for (int i = 0; i < 10; i++) {
        vec3 q = ojo.xyz + hacia * largo * (float(i) + corrido) / 10.0;
        vec3 a = (sombra_sol[0] * vec4(q, 1.0)).xyz;
        vec3 b = (sombra_sol[1] * vec4(q, 1.0)).xyz;
        const vec3 junta = vec3(1.0, 1.0 / 255.0, 1.0 / 65025.0);
        if (max(abs(a.x), abs(a.y)) < 0.98) da += dot(textureLod(texture3, vec2(a.x, -a.y) * 0.5 + 0.5, 0.0).rgb, junta) >= a.z * 0.5 + 0.499 ? 1.0 : 0.0;
        else if (max(abs(b.x), abs(b.y)) < 0.98) da += dot(textureLod(texture4, vec2(b.x, -b.y) * 0.5 + 0.5, 0.0).rgb, junta) >= b.z * 0.5 + 0.499 ? 1.0 : 0.0;
        else da += 1.0;
    }
    return da / 10.0;
}

void main() {
    ivec2 aca = ivec2(gl_FragCoord.xy);
    vec4 e = texelFetch(texture0, aca, 0);
    vec3 c = decodificar(e.rgb);
    float z = metros(texture1, coord);
    vec3 p = visto(coord, z);
    vec3 mundo = ojo.xyz + mat3(mirada) * p;
    bool hay = z < alcance * 0.99;

    if (hay && z < 40.0) {
        vec3 n = cara(p);
        float ao = efectos.x > 0.5 ? rincones(p, n) : 1.0;
        // donde da mucha luz se nota menos
        c *= mix(1.0, ao, (1.0 - smoothstep(25.0, 40.0, z)) * (1.0 - 0.5 * smoothstep(0.5, 2.0, dot(c, vec3(0.33)))));
        float refleja = 1.0 - e.a;
        if (efectos.y > 0.5 && refleja > 0.02) {
            vec3 d = reflect(normalize(p), n);
            vec3 t = seguir_rayo(texture1, p + n * (0.01 + z * 0.002), d, azar(gl_FragCoord.xy + 31.0));
            // en lugar del cielo que ya puso el material
            if (t.z > 0.0) c = max(c + refleja * t.z * (decodificar(textureLod(texture0, t.xy, 0.0).rgb) - reflejo_cielo(mat3(mirada) * d, 0.2)), vec3(0.0));
        }
    }
    if (efectos.z > 0.5 && sol.w > 0.5 && sol_color.w > 0.0) {
        float largo = min(length(p), 40.0);
        vec3 hacia = normalize(mundo - ojo.xyz);
        float s = max(dot(hacia, sol.xyz), 0.0);
        float suya = pow(s, 8.0) * 0.12;
        float da = al_sol(hacia, largo);
        c = max(c + sol_color.rgb * (1.0 - niebla_hasta(ojo.xyz + hacia * largo)) * ((suya + 0.06) * da - suya), vec3(0.0));
    }

    vec3 nuevo = codificar(c);
    vec4 q = previa * vec4(mundo, 1.0);
    vec2 uv = vec2(q.x, -q.y) / q.w * 0.5 + 0.5;
    if (efectos.w > 0.5 && fino.z > 0.5 && q.w > 0.0 && max(abs(uv.x - 0.5), abs(uv.y - 0.5)) < 0.5) {
        // lo de antes solo vale si se parece a lo que hay alrededor ahora
        vec3 m1 = vec3(0.0), m2 = vec3(0.0);
        ivec2 tope = textureSize(texture0, 0) - 1;
        for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
            vec3 v = texelFetch(texture0, clamp(aca + ivec2(x, y), ivec2(0), tope), 0).rgb;
            m1 += v;
            m2 += v * v;
        }
        m1 /= 9.0;
        vec3 ancho = sqrt(max(m2 / 9.0 - m1 * m1, vec3(0.0))) * 1.25 + 0.012;
        // y lo que agrega esta pasada, que tiene grano, corre los bordes: si no, el grano no se promedia
        vec3 agrega = (nuevo - e.rgb) * 1.5;
        vec4 v0 = textureLod(texture2, uv, 0.0);
        vec3 viejo = clamp(v0.rgb, m1 - ancho + min(agrega, hay ? -0.03 * e.rgb : vec3(0.0)), m1 + ancho + max(agrega, vec3(0.0)));
        // si ahí había algo más cerca, esto recién se destapa
        float habia = v0.a * v0.a * alcance;
        nuevo = mix(viejo, nuevo, habia < min(q.w, alcance) * 0.9 - 0.15 ? (hay ? 0.35 : 1.0) : 0.1);
    }
    salida = vec4(nuevo + (azar(gl_FragCoord.xy + 7.0) - 0.5) / 255.0, sqrt(clamp(z / alcance, 0.0, 1.0)));
}
