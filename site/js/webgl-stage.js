// 순수 WebGL2 클린 스튜디오 스테이지 + 물리 인터랙티브 게임 카드 놀이터 & 충돌 스파크 엔진 (외부 의존성 0)
// - 홈 히어로(hero): 깨끗한 다크 스튜디오 마이크로 도트 무대 + 7종 선명한 물리 게임 카드 놀이터(밀기·던지기·탄성 충돌·클릭 이동) + 충돌 스파크·충격파 링
// - 상세 배너(detail): 클린 스튜디오 배경 + 좌/우 100% 선명한 인게임 갤러리 3D 프리뷰 날개
// - 포트폴리오 월(wall): 클린 스튜디오 배경 + 전체 게임 썸네일 2행 3D 파노라마 월
// - UGC 쇼케이스(ugc): #home-ugc-spotlight 5면 3D 드래그 턴테이블 프리뷰
// - 폴백·접근성: WebGL2 미지원 시 기존 CSS 배경/이미지로 무오류 폴백, prefers-reduced-motion 정적 1프레임, IntersectionObserver 유휴 정지
(function () {
    'use strict';

    const REDUCED_MOTION_QUERY = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    const FINE_POINTER_QUERY = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)') : null;

    const isReducedMotion = () => Boolean(REDUCED_MOTION_QUERY && REDUCED_MOTION_QUERY.matches);
    const isFinePointer = () => Boolean(FINE_POINTER_QUERY && FINE_POINTER_QUERY.matches);

    // ---- 경량 4x4 행렬 수학 ----
    const mat4Identity = () => {
        const m = new Float32Array(16);
        m[0] = 1; m[5] = 1; m[10] = 1; m[15] = 1;
        return m;
    };

    const mat4Perspective = (out, fovy, aspect, near, far) => {
        const f = 1.0 / Math.tan(fovy * 0.5);
        const nf = 1.0 / (near - far);
        out.fill(0);
        out[0] = f / Math.max(aspect, 0.01);
        out[5] = f;
        out[10] = (far + near) * nf;
        out[11] = -1.0;
        out[14] = (2.0 * far * near) * nf;
        return out;
    };

    const mat4LookAt = (out, eye, target, up) => {
        let zx = eye[0] - target[0];
        let zy = eye[1] - target[1];
        let zz = eye[2] - target[2];
        let len = Math.hypot(zx, zy, zz) || 1;
        zx /= len; zy /= len; zz /= len;

        let xx = up[1] * zz - up[2] * zy;
        let xy = up[2] * zx - up[0] * zz;
        let xz = up[0] * zy - up[1] * zx;
        len = Math.hypot(xx, xy, xz) || 1;
        xx /= len; xy /= len; xz /= len;

        const yx = zy * xz - zz * xy;
        const yy = zz * xx - zx * xz;
        const yz = zx * xy - zy * xx;

        out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
        out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
        out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
        out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
        out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
        out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
        out[15] = 1;
        return out;
    };

    const mat4Model = (out, tx, ty, tz, rx, ry, rz, sx, sy, sz) => {
        const cx = Math.cos(rx), sxr = Math.sin(rx);
        const cy = Math.cos(ry), syr = Math.sin(ry);
        const cz = Math.cos(rz), szr = Math.sin(rz);

        const m00 = cy * cz + syr * sxr * szr;
        const m01 = cx * szr;
        const m02 = -syr * cz + cy * sxr * szr;

        const m10 = -cy * szr + syr * sxr * cz;
        const m11 = cx * cz;
        const m12 = syr * szr + cy * sxr * cz;

        const m20 = syr * cx;
        const m21 = -sxr;
        const m22 = cy * cx;

        out[0] = m00 * sx; out[1] = m01 * sx; out[2] = m02 * sx; out[3] = 0;
        out[4] = m10 * sy; out[5] = m11 * sy; out[6] = m12 * sy; out[7] = 0;
        out[8] = m20 * sz; out[9] = m21 * sz; out[10] = m22 * sz; out[11] = 0;
        out[12] = tx; out[13] = ty; out[14] = tz; out[15] = 1;
        return out;
    };

    // ---- WebGL2 헬퍼 ----
    const compileShader = (gl, type, source) => {
        const shader = gl.createShader(type);
        if (!shader) return null;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            gl.deleteShader(shader);
            return null;
        }
        return shader;
    };

    const createProgram = (gl, vsSource, fsSource) => {
        const vs = compileShader(gl, gl.VERTEX_SHADER, vsSource);
        const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSource);
        if (!vs || !fs) {
            if (vs) gl.deleteShader(vs);
            if (fs) gl.deleteShader(fs);
            return null;
        }
        const program = gl.createProgram();
        if (!program) {
            gl.deleteShader(vs);
            gl.deleteShader(fs);
            return null;
        }
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            gl.deleteProgram(program);
            return null;
        }
        return program;
    };

    const createWebGL2Context = (canvas, preserveBuffer) => {
        const attrs = {
            alpha: true,
            antialias: true,
            depth: true,
            stencil: false,
            powerPreference: 'high-performance',
            preserveDrawingBuffer: Boolean(preserveBuffer)
        };
        try {
            return canvas.getContext('webgl2', attrs);
        } catch (_e) {
            return null;
        }
    };

    const createQuadGeometry = (gl) => {
        const vertices = new Float32Array([
            -0.5, -0.5, 0, 0, 1,
            0.5, -0.5, 0, 1, 1,
            0.5, 0.5, 0, 1, 0,
            -0.5, 0.5, 0, 0, 0
        ]);
        const indices = new Uint16Array([0, 1, 2, 0, 2, 3]);
        const vbo = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

        const ebo = gl.createBuffer();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ebo);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

        return { vbo, ebo, indexCount: indices.length };
    };

    const loadImageTexture = (gl, url, onLoaded) => {
        if (!url) return;
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
            if (!img.naturalWidth || !img.naturalHeight) return;
            if (gl.isContextLost()) return;
            const tex = gl.createTexture();
            if (!tex) return;
            gl.bindTexture(gl.TEXTURE_2D, tex);
            gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
            gl.generateMipmap(gl.TEXTURE_2D);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.bindTexture(gl.TEXTURE_2D, null);
            onLoaded({
                texture: tex,
                aspect: img.naturalWidth / img.naturalHeight
            });
        };
        img.onerror = () => { /* 오프라인/이미지 누락 시 조용히 무시 */ };
        img.src = url;
    };

    // =========================================================================
    // GLSL 300 ES: 클린 스튜디오 배경 + 충격파 링 + 충돌 스파크 + 선명한 3D 카드
    // =========================================================================
    const FULLSCREEN_VS = `#version 300 es
        precision highp float;
        out vec2 vUv;
        void main() {
            vec2 pos = vec2((gl_VertexID == 1) ? 3.0 : -1.0, (gl_VertexID == 2) ? 3.0 : -1.0);
            vUv = pos * 0.5 + 0.5;
            gl_Position = vec4(pos, 0.999, 1.0);
        }
    `;

    // 깨끗한 다크 스튜디오 캔버스 + 초미세 마이크로 도트 그리드 + 마우스 스포트라이트 + 동적 충격파 링 (최대 4개)
    const STUDIO_BG_FS = `#version 300 es
        precision highp float;
        in vec2 vUv;
        uniform vec2 uResolution;
        uniform vec2 uPointer;
        uniform float uTime;
        uniform float uMode; // 0 = hero, 1 = detail, 2 = wall, 3 = ugc
        uniform vec4 uRings[4]; // xy = centerUv, z = radius(0..1), w = alpha(0..1)
        out vec4 fragColor;

        void main() {
            vec2 uv = vUv;
            float aspect = uResolution.x / max(uResolution.y, 1.0);
            vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
            vec2 ptr = (uPointer - 0.5) * vec2(aspect, 1.0);

            // 깊고 정돈된 스튜디오 다크 캔버스 (블러·연기 0%)
            vec3 deepNavy = (uMode > 2.5)
                ? vec3(0.036, 0.042, 0.105)
                : vec3(0.024, 0.042, 0.104);
            vec3 midSlate = (uMode > 2.5)
                ? vec3(0.095, 0.075, 0.255)
                : vec3(0.052, 0.108, 0.255);

            vec2 stageFocus = (uMode < 0.5) ? vec2(0.24 * aspect, 0.04) : vec2(0.0, 0.10);
            float stageGlow = exp(-dot(p - stageFocus, p - stageFocus) * 1.45);
            vec3 col = mix(deepNavy, midSlate, stageGlow * 0.85);

            // 은은한 스튜디오 포인터 라이트
            float ptrLight = exp(-dot(p - ptr, p - ptr) * 5.2);
            col += vec3(0.14, 0.44, 0.88) * ptrLight * (uMode < 0.5 ? 0.14 : 0.10);

            // 정교한 마이크로 도트 그리드 (포인터 근처에서만 살짝 밝아짐)
            if (uMode < 2.5) {
                vec2 px = uv * uResolution;
                float cellSize = 32.0;
                vec2 grid = fract(px / cellSize) - 0.5;
                float dotDist = length(grid) * cellSize;
                float dotMask = 1.0 - smoothstep(0.8, 1.65, dotDist);
                float dotAlpha = 0.055 + ptrLight * 0.22 + stageGlow * 0.04;
                col += vec3(0.45, 0.78, 1.0) * dotMask * dotAlpha;
            }

            // 충격파 링 (빈 공간 클릭 · 충격파 버튼 시 선명하게 팽창)
            for (int i = 0; i < 4; i++) {
                vec4 ring = uRings[i];
                if (ring.w > 0.005) {
                    vec2 d = (uv - ring.xy) * vec2(aspect, 1.0);
                    float dist = length(d);
                    float thickness = 0.008 + ring.z * 0.014;
                    float band = smoothstep(thickness, 0.0, abs(dist - ring.z));
                    float innerHalo = exp(-abs(dist - ring.z) * 28.0) * 0.35;
                    vec3 ringCol = mix(vec3(0.22, 0.78, 1.0), vec3(0.85, 0.96, 1.0), band);
                    col += ringCol * (band * 0.85 + innerHalo) * ring.w;
                }
            }

            // UGC 턴테이블 링 디테일
            if (uMode > 2.5) {
                vec3 ro = vec3(0.0, 1.35, 2.4);
                vec3 rd = normalize(vec3(p.x * 1.12, p.y * 1.05 - 0.16, -1.55));
                if (rd.y < -0.02) {
                    float planeT = (-1.18 - ro.y) / rd.y;
                    if (planeT > 0.0 && planeT < 30.0) {
                        vec3 hit = ro + rd * planeT;
                        float radial = length(hit.xz - vec2(0.0, -2.55));
                        float ring1 = smoothstep(0.055, 0.0, abs(radial - 1.55));
                        float ring2 = smoothstep(0.04, 0.0, abs(radial - 2.15)) * 0.60;
                        float fade = exp(-planeT * 0.115) * smoothstep(-0.02, -0.18, rd.y);
                        col += vec3(0.45, 0.58, 1.0) * (ring1 * 0.52 + ring2 * 0.34) * fade;
                    }
                }
                col += vec3(0.46, 0.24, 0.90) * exp(-dot(p - vec2(0.0, 0.15), p - vec2(0.0, 0.15)) * 2.4) * 0.22;
            }

            // 상하단 이음새 정리 비네팅
            float seam = smoothstep(0.14, 0.0, uv.y) * 0.30 + smoothstep(0.88, 1.0, uv.y) * 0.22;
            col = mix(col, deepNavy, seam);

            fragColor = vec4(col, 1.0);
        }
    `;

    // 충돌·충격파 전용 선명한 WebGL2 스파크 파티클
    const SPARK_VS = `#version 300 es
        precision highp float;
        layout(location = 0) in vec2 aPos;   // NDC (-1..1)
        layout(location = 1) in vec4 aColor; // rgb + lifeAlpha
        layout(location = 2) in float aSize;

        uniform float uDpr;
        out vec4 vColor;

        void main() {
            vColor = aColor;
            gl_Position = vec4(aPos, 0.0, 1.0);
            gl_PointSize = clamp(aSize * uDpr, 2.0, 22.0);
        }
    `;

    const SPARK_FS = `#version 300 es
        precision highp float;
        in vec4 vColor;
        out vec4 fragColor;

        void main() {
            vec2 c = gl_PointCoord - 0.5;
            float r = length(c);
            if (r > 0.5) discard;
            float core = smoothstep(0.24, 0.0, r);
            float halo = exp(-r * r * 14.0);
            vec3 col = mix(vColor.rgb, vec3(1.0), core * 0.72);
            fragColor = vec4(col, (core * 0.85 + halo * 0.65) * vColor.a);
        }
    `;

    // 선명한 3D 게임 씬 카드 셰이더 (서브 페이지 상세 갤러리 날개 · 목록/문의 3D 파노라마 월 · UGC 공용)
    const CARD_VS = `#version 300 es
        precision highp float;
        layout(location = 0) in vec3 aPos;
        layout(location = 1) in vec2 aUv;

        uniform mat4 uModel;
        uniform mat4 uView;
        uniform mat4 uProj;

        out vec2 vUv;
        out vec3 vWorldPos;
        out vec3 vWorldNormal;

        void main() {
            vec4 wp = uModel * vec4(aPos, 1.0);
            vWorldPos = wp.xyz;
            vWorldNormal = normalize(mat3(uModel) * vec3(0.0, 0.0, 1.0));
            vUv = aUv;
            gl_Position = uProj * uView * wp;
        }
    `;

    const CARD_FS = `#version 300 es
        precision highp float;
        in vec2 vUv;
        in vec3 vWorldPos;
        in vec3 vWorldNormal;

        uniform sampler2D uTex;
        uniform float uTexAspect;
        uniform float uCardAspect;
        uniform float uOpacity;
        uniform float uTime;
        uniform vec2 uPointer;
        uniform vec3 uCamPos;
        uniform vec3 uAccent;
        uniform float uDoubleSided;
        uniform float uHighlight;
        uniform float uCenterMask;
        uniform vec2 uResolution;

        out vec4 fragColor;

        float roundedBoxSDF(vec2 p, vec2 b, float r) {
            vec2 q = abs(p) - b + r;
            return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
        }

        void main() {
            vec2 p = (vUv - 0.5) * vec2(uCardAspect, 1.0);
            vec2 halfExtents = vec2(uCardAspect * 0.5, 0.5);
            float radius = 0.075;
            float d = roundedBoxSDF(p, halfExtents, radius);
            float mask = 1.0 - smoothstep(-0.008, 0.008, d);
            if (mask < 0.01) discard;

            vec2 texUv = vUv;
            if (uTexAspect > uCardAspect) {
                float scale = uCardAspect / max(uTexAspect, 0.01);
                texUv.x = (texUv.x - 0.5) * scale + 0.5;
            } else {
                float scale = uTexAspect / max(uCardAspect, 0.01);
                texUv.y = (texUv.y - 0.5) * scale + 0.5;
            }

            vec3 N = normalize(vWorldNormal);
            if (!gl_FrontFacing) {
                if (uDoubleSided < 0.5) discard;
                N = -N;
                texUv.x = 1.0 - texUv.x;
            }

            vec3 texCol = texture(uTex, clamp(texUv, 0.001, 0.999)).rgb;

            vec3 V = normalize(uCamPos - vWorldPos);
            vec3 L = normalize(vec3(0.4 + (uPointer.x - 0.5) * 1.4, 0.65 + (0.5 - uPointer.y) * 1.1, 1.0));
            float ndl = 0.88 + 0.16 * max(dot(N, L), 0.0);
            float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.4);

            float diag = (vUv.x * 0.85 + vUv.y * 0.55) - (uPointer.x * 0.55 + sin(uTime * 0.55) * 0.14 + 0.35);
            float sheen = exp(-diag * diag * 42.0) * (0.18 + uHighlight * 0.22);

            float borderBand = smoothstep(-0.028, -0.009, d) * (1.0 - smoothstep(-0.004, 0.006, d));
            vec3 borderCol = mix(uAccent, vec3(0.92, 0.98, 1.0), 0.48 + 0.22 * sin(vUv.x * 3.14159 + uTime));

            vec3 col = texCol * ndl + vec3(0.75, 0.93, 1.0) * sheen;
            col = mix(col, borderCol, clamp(borderBand * 0.84 + fresnel * 0.18, 0.0, 0.92));

            float alpha = mask * uOpacity;
            if (uCenterMask > 0.5) {
                vec2 screenUv = gl_FragCoord.xy / max(uResolution, vec2(1.0));
                float distFromCenter = abs(screenUv.x - 0.5);
                float clearFactor = smoothstep(0.14, 0.36, distFromCenter);
                float topBottomFade = smoothstep(0.0, 0.16, screenUv.y) * smoothstep(1.0, 0.78, screenUv.y);
                col = mix(vec3(0.024, 0.042, 0.104), col, mix(0.18, 1.0, clearFactor));
                alpha *= mix(0.18, 0.94, clearFactor) * mix(0.50, 1.0, topBottomFade);
            }

            fragColor = vec4(col, alpha);
        }
    `;

    // =========================================================================
    // WebGL2 충돌 스파크 & 충격파 링 이펙트 엔진 (가만히 있을 때 0 노이즈, 상호작용 시 즉각 타격감)
    // =========================================================================
    const SPARK_PALETTE = [
        [0.22, 0.80, 1.00], // Electric Cyan
        [0.36, 0.58, 1.00], // Brand Blue
        [0.68, 0.42, 1.00], // Studio Violet
        [1.00, 0.82, 0.24], // NNN Gold
        [0.20, 0.90, 0.68]  // Live Emerald
    ];

    const createImpactFxEngine = (gl) => {
        const MAX_SPARKS = 240;
        const MAX_RINGS = 4;

        const sparkProg = createProgram(gl, SPARK_VS, SPARK_FS);
        if (!sparkProg) return null;

        const sparks = [];
        const rings = Array.from({ length: MAX_RINGS }, () => ({ x: 0.5, y: 0.5, radius: 0, alpha: 0, speed: 0.9, active: false }));
        const ringUniformData = new Float32Array(MAX_RINGS * 4);
        const vertexData = new Float32Array(MAX_SPARKS * 7); // x, y, r, g, b, a, size

        const vao = gl.createVertexArray();
        const vbo = gl.createBuffer();
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        gl.bufferData(gl.ARRAY_BUFFER, vertexData.byteLength, gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 28, 0);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, 8);
        gl.enableVertexAttribArray(2);
        gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 28, 24);
        gl.bindVertexArray(null);

        const uDprLoc = gl.getUniformLocation(sparkProg, 'uDpr');
        let ringCursor = 0;

        const spawnSparks = (nx, ny, count, color, speedScale) => {
            const mult = speedScale || 1.0;
            for (let i = 0; i < count; i += 1) {
                if (sparks.length >= MAX_SPARKS) sparks.shift();
                const angle = Math.random() * Math.PI * 2;
                const speed = (0.18 + Math.random() * 0.52) * mult;
                const col = color || SPARK_PALETTE[i % SPARK_PALETTE.length];
                const life = 0.34 + Math.random() * 0.34;
                sparks.push({
                    x: nx,
                    y: ny,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    r: col[0],
                    g: col[1],
                    b: col[2],
                    life,
                    maxLife: life,
                    size: 4.5 + Math.random() * 6.5
                });
            }
        };

        const spawnShockwave = (nx, ny, power) => {
            const ring = rings[ringCursor % MAX_RINGS];
            ringCursor += 1;
            ring.x = nx;
            ring.y = ny;
            ring.radius = 0.02;
            ring.alpha = 0.85 * Math.min(power || 1.0, 1.2);
            ring.speed = 0.88 * (power || 1.0);
            ring.active = true;
            spawnSparks(nx, ny, Math.round(24 * (power || 1.0)), null, 1.25 * (power || 1.0));
        };

        const step = (dt, aspect) => {
            const safeDt = Math.min(Math.max(dt, 0.004), 0.033);
            const invAspect = 1.0 / Math.max(aspect, 0.5);

            for (let i = 0; i < MAX_RINGS; i += 1) {
                const r = rings[i];
                if (r.active) {
                    r.radius += r.speed * safeDt;
                    r.alpha *= Math.pow(0.06, safeDt);
                    if (r.alpha < 0.008 || r.radius > 1.45) {
                        r.active = false;
                        r.alpha = 0;
                    }
                }
                ringUniformData[i * 4] = r.x;
                ringUniformData[i * 4 + 1] = r.y;
                ringUniformData[i * 4 + 2] = r.radius;
                ringUniformData[i * 4 + 3] = r.alpha;
            }

            const drag = Math.pow(0.08, safeDt);
            for (let i = sparks.length - 1; i >= 0; i -= 1) {
                const s = sparks[i];
                s.life -= safeDt;
                if (s.life <= 0) {
                    sparks.splice(i, 1);
                    continue;
                }
                s.x += s.vx * invAspect * safeDt;
                s.y += s.vy * safeDt;
                s.vx *= drag;
                s.vy = s.vy * drag - 0.12 * safeDt;
            }
        };

        const renderSparks = (dpr) => {
            if (sparks.length === 0) return;
            const count = sparks.length;
            for (let i = 0; i < count; i += 1) {
                const s = sparks[i];
                const t = Math.max(0, s.life / s.maxLife);
                const off = i * 7;
                vertexData[off] = s.x * 2.0 - 1.0;
                vertexData[off + 1] = s.y * 2.0 - 1.0;
                vertexData[off + 2] = s.r;
                vertexData[off + 3] = s.g;
                vertexData[off + 4] = s.b;
                vertexData[off + 5] = t * t;
                vertexData[off + 6] = s.size * (0.45 + 0.55 * t);
            }

            gl.disable(gl.DEPTH_TEST);
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
            gl.useProgram(sparkProg);
            gl.bindVertexArray(vao);
            gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
            gl.bufferSubData(gl.ARRAY_BUFFER, 0, vertexData.subarray(0, count * 7));
            gl.uniform1f(uDprLoc, dpr);
            gl.drawArrays(gl.POINTS, 0, count);
            gl.bindVertexArray(null);
        };

        const destroy = () => {
            gl.deleteBuffer(vbo);
            gl.deleteVertexArray(vao);
            gl.deleteProgram(sparkProg);
        };

        return {
            spawnSparks,
            spawnShockwave,
            step,
            renderSparks,
            ringUniformData,
            getActiveFxCount: () => sparks.length + rings.filter((r) => r.active).length,
            destroy
        };
    };

    // =========================================================================
    // 프로젝트 이미지 자동 수집기
    // =========================================================================
    const resolveAssetPath = (value) => {
        if (!value || typeof value !== 'string') return value || '';
        if (window.NNNUtils && window.NNNUtils.assetPath) return window.NNNUtils.assetPath(value);
        if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|\/|\.\.\/|#)/i.test(value)) return value;
        const base = (document.documentElement && document.documentElement.getAttribute('data-asset-base')) || '';
        return base + value;
    };

    const loadSortedProjects = (activeOnly) => {
        const loadAll = (window.ProjectManager && ProjectManager.loadProjectsData)
            ? ProjectManager.loadProjectsData().then(() => (ProjectManager.getAll && ProjectManager.getAll()) || [])
            : fetch(resolveAssetPath('data/projects.json'), { cache: 'no-cache' })
                .then((res) => (res.ok ? res.json() : { all: [] }))
                .then((json) => (Array.isArray(json.all) ? json.all : []));

        return loadAll
            .then((all) => {
                const filtered = all.filter((p) => p && p.image && (!activeOnly || p.status === 'active'));
                return filtered.slice().sort((a, b) => {
                    const aPin = a.pinned === true ? 0 : 1;
                    const bPin = b.pinned === true ? 0 : 1;
                    if (aPin !== bPin) return aPin - bPin;
                    const aActive = a.status === 'active' ? 0 : 1;
                    const bActive = b.status === 'active' ? 0 : 1;
                    if (aActive !== bActive) return aActive - bActive;
                    const aVisits = Number.isFinite(a.metrics && a.metrics.visits) ? a.metrics.visits : -1;
                    const bVisits = Number.isFinite(b.metrics && b.metrics.visits) ? b.metrics.visits : -1;
                    if (bVisits !== aVisits) return bVisits - aVisits;
                    return (a.order || 999) - (b.order || 999);
                });
            })
            .catch(() => []);
    };

    const collectDetailWingImages = (projectId) => {
        const loader = (window.ProjectManager && ProjectManager.loadProjectsData)
            ? ProjectManager.loadProjectsData().catch(() => null)
            : Promise.resolve(null);

        return loader.then(() => {
            const configs = window.ProjectDetailConfigs || {};
            const config = projectId ? configs[projectId] : null;
            const seen = new Set();
            const wings = [];
            if (config && Array.isArray(config.gallery)) {
                config.gallery.forEach((item) => {
                    if (item && item.src && !seen.has(item.src)) {
                        seen.add(item.src);
                        wings.push(item.src);
                    }
                });
            }
            return wings.slice(0, 4);
        });
    };

    const CARD_ACCENTS = [
        [0.22, 0.74, 0.97],
        [0.58, 0.36, 0.98],
        [0.16, 0.56, 1.00],
        [0.14, 0.84, 0.62],
        [0.98, 0.76, 0.16]
    ];

    // =========================================================================
    // 홈 히어로 풀폭 물리 인터랙티브 게임 카드 놀이터 (4중 텍스트 보호 · 충돌 스파크 연동)
    // =========================================================================
    const createHeroPhysicsPlayground = (heroHost, arenaEl, impactFx) => {
        if (!arenaEl) return null;
        const reduced = isReducedMotion();
        const bodies = [];
        let topZ = 10;
        let dragged = null;
        let resetting = false;
        let activePointer = null;

        const fabEl = heroHost.querySelector('[data-hero-playground-fab]');
        const burstBtn = heroHost.querySelector('[data-playground-burst]');
        const resetBtn = heroHost.querySelector('[data-playground-reset]');

        const getHeroLayoutMetrics = () => {
            const heroRect = heroHost.getBoundingClientRect();
            const w = Math.max(heroRect.width || heroHost.clientWidth || 1280, 320);
            const h = Math.max(heroRect.height || heroHost.clientHeight || 540, 320);
            const headerEl = document.querySelector('.main-header');
            const topSafe = (headerEl ? headerEl.offsetHeight : 64) + 14;

            const contentEl = heroHost.querySelector('.hero-content');
            let safeRect = { left: 24, top: topSafe, right: w * 0.48, bottom: h - 24 };
            if (contentEl && heroRect.width > 0) {
                const cRect = contentEl.getBoundingClientRect();
                safeRect = {
                    left: Math.max(0, cRect.left - heroRect.left - 18),
                    top: Math.max(topSafe, cRect.top - heroRect.top - 14),
                    right: Math.min(w * 0.62, cRect.right - heroRect.left + 26),
                    bottom: Math.min(h - 12, cRect.bottom - heroRect.top + 18)
                };
            }

            const openLeft = Math.min(Math.max(safeRect.right + 14, w * 0.46), Math.max(w - 260, safeRect.right));
            const openRight = Math.max(openLeft + 240, w - 24);
            const openTop = topSafe + 12;
            const openBottom = Math.max(openTop + 240, h - 54);
            return { w, h, topSafe, safeRect, openLeft, openRight, openTop, openBottom };
        };

        const computeOverlapRatio = (b, safe) => {
            const x1 = Math.max(b.x - b.w * 0.5, safe.left);
            const y1 = Math.max(b.y - b.h * 0.5, safe.top);
            const x2 = Math.min(b.x + b.w * 0.5, safe.right);
            const y2 = Math.min(b.y + b.h * 0.5, safe.bottom);
            if (x2 <= x1 || y2 <= y1) return 0;
            return Math.min(1, ((x2 - x1) * (y2 - y1)) / Math.max(b.w * b.h, 1));
        };

        // 초기 배치: 좌측 텍스트와 0% 겹치도록 우측 열린 공간 중앙에 2열 아치 전시
        const computeHomePositions = (count) => {
            const m = getHeroLayoutMetrics();
            const openW = m.openRight - m.openLeft;
            const openH = m.openBottom - m.openTop;
            const cardW = Math.min(Math.max(Math.round(openW * 0.285), 124), 178);
            const cardH = Math.round(cardW * 0.72);
            const cx = m.openLeft + openW * 0.5;
            const cy = m.openTop + openH * 0.49;

            const layouts = [
                { x: cx - cardW * 0.96, y: cy - cardH * 0.56, angle: -0.06 },
                { x: cx, y: cy - cardH * 0.70, angle: 0.015 },
                { x: cx + cardW * 0.96, y: cy - cardH * 0.52, angle: 0.07 },
                { x: cx - cardW * 1.12, y: cy + cardH * 0.54, angle: -0.09 },
                { x: cx - cardW * 0.37, y: cy + cardH * 0.62, angle: -0.025 },
                { x: cx + cardW * 0.37, y: cy + cardH * 0.60, angle: 0.035 },
                { x: cx + cardW * 1.12, y: cy + cardH * 0.50, angle: 0.09 }
            ];
            return Array.from({ length: count }, (_, idx) => {
                const slot = layouts[idx % layouts.length];
                return {
                    w: cardW,
                    h: cardH,
                    x: Math.min(Math.max(slot.x, m.openLeft + cardW * 0.5), m.w - cardW * 0.5 - 16),
                    y: Math.min(Math.max(slot.y, m.topSafe + cardH * 0.5), m.h - cardH * 0.5 - 20),
                    angle: slot.angle
                };
            });
        };

        const emitFxFromHero = (hx, hy, type, color, countOrPower) => {
            if (!impactFx || reduced) return;
            const rect = heroHost.getBoundingClientRect();
            if (rect.width <= 0 || rect.height <= 0) return;
            const nx = Math.min(Math.max(hx / rect.width, 0.02), 0.98);
            const ny = Math.min(Math.max(1.0 - hy / rect.height, 0.02), 0.98);
            if (type === 'shockwave') {
                impactFx.spawnShockwave(nx, ny, countOrPower || 1.0);
            } else {
                impactFx.spawnSparks(nx, ny, countOrPower || 10, color, 0.95);
            }
        };

        const applyDomTransforms = () => {
            for (let i = 0; i < bodies.length; i += 1) {
                const b = bodies[i];
                const left = (b.x - b.w * 0.5).toFixed(1);
                const top = (b.y - b.h * 0.5).toFixed(1);
                const deg = (b.angle * (180 / Math.PI)).toFixed(2);
                const scale = b.scale.toFixed(3);
                b.el.style.width = `${b.w}px`;
                b.el.style.height = `${b.h}px`;
                b.el.style.opacity = b.opacity.toFixed(3);
                b.el.style.transform = `translate3d(${left}px, ${top}px, 0) rotate(${deg}deg) scale(${scale})`;
            }
        };

        const syncCardTranslations = () => {
            const U = window.NNNUtils;
            const lang = U && U.getCurrentLanguage ? U.getCurrentLanguage() : (document.documentElement.lang || 'ko');
            bodies.forEach((b) => {
                const proj = b.project;
                const titleEl = b.el.querySelector('.hero-physics-title');
                const metricEl = b.el.querySelector('.hero-physics-metric');
                const title = U && U.pickLocalized ? U.pickLocalized(proj.title, lang) : proj.id;
                if (titleEl) titleEl.textContent = title;
                b.el.setAttribute('aria-label', title);
                if (metricEl && proj.metrics && typeof proj.metrics.visits === 'number') {
                    metricEl.textContent = U ? U.formatMetricValue(proj.metrics.visits, lang) : proj.metrics.visits.toLocaleString();
                }
            });
        };

        const triggerShockwave = (originX, originY, power) => {
            const m = getHeroLayoutMetrics();
            const ox = typeof originX === 'number' ? originX : (m.openLeft + m.openRight) * 0.5;
            const oy = typeof originY === 'number' ? originY : (m.openTop + m.openBottom) * 0.5;
            const strength = power || 1.0;
            resetting = false;

            emitFxFromHero(ox, oy, 'shockwave', null, strength);

            for (let i = 0; i < bodies.length; i += 1) {
                const b = bodies[i];
                let dx = b.x - ox;
                let dy = b.y - oy;
                const dist = Math.hypot(dx, dy) || 1;
                if (dist < 18) {
                    const a = (i / Math.max(bodies.length, 1)) * Math.PI * 2;
                    dx = Math.cos(a);
                    dy = Math.sin(a);
                } else {
                    dx /= dist;
                    dy /= dist;
                }
                const falloff = Math.max(0.32, 1.0 - dist / (m.w * 0.95));
                const impulse = (680 + Math.random() * 260) * falloff * strength;
                b.vx += dx * impulse;
                b.vy += dy * impulse - 70 * strength;
                b.omega += (Math.random() - 0.5) * 7.2 * strength;
            }
        };

        const arrangeCards = () => {
            const homes = computeHomePositions(bodies.length);
            bodies.forEach((b, idx) => {
                b.homeX = homes[idx].x;
                b.homeY = homes[idx].y;
                b.homeAngle = homes[idx].angle;
                b.w = homes[idx].w;
                b.h = homes[idx].h;
                b.radius = Math.hypot(b.w, b.h) * 0.34;
                if (reduced) {
                    b.x = b.homeX;
                    b.y = b.homeY;
                    b.angle = b.homeAngle;
                    b.opacity = 1;
                    b.scale = 1;
                    b.vx = 0;
                    b.vy = 0;
                    b.omega = 0;
                }
            });
            resetting = !reduced;
            if (reduced) applyDomTransforms();
        };

        const buildCards = (projects) => {
            arenaEl.innerHTML = '';
            bodies.length = 0;
            const U = window.NNNUtils;
            const lang = U && U.getCurrentLanguage ? U.getCurrentLanguage() : 'ko';
            const homes = computeHomePositions(projects.length);

            projects.forEach((proj, idx) => {
                const slot = homes[idx];
                const el = document.createElement('a');
                el.className = 'hero-physics-card';
                el.href = proj.detailPage || 'projects-roblox.html';
                el.setAttribute('data-cta', 'hero-physics-card');
                el.setAttribute('data-project-id', proj.id || '');
                el.setAttribute('data-cta-origin', 'hero-physics-playground');
                el.setAttribute('draggable', 'false');

                const title = U && U.pickLocalized ? U.pickLocalized(proj.title, lang) : proj.id;
                const visitText = (proj.metrics && typeof proj.metrics.visits === 'number')
                    ? (U ? U.formatMetricValue(proj.metrics.visits, lang) : proj.metrics.visits.toLocaleString())
                    : '';
                const safeImg = U ? U.escapeHtml(resolveAssetPath(proj.image)) : resolveAssetPath(proj.image);
                const safeTitle = U ? U.escapeHtml(title) : title;
                const safeVisit = U ? U.escapeHtml(visitText) : visitText;

                el.setAttribute('aria-label', title);
                el.innerHTML = `
                    <div class="hero-physics-media">
                        <img src="${safeImg}" alt="${safeTitle}" draggable="false" loading="eager" decoding="async">
                        ${safeVisit ? `<span class="hero-physics-metric">${safeVisit}</span>` : ''}
                    </div>
                    <div class="hero-physics-footer">
                        <span class="hero-physics-title">${safeTitle}</span>
                        <span class="hero-physics-arrow" aria-hidden="true">&#8599;</span>
                    </div>
                `;
                el.style.zIndex = String(idx + 1);
                arenaEl.appendChild(el);

                const body = {
                    project: proj,
                    el,
                    x: slot.x,
                    y: slot.y,
                    homeX: slot.x,
                    homeY: slot.y,
                    homeAngle: slot.angle,
                    vx: 0,
                    vy: 0,
                    angle: slot.angle,
                    omega: 0,
                    opacity: 1,
                    scale: 1,
                    overlap: 0,
                    w: slot.w,
                    h: slot.h,
                    radius: Math.hypot(slot.w, slot.h) * 0.34,
                    color: SPARK_PALETTE[idx % SPARK_PALETTE.length],
                    phase: idx * 1.15,
                    movedDist: 0,
                    dragOffsetX: 0,
                    dragOffsetY: 0,
                    lastClientX: 0,
                    lastClientY: 0,
                    lastMoveTs: 0,
                    suppressClick: false
                };

                el.addEventListener('pointerdown', (event) => {
                    if (event.button !== 0) return;
                    event.stopPropagation();
                    resetting = false;
                    dragged = body;
                    topZ += 1;
                    el.style.zIndex = String(topZ);
                    el.classList.add('is-grabbed');
                    const rect = heroHost.getBoundingClientRect();
                    body.dragOffsetX = (event.clientX - rect.left) - body.x;
                    body.dragOffsetY = (event.clientY - rect.top) - body.y;
                    body.lastClientX = event.clientX;
                    body.lastClientY = event.clientY;
                    body.lastMoveTs = performance.now();
                    body.movedDist = 0;
                    body.suppressClick = false;
                    body.vx = 0;
                    body.vy = 0;
                    body.omega = 0;
                    if (el.setPointerCapture) {
                        try { el.setPointerCapture(event.pointerId); } catch (_e) { /* 무시 */ }
                    }
                });

                el.addEventListener('pointermove', (event) => {
                    if (dragged !== body) return;
                    const now = performance.now();
                    const dtMs = Math.max(now - body.lastMoveTs, 8);
                    const dx = event.clientX - body.lastClientX;
                    const dy = event.clientY - body.lastClientY;
                    body.movedDist += Math.hypot(dx, dy);
                    body.lastClientX = event.clientX;
                    body.lastClientY = event.clientY;
                    body.lastMoveTs = now;

                    const rect = heroHost.getBoundingClientRect();
                    const m = getHeroLayoutMetrics();
                    const padX = body.w * 0.45;
                    const padY = body.h * 0.45;
                    body.x = Math.min(Math.max((event.clientX - rect.left) - body.dragOffsetX, padX), m.w - padX);
                    body.y = Math.min(Math.max((event.clientY - rect.top) - body.dragOffsetY, m.topSafe + padY), m.h - padY);
                    body.vx = Math.min(Math.max((dx / dtMs) * 1000, -1700), 1700);
                    body.vy = Math.min(Math.max((dy / dtMs) * 1000, -1700), 1700);
                    body.omega = Math.min(Math.max(dx * 0.08, -6.5), 6.5);
                    if (reduced) applyDomTransforms();
                });

                const releaseDrag = () => {
                    if (dragged !== body) return;
                    el.classList.remove('is-grabbed');
                    if (body.movedDist > 8) {
                        body.suppressClick = true;
                        if (Math.hypot(body.vx, body.vy) > 260) {
                            emitFxFromHero(body.x, body.y, 'sparks', body.color, 8);
                        }
                    }
                    dragged = null;
                };
                el.addEventListener('pointerup', releaseDrag);
                el.addEventListener('pointercancel', releaseDrag);

                el.addEventListener('click', (event) => {
                    if (body.suppressClick) {
                        event.preventDefault();
                        event.stopPropagation();
                        body.suppressClick = false;
                    }
                });

                bodies.push(body);
            });

            applyDomTransforms();
            arenaEl.classList.add('is-ready');
            if (fabEl) fabEl.classList.add('is-ready');
        };

        // 히어로 전체 마우스 스치기(Repulsion)
        const onHeroPointerMove = (event) => {
            if (reduced || dragged || heroHost.clientWidth < 1024) return;
            const rect = heroHost.getBoundingClientRect();
            const hx = event.clientX - rect.left;
            const hy = event.clientY - rect.top;
            if (!activePointer) {
                activePointer = { x: hx, y: hy };
                return;
            }
            const mvx = hx - activePointer.x;
            const mvy = hy - activePointer.y;
            activePointer.x = hx;
            activePointer.y = hy;
            const speed = Math.hypot(mvx, mvy);
            if (speed < 2.2) return;

            // 좌측 텍스트·버튼 위를 천천히 움직일 때는 카드를 굳이 흔들지 않음
            if (event.target && event.target.closest && event.target.closest('.hero-content > *')) return;

            resetting = false;
            for (let i = 0; i < bodies.length; i += 1) {
                const b = bodies[i];
                const dx = b.x - hx;
                const dy = b.y - hy;
                const dist = Math.hypot(dx, dy);
                const hitRange = b.radius + 42;
                if (dist > 0.1 && dist < hitRange) {
                    const push = (1.0 - dist / hitRange) * Math.min(speed * 14.5, 340);
                    b.vx += (dx / dist) * push + mvx * 5.2;
                    b.vy += (dy / dist) * push + mvy * 5.2;
                    b.omega += ((dx * mvy - dy * mvx) / Math.max(dist * dist, 900)) * 9.5;
                }
            }
        };

        const onHeroPointerLeave = () => { activePointer = null; };

        heroHost.addEventListener('pointermove', onHeroPointerMove, { passive: true });
        heroHost.addEventListener('pointerleave', onHeroPointerLeave);

        if (burstBtn) {
            burstBtn.addEventListener('click', (event) => {
                event.stopPropagation();
                triggerShockwave(null, null, 1.15);
            });
        }
        if (resetBtn) {
            resetBtn.addEventListener('click', (event) => {
                event.stopPropagation();
                arrangeCards();
            });
        }

        const onLang = () => syncCardTranslations();
        document.addEventListener('languageChanged', onLang);

        const stepPhysics = (dt, timeSec) => {
            if (bodies.length === 0 || reduced || heroHost.clientWidth < 1024) return;
            const m = getHeroLayoutMetrics();
            const safeDt = Math.min(dt, 0.032);

            for (let i = 0; i < bodies.length; i += 1) {
                const b = bodies[i];
                const overlap = computeOverlapRatio(b, m.safeRect);
                b.overlap = overlap;

                // 겹침 구간 자동 디밍 + 미세 축소 (텍스트 뒤를 지날 때 가독성 100% 보호)
                const targetOpacity = b === dragged ? 1.0 : (1.0 - Math.min(overlap * 1.2, 1.0) * 0.74);
                const targetScale = b === dragged ? 1.07 : (1.0 - overlap * 0.08);
                b.opacity += (targetOpacity - b.opacity) * 0.16;
                b.scale += (targetScale - b.scale) * 0.16;

                if (b === dragged) continue;

                if (resetting) {
                    b.vx += (b.homeX - b.x) * 14.0 * safeDt;
                    b.vy += (b.homeY - b.y) * 14.0 * safeDt;
                    b.omega += (b.homeAngle - b.angle) * 14.0 * safeDt;
                    b.vx *= 0.84;
                    b.vy *= 0.84;
                    b.omega *= 0.82;
                } else {
                    b.vy += Math.sin(timeSec * 1.35 + b.phase) * 12.0 * safeDt;
                    b.vx += Math.cos(timeSec * 1.0 + b.phase) * 8.0 * safeDt;

                    // 소프트 안전지대 자기장: 세게 던질 땐 통과하고, 감속해 텍스트 뒤에 머무르려 하면 우측 여백으로 서서히 복귀
                    if (overlap > 0.01) {
                        const speed = Math.hypot(b.vx, b.vy);
                        const fieldFactor = speed > 360 ? 0.16 : 1.0;
                        const pushRight = (m.safeRect.right + b.w * 0.55 - b.x);
                        b.vx += Math.max(pushRight * 3.4, 240) * fieldFactor * safeDt;
                        const safeMidY = (m.safeRect.top + m.safeRect.bottom) * 0.5;
                        b.vy += Math.sign(b.y - safeMidY || 1) * 95 * overlap * fieldFactor * safeDt;
                    }

                    const dragFactor = Math.pow(0.32, safeDt);
                    b.vx *= dragFactor;
                    b.vy *= dragFactor;
                    b.omega *= Math.pow(0.22, safeDt);
                }

                b.x += b.vx * safeDt;
                b.y += b.vy * safeDt;
                b.angle += b.omega * safeDt;
                b.angle = Math.min(Math.max(b.angle, -0.58), 0.58);

                // 히어로 풀폭 4면 벽 탄성 반발 (상단은 고정 헤더 64px 아래로 안전 제한)
                const halfW = b.w * 0.48;
                const halfH = b.h * 0.48;
                const minX = halfW + 12;
                const maxX = m.w - halfW - 12;
                const minY = m.topSafe + halfH;
                const maxY = m.h - halfH - 14;

                if (b.x < minX) {
                    if (Math.abs(b.vx) > 200) emitFxFromHero(minX * 0.35, b.y, 'sparks', b.color, 7);
                    b.x = minX; b.vx = Math.abs(b.vx) * 0.76; b.omega *= -0.7;
                }
                if (b.x > maxX) {
                    if (Math.abs(b.vx) > 200) emitFxFromHero(m.w - halfW * 0.25, b.y, 'sparks', b.color, 7);
                    b.x = maxX; b.vx = -Math.abs(b.vx) * 0.76; b.omega *= -0.7;
                }
                if (b.y < minY) {
                    if (Math.abs(b.vy) > 200) emitFxFromHero(b.x, m.topSafe + 6, 'sparks', b.color, 7);
                    b.y = minY; b.vy = Math.abs(b.vy) * 0.76;
                }
                if (b.y > maxY) {
                    if (Math.abs(b.vy) > 200) emitFxFromHero(b.x, m.h - 10, 'sparks', b.color, 7);
                    b.y = maxY; b.vy = -Math.abs(b.vy) * 0.76;
                }
            }

            // 카드 간 탄성 충돌 + 충돌 스파크
            if (!resetting) {
                for (let i = 0; i < bodies.length; i += 1) {
                    for (let j = i + 1; j < bodies.length; j += 1) {
                        const a = bodies[i];
                        const b = bodies[j];
                        const dx = b.x - a.x;
                        const dy = b.y - a.y;
                        const dist = Math.hypot(dx, dy) || 0.001;
                        const minDist = (a.radius + b.radius) * 0.88;
                        if (dist < minDist) {
                            const nx = dx / dist;
                            const ny = dy / dist;
                            const overlap = (minDist - dist) * 0.5;
                            if (a !== dragged) { a.x -= nx * overlap; a.y -= ny * overlap; }
                            if (b !== dragged) { b.x += nx * overlap; b.y += ny * overlap; }

                            const rvx = b.vx - a.vx;
                            const rvy = b.vy - a.vy;
                            const velAlongNormal = rvx * nx + rvy * ny;
                            if (velAlongNormal < 0) {
                                const impulse = -1.58 * velAlongNormal * 0.5;
                                if (a !== dragged) { a.vx -= nx * impulse; a.vy -= ny * impulse; }
                                if (b !== dragged) { b.vx += nx * impulse; b.vy += ny * impulse; }
                                if (Math.abs(velAlongNormal) > 120) {
                                    emitFxFromHero((a.x + b.x) * 0.5, (a.y + b.y) * 0.5, 'sparks', a.color, 10);
                                }
                            }
                        }
                    }
                }
            } else {
                const settled = bodies.every((b) => Math.hypot(b.homeX - b.x, b.homeY - b.y) < 1.2 && Math.hypot(b.vx, b.vy) < 8);
                if (settled) resetting = false;
            }

            applyDomTransforms();
        };

        return {
            buildCards,
            stepPhysics,
            triggerShockwave,
            arrangeCards,
            getState: () => ({
                count: bodies.length,
                positions: bodies.map((b) => ({
                    id: b.project.id,
                    x: Math.round(b.x),
                    y: Math.round(b.y),
                    opacity: Number(b.opacity.toFixed(2)),
                    overlap: Number(b.overlap.toFixed(2))
                }))
            }),
            destroy: () => {
                heroHost.removeEventListener('pointermove', onHeroPointerMove);
                heroHost.removeEventListener('pointerleave', onHeroPointerLeave);
                document.removeEventListener('languageChanged', onLang);
            }
        };
    };

    // =========================================================================
    // 통합 WebGL2 클린 스튜디오 스테이지 (hero | detail | wall)
    // =========================================================================
    const createStudioStage = (host, rawPreset) => {
        if (!host || host.dataset.webglMounted === 'true') return null;
        const mode = rawPreset === 'hero' ? 'hero' : (rawPreset === 'detail' ? 'detail' : 'wall');
        const reduced = isReducedMotion();

        const canvas = document.createElement('canvas');
        canvas.className = 'webgl-stage-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        canvas.setAttribute('role', 'presentation');

        const gl = createWebGL2Context(canvas, reduced);
        if (!gl) return null;

        const isHero = mode === 'hero';
        const isDetail = mode === 'detail';
        const isWall = mode === 'wall';

        const bgProg = createProgram(gl, FULLSCREEN_VS, STUDIO_BG_FS);
        const impactFx = createImpactFxEngine(gl);
        const cardProg = (isDetail || isWall) ? createProgram(gl, CARD_VS, CARD_FS) : null;
        if (!bgProg || !impactFx || ((isDetail || isWall) && !cardProg)) {
            if (bgProg) gl.deleteProgram(bgProg);
            if (impactFx) impactFx.destroy();
            if (cardProg) gl.deleteProgram(cardProg);
            return null;
        }

        host.dataset.webglMounted = 'true';
        host.classList.add('has-webgl-stage');
        host.insertBefore(canvas, host.firstChild);

        const bgVao = gl.createVertexArray();
        const bgLoc = {
            resolution: gl.getUniformLocation(bgProg, 'uResolution'),
            pointer: gl.getUniformLocation(bgProg, 'uPointer'),
            time: gl.getUniformLocation(bgProg, 'uTime'),
            mode: gl.getUniformLocation(bgProg, 'uMode'),
            rings: gl.getUniformLocation(bgProg, 'uRings[0]')
        };

        let quadGeo = null;
        let cardVao = null;
        let cardLoc = null;
        if (cardProg) {
            quadGeo = createQuadGeometry(gl);
            cardVao = gl.createVertexArray();
            gl.bindVertexArray(cardVao);
            gl.bindBuffer(gl.ARRAY_BUFFER, quadGeo.vbo);
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, quadGeo.ebo);
            gl.enableVertexAttribArray(0);
            gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
            gl.enableVertexAttribArray(1);
            gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
            gl.bindVertexArray(null);

            cardLoc = {
                model: gl.getUniformLocation(cardProg, 'uModel'),
                view: gl.getUniformLocation(cardProg, 'uView'),
                proj: gl.getUniformLocation(cardProg, 'uProj'),
                tex: gl.getUniformLocation(cardProg, 'uTex'),
                texAspect: gl.getUniformLocation(cardProg, 'uTexAspect'),
                cardAspect: gl.getUniformLocation(cardProg, 'uCardAspect'),
                opacity: gl.getUniformLocation(cardProg, 'uOpacity'),
                time: gl.getUniformLocation(cardProg, 'uTime'),
                pointer: gl.getUniformLocation(cardProg, 'uPointer'),
                camPos: gl.getUniformLocation(cardProg, 'uCamPos'),
                accent: gl.getUniformLocation(cardProg, 'uAccent'),
                doubleSided: gl.getUniformLocation(cardProg, 'uDoubleSided'),
                highlight: gl.getUniformLocation(cardProg, 'uHighlight'),
                centerMask: gl.getUniformLocation(cardProg, 'uCenterMask'),
                resolution: gl.getUniformLocation(cardProg, 'uResolution')
            };
        }

        const arenaEl = isHero ? host.querySelector('[data-hero-playground]') : null;
        const playground = isHero ? createHeroPhysicsPlayground(host, arenaEl, impactFx) : null;

        const detailWings = [];
        const wallTiles = [];
        const ownedTextures = [];
        const projMat = mat4Identity();
        const viewMat = mat4Identity();
        const pointer = { x: 0.62, y: 0.45, tx: 0.62, ty: 0.45 };
        let width = 1;
        let height = 1;
        let dpr = 1;
        let rafId = 0;
        let inView = true;
        let destroyed = false;
        let startTime = performance.now();
        let lastFrameMs = performance.now();
        let lastRenderMs = 0;
        let heroCardsRequested = false;
        let detailWingsRequested = false;

        const isDesktopStage = () => (host.clientWidth || window.innerWidth) >= 1024;

        const resize = () => {
            if (destroyed || gl.isContextLost()) return;
            const rect = host.getBoundingClientRect();
            const cssW = Math.max(1, Math.round(rect.width));
            const cssH = Math.max(1, Math.round(rect.height));
            dpr = Math.min(window.devicePixelRatio || 1, isDesktopStage() ? 2 : 1.5);
            width = Math.max(1, Math.round(cssW * dpr));
            height = Math.max(1, Math.round(cssH * dpr));
            if (canvas.width !== width || canvas.height !== height) {
                canvas.width = width;
                canvas.height = height;
            }
            gl.viewport(0, 0, width, height);
            mat4Perspective(projMat, 46 * (Math.PI / 180), width / height, 0.1, 45.0);
        };

        const renderFrame = (timeSec, dt) => {
            if (destroyed || gl.isContextLost()) return;

            pointer.x += (pointer.tx - pointer.x) * (reduced ? 1 : 0.10);
            pointer.y += (pointer.ty - pointer.y) * (reduced ? 1 : 0.10);

            const aspect = width / Math.max(height, 1);
            if (!reduced) {
                impactFx.step(dt, aspect);
            }

            // Pass 1: 클린 스튜디오 배경 + 마이크로 도트 + 충격파 링
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            gl.viewport(0, 0, width, height);
            gl.clearColor(0.024, 0.042, 0.104, 1.0);
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

            gl.disable(gl.DEPTH_TEST);
            gl.disable(gl.BLEND);
            gl.useProgram(bgProg);
            gl.bindVertexArray(bgVao);
            gl.uniform2f(bgLoc.resolution, width, height);
            gl.uniform2f(bgLoc.pointer, pointer.x, 1.0 - pointer.y);
            gl.uniform1f(bgLoc.time, timeSec);
            gl.uniform1f(bgLoc.mode, isHero ? 0.0 : (isDetail ? 1.0 : 2.0));
            gl.uniform4fv(bgLoc.rings, impactFx.ringUniformData);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
            gl.bindVertexArray(null);

            // 홈 히어로 물리 카드 스텝 (데스크톱 >=1024px 에서만 실행)
            if (playground && isDesktopStage()) {
                playground.stepPhysics(dt, timeSec);
            }

            // Pass 2: 서브 페이지 선명한 3D 게임 씬 카드 레이어
            if (cardProg && cardLoc && ((isDetail && host.clientWidth >= 1024 && detailWings.length >= 2) || (isWall && wallTiles.length > 0))) {
                const camX = (pointer.x - 0.5) * 0.26;
                const camY = (0.5 - pointer.y) * 0.14;
                const camZ = 5.4;
                const eye = [camX, camY, camZ];
                mat4LookAt(viewMat, eye, [0, 0, -1.2], [0, 1, 0]);

                gl.enable(gl.DEPTH_TEST);
                gl.depthMask(true);
                gl.disable(gl.CULL_FACE);
                gl.enable(gl.BLEND);
                gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
                gl.useProgram(cardProg);
                gl.bindVertexArray(cardVao);
                gl.uniformMatrix4fv(cardLoc.view, false, viewMat);
                gl.uniformMatrix4fv(cardLoc.proj, false, projMat);
                gl.uniform1f(cardLoc.time, timeSec);
                gl.uniform2f(cardLoc.pointer, pointer.x, pointer.y);
                gl.uniform3f(cardLoc.camPos, eye[0], eye[1], eye[2]);
                gl.uniform1f(cardLoc.doubleSided, 0.0);
                gl.uniform2f(cardLoc.resolution, width, height);

                const drawCard = (poseMat, tex, texAspect, cardAspect, opacity, accent, highlight, centerMask) => {
                    gl.activeTexture(gl.TEXTURE0);
                    gl.bindTexture(gl.TEXTURE_2D, tex);
                    gl.uniform1i(cardLoc.tex, 0);
                    gl.uniformMatrix4fv(cardLoc.model, false, poseMat);
                    gl.uniform1f(cardLoc.texAspect, texAspect);
                    gl.uniform1f(cardLoc.cardAspect, cardAspect);
                    gl.uniform1f(cardLoc.opacity, opacity);
                    gl.uniform3f(cardLoc.accent, accent[0], accent[1], accent[2]);
                    gl.uniform1f(cardLoc.highlight, highlight);
                    gl.uniform1f(cardLoc.centerMask, centerMask);
                    gl.drawElements(gl.TRIANGLES, quadGeo.indexCount, gl.UNSIGNED_SHORT, 0);
                };

                if (isDetail) {
                    const halfH = Math.tan(23 * Math.PI / 180) * (camZ - (-0.52));
                    const halfW = halfH * aspect;
                    const mainX = halfW * 0.77;
                    const subX = halfW * 0.94;
                    const mainW = Math.min(Math.max(halfW * 0.25, 1.75), 2.35);
                    const mainH = mainW * 0.59;
                    const subW = mainW * 0.84;
                    const subH = subW * 0.59;
                    const wingLayout = [
                        { x: -mainX, y: -0.26, z: -0.52, w: mainW, h: mainH, ry: 0.34, rx: 0.04, rz: -0.02, op: 0.92 },
                        { x: mainX, y: -0.26, z: -0.52, w: mainW, h: mainH, ry: -0.34, rx: 0.04, rz: 0.02, op: 0.92 },
                        { x: -subX, y: 0.58, z: -1.42, w: subW, h: subH, ry: 0.42, rx: 0.07, rz: 0.03, op: 0.72 },
                        { x: subX, y: 0.58, z: -1.42, w: subW, h: subH, ry: -0.42, rx: 0.07, rz: -0.03, op: 0.72 }
                    ];
                    const drawOrder = [2, 3, 0, 1];
                    for (let k = 0; k < drawOrder.length; k += 1) {
                        const idx = drawOrder[k];
                        const item = detailWings[idx];
                        const slot = wingLayout[idx];
                        if (!item || !item.tex || !slot) continue;
                        item.fade = reduced ? 1.0 : Math.min(1.0, item.fade + 0.05);
                        const bobY = Math.sin(timeSec * 0.72 + item.phase) * 0.07;
                        const poseMat = mat4Identity();
                        mat4Model(
                            poseMat,
                            slot.x,
                            slot.y + bobY,
                            slot.z,
                            slot.rx + (pointer.y - 0.5) * 0.08,
                            slot.ry + (pointer.x - 0.5) * 0.14,
                            slot.rz,
                            slot.w,
                            slot.h,
                            1.0
                        );
                        drawCard(poseMat, item.tex, item.aspect, slot.w / slot.h, slot.op * item.fade, item.accent, 0.25, 0.0);
                    }
                } else if (isWall) {
                    const tileW = aspect > 2.6 ? 2.86 : 2.35;
                    const tileH = tileW * 0.58;
                    const spacingX = tileW + 0.34;
                    const rowCount = 10;
                    const totalRowSpan = rowCount * spacingX;
                    for (let i = 0; i < wallTiles.length; i += 1) {
                        const tile = wallTiles[i];
                        if (!tile || !tile.tex) continue;
                        tile.fade = reduced ? 1.0 : Math.min(1.0, tile.fade + 0.045);
                        const dir = tile.row === 0 ? -1 : 1;
                        const speed = reduced ? 0 : 0.24;
                        let x = tile.colOffset * spacingX + dir * timeSec * speed;
                        x = ((x + totalRowSpan * 0.5) % totalRowSpan + totalRowSpan) % totalRowSpan - totalRowSpan * 0.5;
                        const y = tile.row === 0 ? 0.72 : -0.82;
                        const z = -1.65 - Math.min(Math.abs(x) * 0.035, 0.55);
                        const poseMat = mat4Identity();
                        mat4Model(
                            poseMat,
                            x,
                            y,
                            z,
                            -0.10 + (pointer.y - 0.5) * 0.08,
                            -x * 0.032 + (pointer.x - 0.5) * 0.14,
                            0,
                            tileW,
                            tileH,
                            1.0
                        );
                        drawCard(poseMat, tile.tex, tile.aspect, tileW / tileH, 0.94 * tile.fade, tile.accent, 0.15, 1.0);
                    }
                }
                gl.bindVertexArray(null);
            }

            // Pass 3: 충돌·충격파 스파크 파티클 (상호작용 시에만 선명하게 톡!)
            impactFx.renderSparks(dpr);
        };

        const stopLoop = () => {
            if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = 0;
            }
        };

        const tick = (now) => {
            rafId = 0;
            if (destroyed || !inView || document.hidden) return;
            // 모바일(<1024px)에서 충격파/스파크가 없는 유휴 상태는 ~20fps로 절전
            if (!isDesktopStage() && (isHero || isDetail) && impactFx.getActiveFxCount() === 0 && (now - lastRenderMs) < 48) {
                rafId = requestAnimationFrame(tick);
                return;
            }
            const dt = (now - lastFrameMs) * 0.001;
            lastFrameMs = now;
            lastRenderMs = now;
            renderFrame((now - startTime) * 0.001, dt);
            rafId = requestAnimationFrame(tick);
        };

        const startLoop = () => {
            if (destroyed || !inView || document.hidden) return;
            lastFrameMs = performance.now();
            if (reduced) {
                renderFrame(2.4, 0.016);
                return;
            }
            if (!rafId) rafId = requestAnimationFrame(tick);
        };

        const onPointerMove = (event) => {
            if (reduced || !inView) return;
            const rect = host.getBoundingClientRect();
            if (rect.width <= 0 || rect.height <= 0) return;
            const nx = (event.clientX - rect.left) / rect.width;
            const ny = (event.clientY - rect.top) / rect.height;
            if (nx >= 0 && nx <= 1 && ny >= 0 && ny <= 1) {
                pointer.tx = nx;
                pointer.ty = ny;
            }
        };

        const onHostClick = (event) => {
            if (reduced) return;
            if (event.target && event.target.closest && event.target.closest('a, button, .hero-physics-card, .hero-content > *, [data-hero-playground-fab]')) return;
            const rect = host.getBoundingClientRect();
            if (rect.width <= 0 || rect.height <= 0) return;
            if (playground) {
                playground.triggerShockwave(event.clientX - rect.left, event.clientY - rect.top, 0.95);
            } else {
                const nx = (event.clientX - rect.left) / rect.width;
                const ny = 1.0 - (event.clientY - rect.top) / rect.height;
                impactFx.spawnShockwave(nx, ny, 0.95);
            }
        };

        host.addEventListener('pointermove', onPointerMove, { passive: true });
        host.addEventListener('click', onHostClick);

        const onVisibility = () => {
            if (document.hidden) stopLoop();
            else startLoop();
        };
        document.addEventListener('visibilitychange', onVisibility);

        const ensureDesktopAssets = () => {
            if (destroyed || !isDesktopStage()) return;
            if (isHero && playground && !heroCardsRequested) {
                heroCardsRequested = true;
                loadSortedProjects(true).then((projects) => {
                    if (destroyed || !projects.length) return;
                    playground.buildCards(projects);
                });
            } else if (isDetail && !detailWingsRequested) {
                detailWingsRequested = true;
                const projectId = document.body.getAttribute('data-project-id');
                collectDetailWingImages(projectId).then((wingUrls) => {
                    if (destroyed || wingUrls.length < 2) return;
                    wingUrls.forEach((url, idx) => {
                        const wing = {
                            tex: null,
                            aspect: 1.6,
                            fade: 0,
                            phase: idx * 1.7 + 0.4,
                            accent: CARD_ACCENTS[idx % CARD_ACCENTS.length]
                        };
                        detailWings.push(wing);
                        loadImageTexture(gl, resolveAssetPath(url), (result) => {
                            if (destroyed) return;
                            wing.tex = result.texture;
                            wing.aspect = result.aspect;
                            ownedTextures.push(result.texture);
                            if (reduced) renderFrame(2.4, 0.016);
                        });
                    });
                });
            }
        };

        let resizeObserver = null;
        if ('ResizeObserver' in window) {
            resizeObserver = new ResizeObserver(() => {
                resize();
                ensureDesktopAssets();
                if (playground && isDesktopStage()) playground.arrangeCards();
                if (reduced) renderFrame(2.4, 0.016);
            });
            resizeObserver.observe(host);
        } else {
            window.addEventListener('resize', () => {
                resize();
                ensureDesktopAssets();
            }, { passive: true });
        }

        let intersectionObserver = null;
        if ('IntersectionObserver' in window) {
            intersectionObserver = new IntersectionObserver((entries) => {
                const entry = entries[0];
                inView = Boolean(entry && entry.isIntersecting);
                if (inView) startLoop();
                else stopLoop();
            }, { threshold: 0.02 });
            intersectionObserver.observe(host);
        }

        canvas.addEventListener('webglcontextlost', (event) => {
            event.preventDefault();
            stopLoop();
            host.classList.remove('has-webgl-stage');
        });

        canvas.addEventListener('webglcontextrestored', () => {
            host.classList.add('has-webgl-stage');
            resize();
            startLoop();
        });

        if (isHero || isDetail) {
            ensureDesktopAssets();
        } else if (isWall) {
            loadSortedProjects(false).then((projects) => {
                if (destroyed || !projects.length) return;
                const rowCount = 10;
                const totalTiles = rowCount * 2;
                const texCache = new Map();

                for (let slot = 0; slot < totalTiles; slot += 1) {
                    const project = projects[slot % projects.length];
                    const row = slot < rowCount ? 0 : 1;
                    const col = slot % rowCount;
                    const tile = {
                        row,
                        colOffset: col - rowCount * 0.5 + (row === 1 ? 0.5 : 0),
                        tex: null,
                        aspect: 1.6,
                        fade: 0,
                        accent: CARD_ACCENTS[slot % CARD_ACCENTS.length]
                    };
                    wallTiles.push(tile);

                    const cached = texCache.get(project.image);
                    if (cached) {
                        if (cached.ready) { tile.tex = cached.tex; tile.aspect = cached.aspect; }
                        else cached.waiters.push(tile);
                    } else {
                        const entry = { ready: false, tex: null, aspect: 1.6, waiters: [tile] };
                        texCache.set(project.image, entry);
                        loadImageTexture(gl, resolveAssetPath(project.image), (result) => {
                            if (destroyed) return;
                            ownedTextures.push(result.texture);
                            entry.ready = true;
                            entry.tex = result.texture;
                            entry.aspect = result.aspect;
                            entry.waiters.forEach((t) => { t.tex = result.texture; t.aspect = result.aspect; });
                            if (reduced) renderFrame(2.4, 0.016);
                        });
                    }
                }
            });
        }

        resize();
        startLoop();

        const api = isHero ? {
            burst: () => playground && playground.triggerShockwave(null, null, 1.15),
            reset: () => playground && playground.arrangeCards(),
            getState: () => ({
                activeFxCount: impactFx.getActiveFxCount(),
                playground: playground ? playground.getState() : null
            })
        } : null;

        if (isHero && window.NNNWebGLStage) {
            window.NNNWebGLStage.heroPlayground = api;
        }

        return {
            host,
            api,
            destroy: () => {
                destroyed = true;
                stopLoop();
                host.removeEventListener('pointermove', onPointerMove);
                host.removeEventListener('click', onHostClick);
                document.removeEventListener('visibilitychange', onVisibility);
                if (resizeObserver) resizeObserver.disconnect();
                if (intersectionObserver) intersectionObserver.disconnect();
                if (playground) playground.destroy();
                ownedTextures.forEach((tex) => { if (tex) gl.deleteTexture(tex); });
                if (quadGeo) { gl.deleteBuffer(quadGeo.vbo); gl.deleteBuffer(quadGeo.ebo); }
                if (cardVao) gl.deleteVertexArray(cardVao);
                if (cardProg) gl.deleteProgram(cardProg);
                if (bgVao) gl.deleteVertexArray(bgVao);
                if (bgProg) gl.deleteProgram(bgProg);
                impactFx.destroy();
                const loseExt = gl.getExtension('WEBGL_lose_context');
                if (loseExt) loseExt.loseContext();
                if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
                host.classList.remove('has-webgl-stage');
                delete host.dataset.webglMounted;
            }
        };
    };

    // =========================================================================
    // UGC 스포트라이트 3D 인터랙티브 턴테이블 (클린 스튜디오 링 + 5면 드래그)
    // =========================================================================
    const UGC_GALLERY_URLS = [
        'images/nnnugc-main.jpg',
        'images/nnnugc-gallery-1.jpg',
        'images/nnnugc-gallery-2.jpg',
        'images/nnnugc-gallery-3.jpg',
        'images/nnnugc-gallery-4.jpg'
    ];

    const createUgcShowcaseStage = (host) => {
        if (!host || host.dataset.webglMounted === 'true') return null;
        const reduced = isReducedMotion();

        const canvas = document.createElement('canvas');
        canvas.className = 'webgl-ugc-canvas';
        canvas.setAttribute('aria-hidden', 'true');

        const gl = createWebGL2Context(canvas, reduced);
        if (!gl) return null;

        const bgProg = createProgram(gl, FULLSCREEN_VS, STUDIO_BG_FS);
        const cardProg = createProgram(gl, CARD_VS, CARD_FS);
        if (!bgProg || !cardProg) {
            if (bgProg) gl.deleteProgram(bgProg);
            if (cardProg) gl.deleteProgram(cardProg);
            return null;
        }

        host.dataset.webglMounted = 'true';
        host.insertBefore(canvas, host.firstChild);

        const bgVao = gl.createVertexArray();
        const emptyRings = new Float32Array(16);
        const bgLoc = {
            resolution: gl.getUniformLocation(bgProg, 'uResolution'),
            pointer: gl.getUniformLocation(bgProg, 'uPointer'),
            time: gl.getUniformLocation(bgProg, 'uTime'),
            mode: gl.getUniformLocation(bgProg, 'uMode'),
            rings: gl.getUniformLocation(bgProg, 'uRings[0]')
        };

        const quadGeo = createQuadGeometry(gl);
        const cardVao = gl.createVertexArray();
        gl.bindVertexArray(cardVao);
        gl.bindBuffer(gl.ARRAY_BUFFER, quadGeo.vbo);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, quadGeo.ebo);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
        gl.bindVertexArray(null);

        const cardLoc = {
            model: gl.getUniformLocation(cardProg, 'uModel'),
            view: gl.getUniformLocation(cardProg, 'uView'),
            proj: gl.getUniformLocation(cardProg, 'uProj'),
            tex: gl.getUniformLocation(cardProg, 'uTex'),
            texAspect: gl.getUniformLocation(cardProg, 'uTexAspect'),
            cardAspect: gl.getUniformLocation(cardProg, 'uCardAspect'),
            opacity: gl.getUniformLocation(cardProg, 'uOpacity'),
            time: gl.getUniformLocation(cardProg, 'uTime'),
            pointer: gl.getUniformLocation(cardProg, 'uPointer'),
            camPos: gl.getUniformLocation(cardProg, 'uCamPos'),
            accent: gl.getUniformLocation(cardProg, 'uAccent'),
            doubleSided: gl.getUniformLocation(cardProg, 'uDoubleSided'),
            highlight: gl.getUniformLocation(cardProg, 'uHighlight'),
            centerMask: gl.getUniformLocation(cardProg, 'uCenterMask'),
            resolution: gl.getUniformLocation(cardProg, 'uResolution')
        };

        const panels = UGC_GALLERY_URLS.map((url, idx) => ({
            url,
            angleOffset: (idx / UGC_GALLERY_URLS.length) * Math.PI * 2,
            tex: null,
            aspect: idx === 0 ? 1.5 : 1.0,
            accent: idx % 2 === 0 ? [0.58, 0.36, 0.98] : [0.22, 0.74, 0.97]
        }));

        const projMat = mat4Identity();
        const viewMat = mat4Identity();
        const modelMat = mat4Identity();

        let width = 1;
        let height = 1;
        let dpr = 1;
        let rafId = 0;
        let inView = true;
        let destroyed = false;
        let loadedCount = 0;
        let startTime = performance.now();

        let dragging = false;
        let lastX = 0;
        let lastY = 0;
        let yaw = 0.0;
        let pitch = 0.05;
        let yawVel = 0;
        let pointer = { x: 0.5, y: 0.5 };

        const resize = () => {
            if (destroyed || gl.isContextLost()) return;
            const rect = host.getBoundingClientRect();
            const cssW = Math.max(1, Math.round(rect.width));
            const cssH = Math.max(1, Math.round(rect.height));
            dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth >= 1024 ? 2 : 1.5);
            width = Math.max(1, Math.round(cssW * dpr));
            height = Math.max(1, Math.round(cssH * dpr));
            if (canvas.width !== width || canvas.height !== height) {
                canvas.width = width;
                canvas.height = height;
            }
            gl.viewport(0, 0, width, height);
            mat4Perspective(projMat, 42 * (Math.PI / 180), width / height, 0.1, 30.0);
        };

        const renderFrame = (timeSec) => {
            if (destroyed || gl.isContextLost() || loadedCount === 0) return;
            if (!reduced && !dragging) {
                yaw += 0.0042 + yawVel;
                yawVel *= 0.92;
            }

            gl.viewport(0, 0, width, height);
            gl.clearColor(0.036, 0.042, 0.105, 1.0);
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

            gl.disable(gl.DEPTH_TEST);
            gl.disable(gl.BLEND);
            gl.useProgram(bgProg);
            gl.bindVertexArray(bgVao);
            gl.uniform2f(bgLoc.resolution, width, height);
            gl.uniform2f(bgLoc.pointer, pointer.x, 1.0 - pointer.y);
            gl.uniform1f(bgLoc.time, timeSec);
            gl.uniform1f(bgLoc.mode, 3.0);
            gl.uniform4fv(bgLoc.rings, emptyRings);
            gl.drawArrays(gl.TRIANGLES, 0, 3);

            const aspect = width / Math.max(height, 1);
            const camZ = aspect < 1.3 ? 5.15 : 4.45;
            const eye = [0, 0.32 + pitch * 0.9, camZ];
            mat4LookAt(viewMat, eye, [0, 0.02, 0], [0, 1, 0]);

            gl.enable(gl.DEPTH_TEST);
            gl.depthMask(true);
            gl.disable(gl.CULL_FACE);
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

            const ringRadius = 1.48;
            const ordered = panels
                .filter((p) => p.tex)
                .map((p) => {
                    const theta = p.angleOffset + yaw;
                    return { panel: p, theta, px: Math.sin(theta) * ringRadius, pz: Math.cos(theta) * ringRadius };
                })
                .sort((a, b) => a.pz - b.pz);

            gl.useProgram(cardProg);
            gl.bindVertexArray(cardVao);
            gl.uniformMatrix4fv(cardLoc.view, false, viewMat);
            gl.uniformMatrix4fv(cardLoc.proj, false, projMat);
            gl.uniform1f(cardLoc.time, timeSec);
            gl.uniform2f(cardLoc.pointer, pointer.x, pointer.y);
            gl.uniform3f(cardLoc.camPos, eye[0], eye[1], eye[2]);
            gl.uniform1f(cardLoc.doubleSided, 1.0);
            gl.uniform1f(cardLoc.highlight, 0.2);
            gl.uniform1f(cardLoc.centerMask, 0.0);
            gl.uniform2f(cardLoc.resolution, width, height);

            for (let i = 0; i < ordered.length; i += 1) {
                const { panel, theta, px, pz } = ordered[i];
                const depthFactor = (pz + ringRadius) / (ringRadius * 2);
                const bob = Math.sin(timeSec * 1.15 + panel.angleOffset) * 0.07;
                const scale = 0.84 + depthFactor * 0.24;
                const cardW = 1.46 * scale;
                const cardH = 1.16 * scale;

                mat4Model(modelMat, px, 0.06 + bob, pz, -pitch * 0.25, theta, 0, cardW, cardH, 1.0);

                gl.activeTexture(gl.TEXTURE0);
                gl.bindTexture(gl.TEXTURE_2D, panel.tex);
                gl.uniform1i(cardLoc.tex, 0);
                gl.uniformMatrix4fv(cardLoc.model, false, modelMat);
                gl.uniform1f(cardLoc.texAspect, panel.aspect);
                gl.uniform1f(cardLoc.cardAspect, cardW / cardH);
                gl.uniform1f(cardLoc.opacity, 0.50 + depthFactor * 0.48);
                gl.uniform3f(cardLoc.accent, panel.accent[0], panel.accent[1], panel.accent[2]);
                gl.drawElements(gl.TRIANGLES, quadGeo.indexCount, gl.UNSIGNED_SHORT, 0);
            }
            gl.bindVertexArray(null);
        };

        const stopLoop = () => {
            if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = 0;
            }
        };

        const tick = (now) => {
            rafId = 0;
            if (destroyed || !inView || document.hidden) return;
            renderFrame((now - startTime) * 0.001);
            rafId = requestAnimationFrame(tick);
        };

        const startLoop = () => {
            if (destroyed || !inView || document.hidden || loadedCount === 0) return;
            if (reduced) { renderFrame(1.4); return; }
            if (!rafId) rafId = requestAnimationFrame(tick);
        };

        host.addEventListener('pointerdown', (event) => {
            dragging = true;
            lastX = event.clientX;
            lastY = event.clientY;
            yawVel = 0;
            host.classList.add('is-dragging');
            if (event.pointerType !== 'touch' && host.setPointerCapture) {
                try { host.setPointerCapture(event.pointerId); } catch (_e) { /* 무시 */ }
            }
        });

        host.addEventListener('pointermove', (event) => {
            const rect = host.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) {
                pointer.x = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
                pointer.y = Math.min(Math.max((event.clientY - rect.top) / rect.height, 0), 1);
            }
            if (!dragging) return;
            const dx = event.clientX - lastX;
            const dy = event.clientY - lastY;
            lastX = event.clientX;
            lastY = event.clientY;
            yawVel = dx * 0.0085;
            yaw += yawVel;
            pitch = Math.min(Math.max(pitch + dy * 0.0035, -0.35), 0.45);
            if (reduced) renderFrame(1.4);
        });

        const endDrag = () => {
            if (!dragging) return;
            dragging = false;
            host.classList.remove('is-dragging');
        };
        host.addEventListener('pointerup', endDrag);
        host.addEventListener('pointercancel', endDrag);

        let resizeObserver = null;
        if ('ResizeObserver' in window) {
            resizeObserver = new ResizeObserver(() => {
                resize();
                if (reduced) renderFrame(1.4);
            });
            resizeObserver.observe(host);
        }

        let intersectionObserver = null;
        if ('IntersectionObserver' in window) {
            intersectionObserver = new IntersectionObserver((entries) => {
                const entry = entries[0];
                inView = Boolean(entry && entry.isIntersecting);
                if (inView) startLoop();
                else stopLoop();
            }, { threshold: 0.05 });
            intersectionObserver.observe(host);
        }

        const onVisibility = () => {
            if (document.hidden) stopLoop();
            else startLoop();
        };
        document.addEventListener('visibilitychange', onVisibility);

        canvas.addEventListener('webglcontextlost', (event) => {
            event.preventDefault();
            stopLoop();
            host.classList.remove('is-webgl-ready');
        });

        canvas.addEventListener('webglcontextrestored', () => {
            if (loadedCount > 0) host.classList.add('is-webgl-ready');
            resize();
            startLoop();
        });

        let texturesRequested = false;
        const loadUgcTextures = () => {
            if (destroyed || texturesRequested) return;
            texturesRequested = true;
            panels.forEach((panel) => {
                loadImageTexture(gl, resolveAssetPath(panel.url), (result) => {
                    if (destroyed) return;
                    panel.tex = result.texture;
                    panel.aspect = result.aspect;
                    loadedCount += 1;
                    resize();
                    renderFrame(1.4);
                    if (loadedCount === 1) host.classList.add('is-webgl-ready');
                    if (!reduced) startLoop();
                });
            });
        };

        let preloadObserver = null;
        if ('IntersectionObserver' in window) {
            preloadObserver = new IntersectionObserver((entries) => {
                if (entries[0] && entries[0].isIntersecting) {
                    loadUgcTextures();
                    preloadObserver.disconnect();
                    preloadObserver = null;
                }
            }, { rootMargin: '320px 0px' });
            preloadObserver.observe(host);
        } else {
            loadUgcTextures();
        }

        resize();
        return {
            host,
            destroy: () => {
                destroyed = true;
                stopLoop();
                document.removeEventListener('visibilitychange', onVisibility);
                if (resizeObserver) resizeObserver.disconnect();
                if (intersectionObserver) intersectionObserver.disconnect();
                if (preloadObserver) preloadObserver.disconnect();
                panels.forEach((p) => { if (p.tex) gl.deleteTexture(p.tex); });
                gl.deleteBuffer(quadGeo.vbo);
                gl.deleteBuffer(quadGeo.ebo);
                gl.deleteVertexArray(cardVao);
                gl.deleteVertexArray(bgVao);
                gl.deleteProgram(cardProg);
                gl.deleteProgram(bgProg);
                const loseExt = gl.getExtension('WEBGL_lose_context');
                if (loseExt) loseExt.loseContext();
                if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
                host.classList.remove('is-webgl-ready');
                delete host.dataset.webglMounted;
            }
        };
    };

    // =========================================================================
    // 카드 3D 틸트 + 스펙큘러 광택 인터랙션
    // =========================================================================
    const initCardTilt = () => {
        if (isReducedMotion() || !isFinePointer()) return;
        const SELECTOR = '.project-card, .community-card, .hero-stat';
        let activeCard = null;

        const resetCard = (card) => {
            if (!card) return;
            card.style.removeProperty('--tilt-rx');
            card.style.removeProperty('--tilt-ry');
            card.style.removeProperty('--sheen-x');
            card.style.removeProperty('--sheen-y');
            card.classList.remove('is-tilting');
        };

        document.addEventListener('pointermove', (event) => {
            const card = event.target && event.target.closest ? event.target.closest(SELECTOR) : null;
            if (activeCard && activeCard !== card) resetCard(activeCard);
            activeCard = card;
            if (!card) return;

            const rect = card.getBoundingClientRect();
            if (rect.width <= 0 || rect.height <= 0) return;

            const px = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
            const py = Math.min(Math.max((event.clientY - rect.top) / rect.height, 0), 1);
            const maxDeg = card.classList.contains('hero-stat') ? 5.0 : 4.2;
            const rx = ((0.5 - py) * maxDeg * 2).toFixed(2);
            const ry = ((px - 0.5) * maxDeg * 2).toFixed(2);

            card.style.setProperty('--tilt-rx', `${rx}deg`);
            card.style.setProperty('--tilt-ry', `${ry}deg`);
            card.style.setProperty('--sheen-x', `${(px * 100).toFixed(1)}%`);
            card.style.setProperty('--sheen-y', `${(py * 100).toFixed(1)}%`);
            card.classList.add('is-tilting');
        }, { passive: true });

        document.addEventListener('pointerleave', () => {
            if (activeCard) {
                resetCard(activeCard);
                activeCard = null;
            }
        });
    };

    // =========================================================================
    // 자동 마운트 & 동적 상세 페이지 훅
    // =========================================================================
    const activeStages = [];

    const cleanupDetachedStages = () => {
        for (let i = activeStages.length - 1; i >= 0; i -= 1) {
            const instance = activeStages[i];
            if (!instance || !instance.host || !document.contains(instance.host)) {
                if (instance && typeof instance.destroy === 'function') instance.destroy();
                activeStages.splice(i, 1);
            }
        }
    };

    const registerStage = (instance) => {
        if (instance) activeStages.push(instance);
    };

    const mountAllStages = () => {
        cleanupDetachedStages();

        document.querySelectorAll('[data-webgl-stage]').forEach((el) => {
            const preset = el.getAttribute('data-webgl-stage') || 'wall';
            registerStage(createStudioStage(el, preset));
        });

        document.querySelectorAll('.project-header:not([data-webgl-mounted])').forEach((el) => {
            registerStage(createStudioStage(el, 'detail'));
        });

        document.querySelectorAll('[data-webgl-ugc-stage]:not([data-webgl-mounted])').forEach((el) => {
            registerStage(createUgcShowcaseStage(el));
        });
    };

    const stageExports = {
        mountAll: mountAllStages,
        heroPlayground: null
    };
    window.NNNWebGLStage = stageExports;

    document.addEventListener('DOMContentLoaded', () => {
        mountAllStages();
        initCardTilt();
    });

    document.addEventListener('projectDetailRendered', () => {
        mountAllStages();
    });
})();
