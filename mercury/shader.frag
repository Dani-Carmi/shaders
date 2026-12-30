
#ifdef GLSLVIEWER
// glslViewer provides u_time and u_resolution instead of Shadertoy's uniforms.
uniform float u_time;
uniform vec2 u_resolution;
#define iTime u_time
#define iResolution vec3(u_resolution, 1.0)
#endif

#define OCTAVES 6

float random (in vec2 st) {
    return fract(sin(dot(st.xy,
                         vec2(12.9898,78.233)))
                 * 43758.5453123);
}

float noise(vec2 x) {
    vec2 p = floor(x);
    vec2 f = fract(x);
	f = f * f * (3.0 - 2.0 * f);
	float a = random(p);
    float b = random(p + vec2(1.0, 0.0));
    float c = random(p + vec2(0.0, 1.0));
    float d = random(p + vec2(1.0, 1.0));
	return mix(a, b, f.x) + (c - a) * f.y * (1.0 - f.x) + (d - b) * f.x * f.y;
}

const mat2 mtx = mat2( 0.80,  -0.60, 0.60,  0.80 );

float fbm4( in vec2 x )
{    
    vec2 p = x;
    float f = 0.0;
	for (int i = 0; i < OCTAVES-2; i++)
    {
        f += 0.7*(-1.0+2.0*noise( p )); p = mtx*p*3.0;
    }
    return f/0.9;
}

float fbm5( in vec2 x )
{    
    vec2 p = x;
    float f = 0.0;
    for (int i = 0; i < OCTAVES-1; i++)
    {
        f += 0.7*(-1.0+2.0*noise( p )); p = mtx*p;
    }
    return f/0.863;
}

vec2 fbm4_2( in vec2 x )
{    
    return vec2( fbm4(x+cos(iTime*0.5*0.2)), fbm5(x+sin(iTime*0.5*0.1)));
}

vec2 fbm5_2( in vec2 x )
{    
    return vec2(fbm5(x+cos(iTime*0.5*0.02)), fbm4(x+sin(iTime*0.5*0.1)));
}

float func(vec2 q, vec2 o, vec2 n)
{
    
    q += 0.05*sin(vec2(0.11,0.13)*iTime*0.5 + length( q )*4.0);
    
    q *= 0.7 + 0.02*cos(0.05*iTime*0.1);

    o = 0.5 + 0.5*fbm4_2( q );
    
    o += 0.02*sin(vec2(0.13,0.11)*iTime*0.5*length( o ));

    n = fbm5_2( o/2.0 );

    vec2 p = q + 2.0*n + 1.0;

    float f = 0.5 + 0.5*fbm4( p );

    f = mix( f, f*f*f*3.5, f*abs(n.x) );

    f *= 1.0-0.5*pow( 0.5+0.5*sin(8.0*p.x)*sin(8.0*p.y), 8.0 );

    return f;
}

void mainImage( out vec4 fragColor, in vec2 fragCoord )
{
	vec2 uv = fragCoord/iResolution.xy * 2.0 - 1.0;
    uv.x *= iResolution.x/iResolution.y;
	vec3 col = vec3(0.0);

    vec2 a;
    vec2 o;
    vec2 n;
    float f = func(uv, o, n);

    col = mix(col, vec3(0.2,0.225,0.22), f);
	fragColor = vec4(col, 1.0);
}

#ifdef GLSLVIEWER
// glslViewer expects a main() entry point, whereas Shadertoy and the web
// gallery call mainImage().
void main() {
    vec4 color;
    mainImage(color, gl_FragCoord.xy);
    gl_FragColor = color;
}
#endif
