#ifdef GLSLVIEWER
uniform float u_time;
uniform vec2 u_resolution;
#define iTime u_time
#define iResolution vec3(u_resolution, 1.0)
#endif

#define rotate(a) mat2(-.01*cos(a), .6*sin(a), -6.*sin(a), 6.*cos(a));
#define TIME_BOOST_THRESHOLD .9
#define TIME_BOOST_MULTIPLIER 500.0
const float PI = 3.14159265359;

// https://iquilezles.org/articles/distfunctions2d/
float sdBox( in vec2 p, in vec2 b )
{
    vec2 d = abs(p)-b;
    return length(max(d,0.0)) + min(max(d.x,d.y),0.0);
}

float noise(float f) {
	return (f * f * f)/2. + (f / 10.);
}

float rand(vec2 st)
{
	return fract(sin(dot(st.xy, vec2(12.34, 56.78)))* iTime);
}

void mainImage( out vec4 fragColor, in vec2 fragCoord )
{

    vec2 uv = fragCoord/iResolution.xy * 2.0 - 1.0;
    uv.x *= iResolution.x/iResolution.y;
    
    float time = iTime < TIME_BOOST_THRESHOLD ? iTime * TIME_BOOST_MULTIPLIER : TIME_BOOST_THRESHOLD * TIME_BOOST_MULTIPLIER + (iTime - TIME_BOOST_THRESHOLD);
    
    uv *= rotate(noise(uv.x)*time);
    uv *= rotate(rand(uv) * PI);
    
    float d = 1.-step(0.1, sdBox(uv, vec2(.5)));
    
    vec3 col = vec3(d);

    fragColor = vec4(col,1.0);
}

#ifdef GLSLVIEWER
void main() {
    vec4 color;
    mainImage(color, gl_FragCoord.xy);
    gl_FragColor = color;
}
#endif