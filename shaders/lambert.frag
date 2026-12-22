// lambert.frag
in vec3 n;
in vec3 c;
uniform vec3 luz;
uniform vec3 color;
out vec4 salida;

void main() {
    float k = 0.25 + 0.75 * max(dot(normalize(n), luz), 0.0);
    salida = vec4(color * c * k, 1.0);
}
