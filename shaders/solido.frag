// solido.frag
uniform vec3 color;
out vec4 salida;
#incluir comun.glsl

void main() { salida = vec4(codificar(lineal(color)), 1.0); }
