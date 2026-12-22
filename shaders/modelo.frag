// modelo.frag: texture0 es el color y texture1 lo que brilla con luz propia
in vec3 n;
in vec2 coord;
in vec3 c;
uniform vec3 luz;
uniform vec4 color;
uniform vec3 emision;
uniform float corte;
uniform float parejo;
uniform sampler2D texture0;
uniform sampler2D texture1;
out vec4 salida;

void main() {
    vec4 base = texture(texture0, coord) * color * vec4(c, 1.0);
    if (base.a < corte) discard;
    float k = 0.25 + 0.75 * max(dot(normalize(n), luz), 0.0);
    salida = vec4(base.rgb * mix(k, 1.0, parejo) + texture(texture1, coord).rgb * emision, base.a);
}
