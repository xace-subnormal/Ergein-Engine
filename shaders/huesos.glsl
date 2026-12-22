// huesos.glsl: mueve un vértice con las poses guardadas en una textura; la arma
// motor/graphics/esqueleto.duna. Cada fila de una matriz son dos texeles, con dos números de
// 16 bits cada uno
layout(location = 5) in vec4 hueso;
layout(location = 6) in vec4 peso;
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

mat3x4 en_cuadro(sampler2D poses, float cuadro) {
    int c = int(cuadro + 0.5);
    mat3x4 m = de_hueso(poses, c, hueso.x) * peso.x;
    if (peso.y > 0.0) m += de_hueso(poses, c, hueso.y) * peso.y;
    if (peso.z > 0.0) m += de_hueso(poses, c, hueso.z) * peso.z;
    if (peso.w > 0.0) m += de_hueso(poses, c, hueso.w) * peso.w;
    return m;
}

// cual: el cuadro de ahora, el de la animación anterior, y cuánto de la de ahora
mat3x4 mover(sampler2D poses, vec4 cual) {
    mat3x4 m = en_cuadro(poses, cual.x);
    return cual.z >= 1.0 ? m : en_cuadro(poses, cual.y) * (1.0 - cual.z) + m * cual.z;
}
