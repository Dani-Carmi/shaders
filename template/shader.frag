// Shadertoy-style shader template for this gallery.
// Not linked from index.html; copy this file into a new folder as shader.frag.

#ifdef GLSLVIEWER
// glslViewer provides u_time and u_resolution instead of Shadertoy's uniforms.
uniform float u_time;
uniform vec2 u_resolution;
#define iTime u_time
#define iResolution vec3(u_resolution, 1.0)
#endif

void mainImage(out vec4 fragColor, in vec2 fragCoord)
{
    vec2 uv = fragCoord / iResolution.xy * 2.0 - 1.0;
    uv.x *= iResolution.x / iResolution.y;

    vec3 col = 0.5 + 0.5 * cos(iTime + uv.xyx + vec3(0.0, 2.0, 4.0));

    fragColor = vec4(col, 1.0);
}

#ifdef GLSLVIEWER
// glslViewer expects main(); the gallery wrapper provides its own.
void main() {
    vec4 color;
    mainImage(color, gl_FragCoord.xy);
    gl_FragColor = color;
}
#endif
