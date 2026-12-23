// huesos.glsl: mueve un vértice con las poses guardadas en una textura; la arma
// motor/graphics/esqueleto.duna. Cada fila de una matriz son dos texeles, con dos números de
// 16 bits cada uno
layout(location = 5) in vec4 hueso;
layout(location = 6) in vec4 peso;
#ifdef SUELTOS
// Las de uno solo, calculadas en la CPU: 3 filas por hueso. Ver motor/ecs/ik.duna y muneco.duna
layout(std140) uniform Sueltos { vec4 filas[768]; };

mat3x4 fila_de(float h) { int i = int(h) * 3; return mat3x4(filas[i], filas[i + 1], filas[i + 2]); }
mat3x4 mover(sampler2D poses, vec4 cual) {
    return fila_de(hueso.x) * peso.x + fila_de(hueso.y) * peso.y + fila_de(hueso.z) * peso.z + fila_de(hueso.w) * peso.w;
}
#else
uniform vec4 rango_huesos;      // el mayor número de los giros y de los lugares; z: cuántos huesos

vec2 par(sampler2D poses, int i) {
    vec4 b = floor(texelFetch(poses, ivec2(i % 2048, i / 2048), 0) * 255.0 + 0.5);
    return (b.rb * 256.0 + b.ga) / 32767.0 - 1.0;
}

// Las tres filas de su matriz, como columnas
mat3x4 de_hueso(sampler2D poses, int cuadro, float h) {
    int i = (cuadro * int(rango_huesos.z) + int(h)) * 6;
    vec4 r = rango_huesos.xxxy;
    return mat3x4(vec4(par(poses, i), par(poses, i + 1)) * r,
        vec4(par(poses, i + 2), par(poses, i + 3)) * r, vec4(par(poses, i + 4), par(poses, i + 5)) * r);
}

mat3x4 en_cuadro(sampler2D poses, int c, vec4 w) {
    mat3x4 m = de_hueso(poses, c, hueso.x) * w.x;
    if (w.y > 0.0) m += de_hueso(poses, c, hueso.y) * w.y;
    if (w.z > 0.0) m += de_hueso(poses, c, hueso.z) * w.z;
    if (w.w > 0.0) m += de_hueso(poses, c, hueso.w) * w.w;
    return m;
}

mat4 entera(mat3x4 m, float w) { return mat4(m[0], m[1], m[2], vec4(0.0, 0.0, 0.0, w)); }

// cual: el cuadro de ahora, el de la animación anterior, cuánto de la de ahora, y la capa: su
// cuadro por 128 más su peso. Entonces los dos primeros llevan además, por 32768, entre qué
// huesos vale; ver esqueleto.empacar
mat3x4 mover(sampler2D poses, vec4 cual) {
    int x = int(cual.x + 0.5);
    int y = int(cual.y + 0.5);
    int ahora = x % 32768;
    int antes = y % 32768;
    mat3x4 m = en_cuadro(poses, ahora, peso);
    if (cual.z < 1.0) m = en_cuadro(poses, antes, peso) * (1.0 - cual.z) + m * cual.z;
    int capa = int(cual.w + 0.5);
    if (capa == 0) return m;

    // lo que mueven los huesos de la capa, y cuánto pesan en este vértice
    vec4 suyos = peso * step(vec4(float(x / 32768) - 0.5), hueso) * (1.0 - step(vec4(float(y / 32768) - 0.5), hueso));
    float total = dot(suyos, vec4(1.0));
    if (total <= 0.0) return m;
    int c = capa / 128;
    mat3x4 suya = en_cuadro(poses, ahora, suyos);
    if (cual.z < 1.0) suya = en_cuadro(poses, antes, suyos) * (1.0 - cual.z) + suya * cual.z;
    mat3x4 nueva = en_cuadro(poses, c, suyos);
    // la capa sigue al hueso del que cuelga, que está donde lo deja el resto del cuerpo
    int i = int(rango_huesos.w) * int(rango_huesos.z) * 6 + x / 32768;
    vec4 b = floor(texelFetch(poses, ivec2(i % 2048, i / 2048), 0) * 255.0 + 0.5);
    float arriba = b.r * 256.0 + b.g - 1.0;
    if (arriba >= 0.0) {
        mat3x4 a = de_hueso(poses, ahora, arriba);
        if (cual.z < 1.0) a = de_hueso(poses, antes, arriba) * (1.0 - cual.z) + a * cual.z;
        // las matrices están traspuestas: el orden va al revés
        mat4 r = entera(nueva, total) * inverse(entera(de_hueso(poses, c, arriba), 1.0)) * entera(a, 1.0);
        nueva = mat3x4(r[0], r[1], r[2]);
    }
    return m + (nueva - suya) * (float(capa % 128) / 127.0);
}
#endif
