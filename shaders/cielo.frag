// cielo.frag
in vec3 hacia;
out vec4 salida;
#incluir comun.glsl
#incluir luz.glsl

void main() { salida = vec4(codificar(cielo(normalize(hacia))) + ruido(gl_FragCoord.xy) / 255.0, 1.0); }
