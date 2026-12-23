// luz.glsl: el bloque con todo lo que ilumina la escena. Lo arma motor/graphics/luces.duna,
// en este mismo orden
layout(std140) uniform Luces {
    vec4 ojo;               // posición de la cámara; w: segundos
    vec4 adelante;          // hacia dónde mira
    vec4 sol;               // hacia el sol; w: 1 si da sombra
    vec4 sol_color;         // w: densidad de la niebla
    vec4 ambiente;          // la luz que baja del cielo; w: a qué altura la niebla baja a un tercio
    vec4 suelo;             // la que rebota del piso; w: qué parte pasó de las horas de sol, o de luna
    vec4 fondo;             // el color del horizonte
    mat4 sombra_sol[2];     // cerca y lejos
    mat4 sombra_foco[4];
    vec4 luces[144];        // de a 3: (posición, alcance) (color, cos interior) (dirección, cos exterior + 4 * (sombra + 5 * canal))
    vec4 zonas[72];         // 16 x 9 zonas de la pantalla: 2 máscaras de 24 luces cada una
    vec4 franjas[16];       // 32 franjas de distancia, igual
};

vec3 cielo(vec3 d) {
    vec3 c = fondo.rgb * mix(1.0, 0.55, smoothstep(0.0, 0.8, d.y));
    float s = max(dot(d, sol.xyz), 0.0);
    return c + sol_color.rgb * (pow(s, 24.0) * 0.03 + pow(s, 9000.0) * 12.0);
}

// Lo que refleja algo liso si no hay nada delante
vec3 reflejo_cielo(vec3 d, float rugosidad) {
    float filo = mix(0.08, 0.7, rugosidad);
    return mix(suelo.rgb, ambiente.rgb + fondo.rgb * 0.5, smoothstep(-filo, filo, d.y));
}

// Cuánto se ve a través de la niebla, de 0 a 1. Es más densa abajo
float niebla_hasta(vec3 p) {
    vec3 v = p - ojo.xyz;
    float largo = length(v);
    float k = 1.0 / max(ambiente.w, 0.01);
    float dy = v.y * k;
    float medio = abs(dy) > 0.001 ? (1.0 - exp(-dy)) / dy : 1.0;
    float cuanta = sol_color.w * exp(-max(ojo.y, 0.0) * k) * medio * largo;
    return exp(-min(cuanta, 20.0));
}

// Encendida hacia el sol
vec3 con_niebla(vec3 c, vec3 p) {
    if (sol_color.w <= 0.0) return c;
    vec3 v = p - ojo.xyz;
    float s = max(dot(v / max(length(v), 0.001), sol.xyz), 0.0);
    vec3 niebla = fondo.rgb + ambiente.rgb * 0.15 + sol_color.rgb * pow(s, 8.0) * 0.12;
    return mix(niebla, c, niebla_hasta(p));
}
