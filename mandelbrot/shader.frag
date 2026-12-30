#ifdef GLSLVIEWER
uniform float u_time;
uniform vec2 u_resolution;
#define iTime u_time
#define iResolution vec3(u_resolution, 1.0)
#endif

#define N 128
#define B 4.0
void mainImage( out vec4 fragColor, in vec2 fragCoord ){
	vec2 uv = fragCoord / iResolution.xy * 2.0 - 1.0;
    uv.x *= iResolution.x/iResolution.y;
    uv -= vec2(.75,0);

    vec2 c = uv;
    vec2 z = vec2(0.0);

    float t;
    for(int i=0;i<N;i++){
        z = mat2(z, -z.y, z.x) * z + c;
        if( dot(z,z)>B*B )break;
        t+=1.0;
    }

    if(t == float(N)) {t = 0.;}
    vec3 col = vec3(t/float(N));

	fragColor = vec4(col, 1.0);
}

#ifdef GLSLVIEWER
void main() {
    vec4 color;
    mainImage(color, gl_FragCoord.xy);
    gl_FragColor = color;
}
#endif
