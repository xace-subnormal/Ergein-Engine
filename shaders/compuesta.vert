// compuesta.vert
layout(location = 0) in vec3 pos;
out vec2 coord;

void main() {
    coord = vec2(pos.x, -pos.y) * 0.5 + 0.5;
    gl_Position = vec4(pos.xy, 0.99999, 1.0);
}
