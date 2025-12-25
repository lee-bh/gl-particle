uniform float uTime;
uniform float uPixelRatio;

attribute float aScale;
attribute float aAlpha;

varying vec2 vUv;
varying float vAlpha;

void main() {
    vUv = uv;
    vAlpha = aAlpha;

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Size attenuation
    gl_PointSize = aScale * uPixelRatio;
    gl_PointSize *= (100.0 / -mvPosition.z);
}
