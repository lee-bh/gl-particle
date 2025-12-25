varying float vAlpha;

void main() {
    // Coordinate from 0 to 1 in the point sprite
    vec2 coord = gl_PointCoord - vec2(0.5);
    float dist = length(coord);

    // Soft circle (smoke puff shape)
    // 0.0 at center, 0.5 at edge.
    // We want opaque at center, transparent at edge.
    float alpha = 1.0 - smoothstep(0.0, 0.5, dist);

    // Fade out
    alpha *= vAlpha;
    
    // Add some noise or variation here later for texture
    
    // Light grey smoke color
    vec3 color = vec3(0.8, 0.8, 0.8);

    gl_FragColor = vec4(color, alpha);
}
