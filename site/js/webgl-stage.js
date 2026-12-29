// 순수 WebGL2 게임 씬 3D 스테이지 & 인터랙티브 틸트 엔진 (외부 의존성 0)
// - 히어로(hero): 포커스 게임 연동 2.5D 시네마틱 크로스페이드 백드롭 + 운영 게임 전체(7종) 인터랙티브 3D 캐러셀(레이캐스팅 클릭/호버/스와이프) + 스파크 파티클
// - 상세 배너(detail): 해당 게임 대표 씬 2.5D 시네마틱 백드롭 + 실제 인게임 갤러리 좌/우 3D 원근 프리뷰 날개
// - 포트폴리오 월(wall): projects.json 전체 게임 썸네일 2행 교차 3D 파노라마 월 (중앙 텍스트 가독성 비네팅)
// - UGC 쇼케이스(ugc): #home-ugc-spotlight 인터랙티브 3D 드래그 턴테이블 프리뷰 (추후 .glb 3D 뷰어 확장 훅 지원)
// - 자동 폴백: WebGL2 미지원·컨텍스트 유실·오프라인 시 기존 CSS 배경/이미지로 무오류 폴백
// - 접근성·성능: prefers-reduced-motion 정적 1프레임 렌더, IntersectionObserver 유휴 정지, DPR 제한
(function () {
    'use strict';

    const REDUCED_MOTION_QUERY = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    const FINE_POINTER_QUERY = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)') : null;

    const isReducedMotion = () => Boolean(REDUCED_MOTION_QUERY && REDUCED_MOTION_QUERY.matches);
    const isFinePointer = () => Boolean(FINE_POINTER_QUERY && FINE_POINTER_QUERY.matches);

    // ---- 경량 4x4 행렬 수학 (Column-major, WebGL 규격) ----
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

    const mat4Multiply = (out, a, b) => {
        for (let c = 0; c < 4; c += 1) {
            const b0 = b[c * 4];
            const b1 = b[c * 4 + 1];
            const b2 = b[c * 4 + 2];
            const b3 = b[c * 4 + 3];
            out[c * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
            out[c * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
            out[c * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
            out[c * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
        }
        return out;
    };

    const mat4Invert = (out, a) => {
        const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
        const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
        const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
        const a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];

        const b00 = a00 * a11 - a01 * a10;
        const b01 = a00 * a12 - a02 * a10;
        const b02 = a00 * a13 - a03 * a10;
        const b03 = a01 * a12 - a02 * a11;
        const b04 = a01 * a13 - a03 * a11;
        const b05 = a02 * a13 - a03 * a12;
        const b06 = a20 * a31 - a21 * a30;
        const b07 = a20 * a32 - a22 * a30;
        const b08 = a20 * a33 - a23 * a30;
        const b09 = a21 * a32 - a22 * a31;
        const b10 = a21 * a33 - a23 * a31;
        const b11 = a22 * a33 - a23 * a32;

        let det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
        if (!det) return null;
        det = 1.0 / det;

        out[0] = (a11 * b11 - a12 * b10 + a13 * b09) * det;
        out[1] = (a02 * b10 - a01 * b11 - a03 * b09) * det;
        out[2] = (a31 * b05 - a32 * b04 + a33 * b03) * det;
        out[3] = (a22 * b04 - a21 * b05 - a23 * b03) * det;
        out[4] = (a12 * b08 - a10 * b11 - a13 * b07) * det;
        out[5] = (a00 * b11 - a02 * b08 + a03 * b07) * det;
        out[6] = (a32 * b02 - a30 * b05 - a33 * b01) * det;
        out[7] = (a20 * b05 - a22 * b02 + a23 * b01) * det;
        out[8] = (a10 * b10 - a11 * b08 + a13 * b06) * det;
        out[9] = (a01 * b08 - a00 * b10 - a03 * b06) * det;
        out[10] = (a30 * b04 - a31 * b02 + a33 * b00) * det;
        out[11] = (a21 * b02 - a20 * b04 - a23 * b00) * det;
        out[12] = (a11 * b07 - a10 * b09 - a12 * b06) * det;
        out[13] = (a00 * b09 - a01 * b07 + a02 * b06) * det;
        out[14] = (a31 * b01 - a30 * b03 - a32 * b00) * det;
        out[15] = (a20 * b03 - a21 * b01 + a22 * b00) * det;
        return out;
    };

    const unprojectPoint = (invVP, ndcX, ndcY, ndcZ) => {
        const x = invVP[0] * ndcX + invVP[4] * ndcY + invVP[8] * ndcZ + invVP[12];
        const y = invVP[1] * ndcX + invVP[5] * ndcY + invVP[9] * ndcZ + invVP[13];
        const z = invVP[2] * ndcX + invVP[6] * ndcY + invVP[10] * ndcZ + invVP[14];
        const w = invVP[3] * ndcX + invVP[7] * ndcY + invVP[11] * ndcZ + invVP[15];
        const invW = w ? 1.0 / w : 1.0;
        return [x * invW, y * invW, z * invW];
    };

    // 모델 행렬(열벡터 0=axisX, 1=axisY, 3=center)과 레이의 정확한 3D 평면 사각형 교차 판정
    const intersectCardModel = (ro, rd, m) => {
        const ax = m[0], ay = m[1], az = m[2];
        const bx = m[4], by = m[5], bz = m[6];
        const cx = m[12], cy = m[13], cz = m[14];

        let nx = ay * bz - az * by;
        let ny = az * bx - ax * bz;
        let nz = ax * by - ay * bx;
        const nLen = Math.hypot(nx, ny, nz);
        if (nLen < 1e-6) return null;
        nx /= nLen; ny /= nLen; nz /= nLen;

        const denom = rd[0] * nx + rd[1] * ny + rd[2] * nz;
        if (Math.abs(denom) < 1e-5) return null;

        const ox = cx - ro[0];
        const oy = cy - ro[1];
        const oz = cz - ro[2];
        const t = (ox * nx + oy * ny + oz * nz) / denom;
        if (t <= 0) return null;

        const dx = ro[0] + rd[0] * t - cx;
        const dy = ro[1] + rd[1] * t - cy;
        const dz = ro[2] + rd[2] * t - cz;

        const aLenSq = ax * ax + ay * ay + az * az;
        const bLenSq = bx * bx + by * by + bz * bz;
        if (aLenSq < 1e-6 || bLenSq < 1e-6) return null;

        const u = (dx * ax + dy * ay + dz * az) / aLenSq;
        const v = (dx * bx + dy * by + dz * bz) / bLenSq;
        if (Math.abs(u) <= 0.5 && Math.abs(v) <= 0.5) {
            return t;
        }
        return null;
    };

    const wrapSignedDelta = (delta, count) => {
        if (count <= 0) return 0;
        let d = ((delta % count) + count) % count;
        if (d > count * 0.5) d -= count;
        return d;
    };

    const createRng = (seed) => {
        let s = seed >>> 0;
        return () => {
            s = (s * 1664525 + 1013904223) >>> 0;
            return s / 4294967296;
        };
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

    // 1x1 기본 더미 텍스처 (초기 텍스처 미바인딩 경고 방지)
    const createFallbackTexture = (gl) => {
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(
            gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0,
            gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([10, 18, 42, 255])
        );
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.bindTexture(gl.TEXTURE_2D, null);
        return tex;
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
    // GLSL 300 ES 셰이더 소스
    // =========================================================================

    // Pass 1: 시네마틱 게임 씬 2.5D 깊이 패럴랙스 + 크로스페이드 백드롭 셰이더
    const BACKDROP_VS = `#version 300 es
        precision highp float;
        out vec2 vUv;
        void main() {
            vec2 pos = vec2((gl_VertexID == 1) ? 3.0 : -1.0, (gl_VertexID == 2) ? 3.0 : -1.0);
            vUv = pos * 0.5 + 0.5;
            gl_Position = vec4(pos, 0.999, 1.0);
        }
    `;

    const BACKDROP_FS = `#version 300 es
        precision highp float;
        in vec2 vUv;

        uniform float uTime;
        uniform vec2 uResolution;
        uniform vec2 uPointer;
        uniform float uScroll;
        uniform float uMode; // 0 = hero, 1 = detail, 2 = wall, 3 = ugc

        uniform sampler2D uTexA;
        uniform sampler2D uTexB;
        uniform float uTexAAspect;
        uniform float uTexBAspect;
        uniform float uHasTexA;
        uniform float uHasTexB;
        uniform float uMix;

        out vec4 fragColor;

        vec2 computeCoverUv(vec2 uv, float screenAspect, float texAspect, float zoom, vec2 pan) {
            // 화면 UV는 하단이 0, 이미지는 상단이 0이므로 Y 반전
            vec2 cUv = vec2(uv.x, 1.0 - uv.y) - 0.5;
            if (screenAspect > texAspect) {
                cUv.y *= texAspect / max(screenAspect, 0.01);
            } else {
                cUv.x *= screenAspect / max(texAspect, 0.01);
            }
            cUv = cUv / zoom + 0.5 + pan;
            return clamp(cUv, 0.002, 0.998);
        }

        // 밝기 기반 2.5D 깊이 패럴랙스 + 9-tap 소프트 시네마 디포커스
        vec3 sampleCinematicScene(sampler2D tex, float texAspect, float screenAspect, vec2 uv, float blurR, vec2 parallax, float zoom, vec2 drift) {
            vec2 baseUv = computeCoverUv(uv, screenAspect, texAspect, zoom, drift);
            vec3 center = texture(tex, baseUv).rgb;
            float pseudoDepth = dot(center, vec3(0.299, 0.587, 0.114));
            vec2 shiftedUv = clamp(baseUv + parallax * (0.35 + 0.65 * pseudoDepth), 0.002, 0.998);

            if (blurR <= 0.0005) {
                return texture(tex, shiftedUv).rgb;
            }

            vec2 stepUv = vec2(blurR / max(screenAspect, 1.0), blurR);
            vec3 acc = texture(tex, shiftedUv).rgb * 0.24;
            acc += texture(tex, clamp(shiftedUv + vec2(stepUv.x, 0.0), 0.002, 0.998)).rgb * 0.11;
            acc += texture(tex, clamp(shiftedUv - vec2(stepUv.x, 0.0), 0.002, 0.998)).rgb * 0.11;
            acc += texture(tex, clamp(shiftedUv + vec2(0.0, stepUv.y), 0.002, 0.998)).rgb * 0.11;
            acc += texture(tex, clamp(shiftedUv - vec2(0.0, stepUv.y), 0.002, 0.998)).rgb * 0.11;
            acc += texture(tex, clamp(shiftedUv + stepUv * 0.72, 0.002, 0.998)).rgb * 0.08;
            acc += texture(tex, clamp(shiftedUv - stepUv * 0.72, 0.002, 0.998)).rgb * 0.08;
            acc += texture(tex, clamp(shiftedUv + vec2(stepUv.x, -stepUv.y) * 0.72, 0.002, 0.998)).rgb * 0.08;
            acc += texture(tex, clamp(shiftedUv + vec2(-stepUv.x, stepUv.y) * 0.72, 0.002, 0.998)).rgb * 0.08;
            return acc;
        }

        void main() {
            vec2 uv = vUv;
            float aspect = uResolution.x / max(uResolution.y, 1.0);
            vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
            vec2 ptr = (uPointer - 0.5) * vec2(aspect, 1.0);

            vec3 deepNavy = vec3(0.024, 0.047, 0.118);
            vec3 royalBlue = vec3(0.082, 0.215, 0.580);
            vec3 electricCyan = vec3(0.180, 0.700, 0.960);
            vec3 studioViolet = vec3(0.455, 0.220, 0.880);

            // 기본 스튜디오 딥 그라데이션 (텍스처 로드 전/폴백/월 모드 베이스)
            vec3 baseStudio = mix(deepNavy, royalBlue * 0.58, smoothstep(0.10, 0.95, uv.x * 0.55 + uv.y * 0.45));
            float ptrGlow = exp(-dot(p - ptr, p - ptr) * 3.6);
            baseStudio += mix(electricCyan, studioViolet, 0.35) * ptrGlow * 0.15;

            if (uMode > 2.5) {
                // Mode 3: UGC 턴테이블 스튜디오 링
                vec3 ugcBase = mix(vec3(0.042, 0.048, 0.118), vec3(0.18, 0.14, 0.48), smoothstep(0.0, 1.0, uv.y * 0.7 + 0.15));
                vec3 ro = vec3(ptr.x * 0.25, 1.35, 2.4);
                vec3 rd = normalize(vec3(p.x * 1.12, p.y * 1.05 - 0.16, -1.55));
                if (rd.y < -0.02) {
                    float planeT = (-1.18 - ro.y) / rd.y;
                    if (planeT > 0.0 && planeT < 30.0) {
                        vec3 hit = ro + rd * planeT;
                        float radial = length(hit.xz - vec2(0.0, -2.55));
                        float ring1 = smoothstep(0.055, 0.0, abs(radial - 1.55));
                        float ring2 = smoothstep(0.04, 0.0, abs(radial - 2.15)) * 0.65;
                        float innerGlow = exp(-radial * 0.85) * 0.26;
                        float fade = exp(-planeT * 0.115) * smoothstep(-0.02, -0.18, rd.y);
                        ugcBase += mix(studioViolet, electricCyan, 0.58) * (ring1 * 0.6 + ring2 * 0.38 + innerGlow) * fade;
                    }
                }
                ugcBase += studioViolet * exp(-dot(p - vec2(0.0, 0.15), p - vec2(0.0, 0.15)) * 2.2) * 0.28;
                fragColor = vec4(ugcBase, 1.0);
                return;
            }

            if (uMode > 1.5) {
                // Mode 2: Portfolio 3D Wall 백드롭 (3D 썸네일 월 뒤 딥 스튜디오 베이스)
                float sideGlow = smoothstep(0.15, 0.85, abs(uv.x - 0.5) * 2.0);
                vec3 col = mix(deepNavy, royalBlue * 0.45, sideGlow * 0.55);
                col += electricCyan * ptrGlow * 0.12;
                fragColor = vec4(col, 1.0);
                return;
            }

            // Mode 0 (Hero) & Mode 1 (Detail): 실제 게임 씬 2.5D 시네마틱 크로스페이드
            float zoom = 1.09 + sin(uTime * 0.22) * 0.032;
            vec2 drift = vec2(sin(uTime * 0.16) * 0.016, cos(uTime * 0.13) * 0.012 + uScroll * 0.025);
            vec2 parallax = vec2((0.5 - uPointer.x) * 0.036, (uPointer.y - 0.5) * 0.024);
            float blurR = (uMode < 0.5) ? 0.022 : 0.013;

            vec3 sceneCol = baseStudio;
            float sceneWeight = 0.0;

            if (uHasTexA > 0.01) {
                vec3 colA = sampleCinematicScene(uTexA, uTexAAspect, aspect, uv, blurR, parallax, zoom, drift);
                if (uHasTexB > 0.01 && uMix > 0.001) {
                    vec3 colB = sampleCinematicScene(uTexB, uTexBAspect, aspect, uv, blurR, parallax, zoom, -drift * 0.7);
                    sceneCol = mix(colA, colB, clamp(uMix, 0.0, 1.0));
                } else {
                    sceneCol = colA;
                }
                sceneWeight = uHasTexA;
            } else if (uHasTexB > 0.01) {
                sceneCol = sampleCinematicScene(uTexB, uTexBAspect, aspect, uv, blurR, parallax, zoom, drift);
                sceneWeight = uHasTexB;
            }

            // 시네마틱 컬러 그레이딩: 게임 본연의 색감을 살리면서 스튜디오 다크 톤과 조화
            vec3 graded = mix(sceneCol, sceneCol * vec3(0.86, 0.92, 1.06), 0.35);
            vec3 col = mix(baseStudio, graded, sceneWeight * (uMode < 0.5 ? 0.72 : 0.76));

            if (uMode < 0.5) {
                // Hero: 좌측 텍스트·통계 가독성 보호 그라데이션 + 우측 게임 세계관 분위기 개방
                float leftMask = smoothstep(0.76, 0.14, uv.x);
                col = mix(col, deepNavy * 0.88 + graded * 0.18, leftMask * 0.74);
                // 상단 풀블리드 헤더·하단 커뮤니티 연결 비네팅
                float topBottom = smoothstep(0.28, 0.0, uv.y) * 0.55 + smoothstep(0.76, 1.0, uv.y) * 0.38;
                col = mix(col, deepNavy, topBottom);
            } else {
                // Detail: 중앙 텍스트·배지·CTA 가독성을 보호하면서 게임 대표 씬이 살아있는 시네마틱 비네팅
                float centerSoft = 1.0 - smoothstep(0.08, 0.54, abs(uv.x - 0.5));
                col = mix(col, deepNavy * 0.80 + graded * 0.28, centerSoft * 0.58);
                float vertSoft = smoothstep(0.32, 0.0, uv.y) * 0.52 + smoothstep(0.72, 1.0, uv.y) * 0.44;
                col = mix(col, deepNavy, vertSoft);
            }

            // 은은한 스튜디오 포인터 라이트 & 시네마틱 가장자리 비네팅
            col += mix(electricCyan, studioViolet, 0.30) * ptrGlow * 0.10;
            float edgeVig = smoothstep(1.45, 0.28, length(p * vec2(0.68, 0.95)));
            col *= mix(0.72, 1.04, edgeVig);

            fragColor = vec4(col, 1.0);
        }
    `;

    // Pass 2: 텍스처 3D 게임 씬 카드 (히어로 캐러셀 · 상세 갤러리 날개 · 포트폴리오 월 · UGC 공용)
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
        uniform float uCenterMask; // >0.5 일 때 화면 중앙 텍스트 뒤쪽 자동 디밍(wall 모드)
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

            // Cover 방식 UV 크롭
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
            float ndl = 0.85 + 0.20 * max(dot(N, L), 0.0);
            float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.4);

            float diag = (vUv.x * 0.85 + vUv.y * 0.55) - (uPointer.x * 0.55 + sin(uTime * 0.55) * 0.14 + 0.35);
            float sheen = exp(-diag * diag * 42.0) * (0.22 + uHighlight * 0.24);

            float borderThickness = 0.028 + uHighlight * 0.012;
            float borderBand = smoothstep(-borderThickness, -0.010, d) * (1.0 - smoothstep(-0.004, 0.006, d));
            vec3 borderCol = mix(uAccent, vec3(0.92, 0.98, 1.0), 0.45 + uHighlight * 0.32 + 0.22 * sin(vUv.x * 3.14159 + uTime));

            vec3 col = texCol * (ndl + uHighlight * 0.10);
            col += vec3(0.75, 0.93, 1.0) * sheen;
            col = mix(col, borderCol, clamp(borderBand * (0.82 + uHighlight * 0.16) + fresnel * (0.20 + uHighlight * 0.18), 0.0, 0.95));

            float alpha = mask * uOpacity;

            // 포트폴리오 3D 월 모드: 중앙 텍스트 영역을 은은하게 어둡게 페이드해 가독성 보호
            if (uCenterMask > 0.5) {
                vec2 screenUv = gl_FragCoord.xy / max(uResolution, vec2(1.0));
                float distFromCenter = abs(screenUv.x - 0.5);
                float clearFactor = smoothstep(0.14, 0.36, distFromCenter);
                float topBottomFade = smoothstep(0.0, 0.16, screenUv.y) * smoothstep(1.0, 0.78, screenUv.y);
                col = mix(vec3(0.024, 0.047, 0.118), col, mix(0.20, 1.0, clearFactor));
                alpha *= mix(0.20, 0.94, clearFactor) * mix(0.50, 1.0, topBottomFade);
            }

            fragColor = vec4(col, alpha);
        }
    `;

    // Pass 3: 절제된 3D 스튜디오 빛 입자 (엠버/스파크)
    const PARTICLE_VS = `#version 300 es
        precision highp float;
        layout(location = 0) in vec4 aSeed; // xyz = pos, w = size

        uniform mat4 uView;
        uniform mat4 uProj;
        uniform float uTime;
        uniform float uDpr;
        uniform vec2 uPointer;

        out float vAlpha;

        void main() {
            vec3 pos = aSeed.xyz;
            pos.y += sin(uTime * 0.52 + aSeed.x * 1.7 + aSeed.z) * 0.24;
            pos.x += cos(uTime * 0.38 + aSeed.y * 1.3) * 0.16 + (uPointer.x - 0.5) * 0.28;

            vec4 viewPos = uView * vec4(pos, 1.0);
            gl_Position = uProj * viewPos;

            float dist = max(-viewPos.z, 1.0);
            gl_PointSize = clamp((aSeed.w * 24.0 * uDpr) / dist, 1.5, 18.0);
            float twinkle = 0.5 + 0.5 * sin(uTime * 1.5 + aSeed.x * 4.1 + aSeed.y * 2.9);
            vAlpha = twinkle * smoothstep(14.0, 2.5, dist) * 0.58;
        }
    `;

    const PARTICLE_FS = `#version 300 es
        precision highp float;
        in float vAlpha;
        uniform vec3 uColor;
        out vec4 fragColor;

        void main() {
            vec2 c = gl_PointCoord - 0.5;
            float r = length(c);
            if (r > 0.5) discard;
            float glow = exp(-r * r * 14.0);
            fragColor = vec4(uColor, glow * vAlpha);
        }
    `;

    // =========================================================================
    // 프로젝트 이미지 자동 수집기 (projects.json + ProjectDetailConfigs 연동)
    // =========================================================================
    const loadSortedProjects = (activeOnly) => {
        const loadAll = (window.ProjectManager && ProjectManager.loadProjectsData)
            ? ProjectManager.loadProjectsData().then(() => (ProjectManager.getAll && ProjectManager.getAll()) || [])
            : fetch('data/projects.json', { cache: 'no-cache' })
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

    const collectDetailProjectAssets = (projectId) => {
        const loader = (window.ProjectManager && ProjectManager.loadProjectsData)
            ? ProjectManager.loadProjectsData().catch(() => null)
            : Promise.resolve(null);

        return loader.then(() => {
            const configs = window.ProjectDetailConfigs || {};
            const config = projectId ? configs[projectId] : null;
            const project = (projectId && window.ProjectManager && ProjectManager.getProject)
                ? ProjectManager.getProject(projectId)
                : null;

            const mediaImg = (config && config.media && config.media.type !== 'youtube' && config.media.src)
                ? config.media.src
                : null;
            const ogImg = (config && config.seo && config.seo.ogImage) ? config.seo.ogImage : null;
            const cardImg = (project && project.image) ? project.image : null;

            const backdropUrl = mediaImg || ogImg || cardImg || null;

            const seen = new Set();
            const wings = [];
            const pushUnique = (url) => {
                if (!url || seen.has(url)) return;
                seen.add(url);
                wings.push(url);
            };
            if (config && Array.isArray(config.gallery)) {
                config.gallery.forEach((item) => {
                    if (item && item.src) pushUnique(item.src);
                });
            }
            return {
                backdropUrl,
                wingUrls: wings.slice(0, 4)
            };
        });
    };

    const CARD_ACCENTS = [
        [0.22, 0.74, 0.97], // Electric Cyan
        [0.55, 0.36, 0.96], // Studio Violet
        [0.15, 0.52, 0.98], // Brand Blue
        [0.16, 0.78, 0.62], // Live Emerald
        [0.95, 0.62, 0.22], // Gold Amber
        [0.36, 0.66, 1.00], // Sky Blue
        [0.68, 0.42, 0.98]  // Lavender Glow
    ];

    // =========================================================================
    // 통합 게임 씬 WebGL2 스테이지 (hero | detail | wall)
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

        const bgProg = createProgram(gl, BACKDROP_VS, BACKDROP_FS);
        const cardProg = createProgram(gl, CARD_VS, CARD_FS);
        const particleProg = createProgram(gl, PARTICLE_VS, PARTICLE_FS);
        if (!bgProg || !cardProg || !particleProg) {
            return null;
        }

        host.dataset.webglMounted = 'true';
        host.classList.add('has-webgl-stage');
        host.insertBefore(canvas, host.firstChild);

        const isHero = mode === 'hero';
        const isDetail = mode === 'detail';
        const isWall = mode === 'wall';
        const isCompact = window.innerWidth < 768;
        const particleCount = isHero ? (isCompact ? 28 : 56) : (isCompact ? 14 : 28);

        const fallbackTex = createFallbackTexture(gl);
        const bgVao = gl.createVertexArray();
        const quadGeo = createQuadGeometry(gl);

        // 카드 VAO
        const cardVao = gl.createVertexArray();
        gl.bindVertexArray(cardVao);
        gl.bindBuffer(gl.ARRAY_BUFFER, quadGeo.vbo);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, quadGeo.ebo);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
        gl.bindVertexArray(null);

        // 스튜디오 빛 입자 VAO
        const rng = createRng(isHero ? 20261229 : (isDetail ? 771203 : 441982));
        const particleData = new Float32Array(particleCount * 4);
        for (let i = 0; i < particleCount; i += 1) {
            particleData[i * 4] = -6.0 + rng() * 12.0;
            particleData[i * 4 + 1] = -2.4 + rng() * 4.8;
            particleData[i * 4 + 2] = -6.0 + rng() * 6.5;
            particleData[i * 4 + 3] = 0.65 + rng() * 1.85;
        }
        const particleVao = gl.createVertexArray();
        gl.bindVertexArray(particleVao);
        const particleBuf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, particleBuf);
        gl.bufferData(gl.ARRAY_BUFFER, particleData, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
        gl.bindVertexArray(null);

        // 유니폼 캐시
        const bgLoc = {
            time: gl.getUniformLocation(bgProg, 'uTime'),
            resolution: gl.getUniformLocation(bgProg, 'uResolution'),
            pointer: gl.getUniformLocation(bgProg, 'uPointer'),
            scroll: gl.getUniformLocation(bgProg, 'uScroll'),
            mode: gl.getUniformLocation(bgProg, 'uMode'),
            texA: gl.getUniformLocation(bgProg, 'uTexA'),
            texB: gl.getUniformLocation(bgProg, 'uTexB'),
            texAAspect: gl.getUniformLocation(bgProg, 'uTexAAspect'),
            texBAspect: gl.getUniformLocation(bgProg, 'uTexBAspect'),
            hasTexA: gl.getUniformLocation(bgProg, 'uHasTexA'),
            hasTexB: gl.getUniformLocation(bgProg, 'uHasTexB'),
            mix: gl.getUniformLocation(bgProg, 'uMix')
        };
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
        const particleLoc = {
            view: gl.getUniformLocation(particleProg, 'uView'),
            proj: gl.getUniformLocation(particleProg, 'uProj'),
            time: gl.getUniformLocation(particleProg, 'uTime'),
            dpr: gl.getUniformLocation(particleProg, 'uDpr'),
            pointer: gl.getUniformLocation(particleProg, 'uPointer'),
            color: gl.getUniformLocation(particleProg, 'uColor')
        };

        // 시네마틱 2.5D 백드롭 크로스페이드 상태
        const backdrop = {
            texA: null,
            aspectA: 1.6,
            texB: null,
            aspectB: 1.6,
            fadeIn: 0,
            mix: 0,
            transitioning: false
        };

        const transitionBackdropTo = (nextTex, nextAspect) => {
            if (!nextTex) return;
            if (!backdrop.texA) {
                backdrop.texA = nextTex;
                backdrop.aspectA = nextAspect || 1.6;
                backdrop.fadeIn = reduced ? 1.0 : 0.05;
                backdrop.mix = 0;
                backdrop.transitioning = false;
                return;
            }
            if (backdrop.texA === nextTex && !backdrop.transitioning) return;
            if (backdrop.transitioning && backdrop.texB === nextTex) return;
            if (backdrop.transitioning && backdrop.texB) {
                backdrop.texA = backdrop.texB;
                backdrop.aspectA = backdrop.aspectB;
            }
            backdrop.texB = nextTex;
            backdrop.aspectB = nextAspect || 1.6;
            backdrop.mix = reduced ? 1.0 : 0.0;
            backdrop.transitioning = !reduced;
            if (reduced) {
                backdrop.texA = nextTex;
                backdrop.aspectA = nextAspect || 1.6;
                backdrop.texB = null;
                backdrop.mix = 0;
            }
        };

        // 모드별 3D 카드 데이터
        const showcaseItems = []; // hero 7종 캐러셀
        const detailWings = [];   // detail 좌/우 인게임 갤러리 날개
        const wallTiles = [];     // wall 포트폴리오 파노라마 타일
        const ownedTextures = []; // destroy 시 정리할 텍스처 목록

        let activeIndex = 0;
        let carouselPos = 0;
        let hoveredIndex = -1;
        let dockHovered = false;
        let lastInteractionMs = performance.now();
        let lastRenderedHits = [];

        const projMat = mat4Identity();
        const viewMat = mat4Identity();
        const vpMat = mat4Identity();
        const invVpMat = mat4Identity();
        const pointer = { x: 0.65, y: 0.44, tx: 0.65, ty: 0.44 };
        let width = 1;
        let height = 1;
        let dpr = 1;
        let rafId = 0;
        let inView = true;
        let destroyed = false;
        let startTime = performance.now();

        // 히어로 글래스 HUD DOM 참조
        const dockEl = isHero ? host.querySelector('[data-hero-showcase-dock]') : null;
        const dockCounterEl = dockEl ? dockEl.querySelector('[data-hero-showcase-counter]') : null;
        const dockTitleEl = dockEl ? dockEl.querySelector('[data-hero-showcase-title]') : null;
        const dockMetaEl = dockEl ? dockEl.querySelector('[data-hero-showcase-meta]') : null;
        const dockLinkEl = dockEl ? dockEl.querySelector('[data-hero-showcase-link]') : null;
        const dockDotsEl = dockEl ? dockEl.querySelector('[data-hero-showcase-dots]') : null;
        const dockPrevBtn = dockEl ? dockEl.querySelector('[data-hero-showcase-prev]') : null;
        const dockNextBtn = dockEl ? dockEl.querySelector('[data-hero-showcase-next]') : null;

        const syncShowcaseHud = () => {
            if (!isHero || !dockEl || showcaseItems.length === 0) return;
            const U = window.NNNUtils;
            const lang = U && U.getCurrentLanguage ? U.getCurrentLanguage() : (document.documentElement.lang || 'ko');
            const current = showcaseItems[activeIndex] || showcaseItems[0];
            if (!current || !current.project) return;
            const proj = current.project;
            const title = U && U.pickLocalized ? U.pickLocalized(proj.title, lang) : (proj.id || '');
            const metrics = proj.metrics || {};

            if (dockCounterEl) dockCounterEl.textContent = `${activeIndex + 1} / ${showcaseItems.length}`;
            if (dockTitleEl) dockTitleEl.textContent = title;
            if (dockMetaEl) {
                const parts = [];
                if (typeof metrics.visits === 'number') {
                    const visitLabel = U ? U.t(lang, 'metric_visits', 'Visits') : 'Visits';
                    const visitVal = U ? U.formatMetricValue(metrics.visits, lang) : metrics.visits.toLocaleString();
                    parts.push(`${visitLabel} ${visitVal}`);
                }
                if (typeof metrics.likeRatio === 'number') {
                    const likeLabel = U ? U.t(lang, 'metric_like', 'Like') : 'Like';
                    const pct = Math.round(metrics.likeRatio * 1000) / 10;
                    parts.push(`${likeLabel} ${pct}%`);
                }
                dockMetaEl.textContent = parts.join(' · ');
            }
            if (dockLinkEl) {
                dockLinkEl.setAttribute('href', proj.detailPage || 'projects-roblox.html');
                dockLinkEl.setAttribute('data-project-id', proj.id || '');
            }
            if (dockDotsEl) {
                dockDotsEl.querySelectorAll('.hero-showcase-dot').forEach((dot, idx) => {
                    const isActive = idx === activeIndex;
                    dot.classList.toggle('is-active', isActive);
                    dot.setAttribute('aria-current', isActive ? 'true' : 'false');
                    const itemProj = showcaseItems[idx] && showcaseItems[idx].project;
                    if (itemProj && U && U.pickLocalized) {
                        dot.setAttribute('aria-label', U.pickLocalized(itemProj.title, lang));
                    }
                });
            }
        };

        let renderFrame = () => {};

        const setActiveIndex = (nextIndex) => {
            const count = showcaseItems.length;
            if (count === 0) return;
            activeIndex = ((nextIndex % count) + count) % count;
            lastInteractionMs = performance.now();
            if (reduced) carouselPos = activeIndex;
            const targetItem = showcaseItems[activeIndex];
            if (targetItem && targetItem.tex) {
                transitionBackdropTo(targetItem.tex, targetItem.aspect);
            }
            syncShowcaseHud();
            if (reduced) renderFrame(3.8);
        };

        const stepCarousel = (delta) => setActiveIndex(activeIndex + delta);

        const buildShowcaseDots = () => {
            if (!dockDotsEl) return;
            dockDotsEl.innerHTML = '';
            const U = window.NNNUtils;
            const lang = U && U.getCurrentLanguage ? U.getCurrentLanguage() : 'ko';
            showcaseItems.forEach((item, idx) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'hero-showcase-dot' + (idx === activeIndex ? ' is-active' : '');
                btn.setAttribute('aria-current', idx === activeIndex ? 'true' : 'false');
                btn.setAttribute('aria-label', (U && U.pickLocalized) ? U.pickLocalized(item.project.title, lang) : `Game ${idx + 1}`);
                btn.addEventListener('click', () => setActiveIndex(idx));
                dockDotsEl.appendChild(btn);
            });
        };

        const resize = () => {
            if (destroyed || gl.isContextLost()) return;
            const rect = host.getBoundingClientRect();
            const cssW = Math.max(1, Math.round(rect.width));
            const cssH = Math.max(1, Math.round(rect.height));
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            const nextW = Math.max(1, Math.round(cssW * dpr));
            const nextH = Math.max(1, Math.round(cssH * dpr));
            if (canvas.width !== nextW || canvas.height !== nextH) {
                canvas.width = nextW;
                canvas.height = nextH;
            }
            width = nextW;
            height = nextH;
            gl.viewport(0, 0, width, height);
            mat4Perspective(projMat, (isHero ? 44 : 46) * (Math.PI / 180), width / height, 0.1, 45.0);
        };

        renderFrame = (timeSec) => {
            if (destroyed || gl.isContextLost()) return;

            pointer.x += (pointer.tx - pointer.x) * (reduced ? 1 : 0.06);
            pointer.y += (pointer.ty - pointer.y) * (reduced ? 1 : 0.06);

            // 백드롭 페이드인 & 크로스페이드 갱신
            if (backdrop.texA) {
                backdrop.fadeIn = reduced ? 1.0 : Math.min(1.0, backdrop.fadeIn + 0.035);
            }
            if (backdrop.transitioning && backdrop.texB) {
                backdrop.mix = Math.min(1.0, backdrop.mix + 0.028);
                if (backdrop.mix >= 1.0) {
                    backdrop.texA = backdrop.texB;
                    backdrop.aspectA = backdrop.aspectB;
                    backdrop.texB = null;
                    backdrop.mix = 0;
                    backdrop.transitioning = false;
                }
            }

            // 히어로 7종 3D 캐러셀 자동 순환 (호버·조작 중이 아닐 때 6초 간격)
            const nowMs = performance.now();
            const showHeroCards = isHero && host.clientWidth >= 1024 && showcaseItems.length > 0;
            if (showHeroCards && !reduced && hoveredIndex === -1 && !dockHovered && (nowMs - lastInteractionMs) > 6000) {
                stepCarousel(1);
            }

            if (isHero && showcaseItems.length > 0) {
                const count = showcaseItems.length;
                if (reduced) {
                    carouselPos = activeIndex;
                } else {
                    const delta = wrapSignedDelta(activeIndex - carouselPos, count);
                    carouselPos += delta * 0.11;
                    if (Math.abs(delta) < 0.001) carouselPos = activeIndex;
                    carouselPos = ((carouselPos % count) + count) % count;
                }
            }

            const scrollRatio = Math.min(Math.max(window.scrollY / Math.max(window.innerHeight, 1), 0), 1.5);
            const camX = (pointer.x - 0.5) * (isHero ? 0.44 : 0.30);
            const camY = (0.5 - pointer.y) * (isHero ? 0.24 : 0.16) - scrollRatio * 0.20;
            const camZ = isHero ? 5.65 : 5.4;
            const eye = [camX, camY, camZ];
            mat4LookAt(viewMat, eye, [0, -scrollRatio * 0.12, -1.2], [0, 1, 0]);
            mat4Multiply(vpMat, projMat, viewMat);
            mat4Invert(invVpMat, vpMat);

            gl.clearColor(0.024, 0.047, 0.118, 1.0);
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

            // Pass 1: 시네마틱 게임 씬 2.5D 백드롭 (크로스페이드 지원)
            gl.disable(gl.DEPTH_TEST);
            gl.disable(gl.BLEND);
            gl.useProgram(bgProg);
            gl.bindVertexArray(bgVao);
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, backdrop.texA || fallbackTex);
            gl.uniform1i(bgLoc.texA, 0);
            gl.activeTexture(gl.TEXTURE1);
            gl.bindTexture(gl.TEXTURE_2D, backdrop.texB || fallbackTex);
            gl.uniform1i(bgLoc.texB, 1);
            gl.uniform1f(bgLoc.texAAspect, backdrop.aspectA);
            gl.uniform1f(bgLoc.texBAspect, backdrop.aspectB);
            gl.uniform1f(bgLoc.hasTexA, backdrop.texA ? backdrop.fadeIn : 0.0);
            gl.uniform1f(bgLoc.hasTexB, backdrop.texB ? 1.0 : 0.0);
            gl.uniform1f(bgLoc.mix, backdrop.mix);
            gl.uniform1f(bgLoc.time, timeSec);
            gl.uniform2f(bgLoc.resolution, width, height);
            gl.uniform2f(bgLoc.pointer, pointer.x, pointer.y);
            gl.uniform1f(bgLoc.scroll, scrollRatio);
            gl.uniform1f(bgLoc.mode, isHero ? 0.0 : (isDetail ? 1.0 : 2.0));
            gl.drawArrays(gl.TRIANGLES, 0, 3);

            // Pass 2: 모드별 실제 게임 썸네일/갤러리 3D 카드 레이어
            gl.enable(gl.DEPTH_TEST);
            gl.depthMask(true);
            gl.disable(gl.CULL_FACE);
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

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

            const setupCardProgram = () => {
                gl.useProgram(cardProg);
                gl.bindVertexArray(cardVao);
                gl.uniformMatrix4fv(cardLoc.view, false, viewMat);
                gl.uniformMatrix4fv(cardLoc.proj, false, projMat);
                gl.uniform1f(cardLoc.time, timeSec);
                gl.uniform2f(cardLoc.pointer, pointer.x, pointer.y);
                gl.uniform3f(cardLoc.camPos, eye[0], eye[1], eye[2]);
                gl.uniform1f(cardLoc.doubleSided, 0.0);
                gl.uniform2f(cardLoc.resolution, width, height);
            };

            lastRenderedHits = [];

            if (showHeroCards) {
                // Mode A: 홈 히어로 운영 게임 7종 3D 인터랙티브 캐러셀
                setupCardProgram();
                const count = showcaseItems.length;
                const aspectShift = Math.min(Math.max((width / height - 1.6) * 0.50, -0.20), 0.42);
                const visibleCards = [];

                for (let idx = 0; idx < count; idx += 1) {
                    const item = showcaseItems[idx];
                    if (!item || !item.tex) continue;

                    const d = wrapSignedDelta(idx - carouselPos, count);
                    const ad = Math.abs(d);
                    if (ad > 1.65) {
                        item.hover *= 0.8;
                        continue;
                    }

                    const isHovered = idx === hoveredIndex;
                    item.hover += ((isHovered ? 1.0 : 0.0) - item.hover) * (reduced ? 1 : 0.16);
                    item.fade = reduced ? 1.0 : Math.min(1.0, item.fade + 0.05);

                    const focus = Math.max(0, 1.0 - ad);
                    const arcX = (1.0 - Math.cos(Math.min(ad, 1.5) * Math.PI * 0.5)) * 1.18;
                    const baseX = 1.60 + arcX + (d < 0 ? 0.12 : 0) + aspectShift;
                    const baseY = 0.62 + d * 0.56;
                    const baseZ = 0.66 - Math.min(ad, 1.6) * 1.12;

                    const hoverBoostZ = item.hover * (focus > 0.5 ? 0.28 : 0.22);
                    const bobY = Math.sin(timeSec * 0.9 + item.phase) * (0.065 + (1 - focus) * 0.025) * (1 - item.hover * 0.65);

                    const baseScale = (1.0 - Math.min(ad, 1.3) * 0.22) * (1.0 + item.hover * 0.065);
                    const cardW = 2.02 * baseScale;
                    const cardH = 1.20 * baseScale;

                    const baseRy = -0.22 - Math.min(ad, 1.2) * 0.12 + (d < 0 ? 0.08 : 0);
                    const hoverRy = baseRy * (1.0 - item.hover * 0.72) + (-0.05) * (item.hover * 0.72);
                    const rotY = hoverRy + (pointer.x - 0.5) * 0.18 + Math.sin(timeSec * 0.45 + item.phase) * 0.035;
                    const rotX = d * 0.055 + (pointer.y - 0.5) * 0.11 * (1 - item.hover * 0.4);
                    const rotZ = d * 0.025 * (1 - item.hover * 0.6);

                    const baseAlpha = ad <= 1.0
                        ? (0.98 - ad * 0.14)
                        : Math.max(0, 0.84 * (1.0 - (ad - 1.0) / 0.65));
                    const opacity = Math.min(0.99, (baseAlpha + item.hover * 0.14) * item.fade);

                    const poseMat = mat4Identity();
                    mat4Model(
                        poseMat,
                        baseX - item.hover * 0.08,
                        baseY + bobY,
                        baseZ + hoverBoostZ,
                        rotX,
                        rotY,
                        rotZ,
                        cardW,
                        cardH,
                        1.0
                    );

                    visibleCards.push({
                        index: idx,
                        item,
                        z: baseZ + hoverBoostZ,
                        cardW,
                        cardH,
                        opacity,
                        highlight: Math.min(1.0, focus * 0.35 + item.hover * 0.85),
                        poseMat
                    });
                }

                visibleCards.sort((a, b) => a.z - b.z);
                for (let i = 0; i < visibleCards.length; i += 1) {
                    const card = visibleCards[i];
                    drawCard(
                        card.poseMat,
                        card.item.tex,
                        card.item.aspect,
                        card.cardW / card.cardH,
                        card.opacity,
                        card.item.accent,
                        card.highlight,
                        0.0
                    );
                    lastRenderedHits.push({ index: card.index, model: card.poseMat });
                }
            } else if (isDetail && host.clientWidth >= 1024 && detailWings.length >= 2) {
                // Mode B: 상세 페이지 좌/우 실제 인게임 갤러리 3D 프리뷰 날개 (중앙 텍스트 영역 완전 회피)
                setupCardProgram();
                const screenAspect = width / Math.max(height, 1);
                const halfH = Math.tan(23 * Math.PI / 180) * (camZ - (-0.52));
                const halfW = halfH * screenAspect;
                const mainX = halfW * 0.77;
                const subX = halfW * 0.94;
                const mainW = Math.min(Math.max(halfW * 0.25, 1.75), 2.35);
                const mainH = mainW * 0.59;
                const subW = mainW * 0.84;
                const subH = subW * 0.59;
                const wingLayout = [
                    { x: -mainX, y: -0.26, z: -0.52, w: mainW, h: mainH, ry: 0.34, rx: 0.04, rz: -0.02, op: 0.90 },
                    { x: mainX, y: -0.26, z: -0.52, w: mainW, h: mainH, ry: -0.34, rx: 0.04, rz: 0.02, op: 0.90 },
                    { x: -subX, y: 0.58, z: -1.42, w: subW, h: subH, ry: 0.42, rx: 0.07, rz: 0.03, op: 0.68 },
                    { x: subX, y: 0.58, z: -1.42, w: subW, h: subH, ry: -0.42, rx: 0.07, rz: -0.03, op: 0.68 }
                ];

                const drawOrder = [2, 3, 0, 1];
                for (let k = 0; k < drawOrder.length; k += 1) {
                    const idx = drawOrder[k];
                    const item = detailWings[idx];
                    const slot = wingLayout[idx];
                    if (!item || !item.tex || !slot) continue;
                    item.fade = reduced ? 1.0 : Math.min(1.0, item.fade + 0.045);

                    const bobY = Math.sin(timeSec * 0.72 + item.phase) * 0.08;
                    const rotY = slot.ry + (pointer.x - 0.5) * 0.16;
                    const rotX = slot.rx + (pointer.y - 0.5) * 0.09;
                    const poseMat = mat4Identity();
                    mat4Model(poseMat, slot.x, slot.y + bobY, slot.z, rotX, rotY, slot.rz, slot.w, slot.h, 1.0);

                    drawCard(
                        poseMat,
                        item.tex,
                        item.aspect,
                        slot.w / slot.h,
                        slot.op * item.fade,
                        item.accent,
                        0.26,
                        0.0
                    );
                }
            } else if (isWall && wallTiles.length > 0) {
                // Mode C: 프로젝트 목록·문의 배너 2행 3D 게임 포트폴리오 파노라마 월 (화면 좌우 풀스팬)
                setupCardProgram();
                const screenAspect = width / Math.max(height, 1);
                const tileW = screenAspect > 2.6 ? 2.86 : 2.35;
                const tileH = tileW * 0.58;
                const spacingX = tileW + 0.34;
                const rowCount = 10;
                const totalRowSpan = rowCount * spacingX;

                for (let i = 0; i < wallTiles.length; i += 1) {
                    const tile = wallTiles[i];
                    if (!tile || !tile.tex) continue;
                    tile.fade = reduced ? 1.0 : Math.min(1.0, tile.fade + 0.04);

                    const dir = tile.row === 0 ? -1 : 1;
                    const speed = reduced ? 0 : 0.24;
                    let x = tile.colOffset * spacingX + dir * timeSec * speed;
                    x = ((x + totalRowSpan * 0.5) % totalRowSpan + totalRowSpan) % totalRowSpan - totalRowSpan * 0.5;

                    const y = tile.row === 0 ? 0.72 : -0.82;
                    const z = -1.65 - Math.min(Math.abs(x) * 0.035, 0.55);
                    const ry = -x * 0.032 + (pointer.x - 0.5) * 0.14;
                    const rx = -0.10 + (pointer.y - 0.5) * 0.08;

                    const poseMat = mat4Identity();
                    mat4Model(poseMat, x, y, z, rx, ry, 0, tileW, tileH, 1.0);

                    drawCard(
                        poseMat,
                        tile.tex,
                        tile.aspect,
                        tileW / tileH,
                        0.94 * tile.fade,
                        tile.accent,
                        0.15,
                        1.0
                    );
                }
            }

            // Pass 3: 절제된 3D 빛 입자
            gl.depthMask(false);
            gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
            gl.useProgram(particleProg);
            gl.bindVertexArray(particleVao);
            gl.uniformMatrix4fv(particleLoc.view, false, viewMat);
            gl.uniformMatrix4fv(particleLoc.proj, false, projMat);
            gl.uniform1f(particleLoc.time, timeSec);
            gl.uniform1f(particleLoc.dpr, dpr);
            gl.uniform2f(particleLoc.pointer, pointer.x, pointer.y);
            gl.uniform3f(particleLoc.color, 0.56, 0.88, 1.0);
            gl.drawArrays(gl.POINTS, 0, particleCount);
            gl.depthMask(true);
            gl.bindVertexArray(null);
        };

        // 3D 레이캐스팅 (히어로 캐러셀 전용)
        const pickCardAtClientPos = (clientX, clientY) => {
            if (!isHero || host.clientWidth < 1024 || lastRenderedHits.length === 0) return -1;
            const rect = host.getBoundingClientRect();
            if (rect.width <= 0 || rect.height <= 0) return -1;
            const nx = (clientX - rect.left) / rect.width;
            const ny = (clientY - rect.top) / rect.height;
            if (nx < 0 || nx > 1 || ny < 0 || ny > 1) return -1;

            const ndcX = nx * 2.0 - 1.0;
            const ndcY = 1.0 - ny * 2.0;
            const pNear = unprojectPoint(invVpMat, ndcX, ndcY, -1.0);
            const pFar = unprojectPoint(invVpMat, ndcX, ndcY, 1.0);
            let rdx = pFar[0] - pNear[0];
            let rdy = pFar[1] - pNear[1];
            let rdz = pFar[2] - pNear[2];
            const rLen = Math.hypot(rdx, rdy, rdz) || 1;
            const rd = [rdx / rLen, rdy / rLen, rdz / rLen];

            let bestIndex = -1;
            let bestT = Infinity;
            for (let i = 0; i < lastRenderedHits.length; i += 1) {
                const candidate = lastRenderedHits[i];
                const hitT = intersectCardModel(pNear, rd, candidate.model);
                if (hitT !== null && hitT < bestT) {
                    bestT = hitT;
                    bestIndex = candidate.index;
                }
            }
            return bestIndex;
        };

        const isInteractiveDomTarget = (target) => {
            if (!target || !target.closest) return false;
            return Boolean(target.closest('.hero-content, [data-hero-showcase-dock], a, button'));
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
            if (destroyed || !inView || document.hidden) return;
            if (reduced) {
                renderFrame(3.8);
                return;
            }
            if (!rafId) rafId = requestAnimationFrame(tick);
        };

        const onPointerMove = (event) => {
            if (!inView) return;
            const rect = host.getBoundingClientRect();
            if (rect.width <= 0 || rect.height <= 0) return;
            const nx = (event.clientX - rect.left) / rect.width;
            const ny = (event.clientY - rect.top) / rect.height;
            if (!reduced && nx >= -0.2 && nx <= 1.2 && ny >= -0.2 && ny <= 1.2) {
                pointer.tx = Math.min(Math.max(nx, 0), 1);
                pointer.ty = Math.min(Math.max(ny, 0), 1);
            }
            if (isHero && host.clientWidth >= 1024) {
                if (isInteractiveDomTarget(event.target)) {
                    hoveredIndex = -1;
                    host.classList.remove('is-card-hovered');
                } else {
                    const hit = pickCardAtClientPos(event.clientX, event.clientY);
                    if (hit !== hoveredIndex) {
                        hoveredIndex = hit;
                        host.classList.toggle('is-card-hovered', hit !== -1);
                        if (reduced) renderFrame(3.8);
                    }
                }
            }
        };

        let heroDown = null;
        const onHeroPointerDown = (event) => {
            if (!isHero || host.clientWidth < 1024 || event.button !== 0) return;
            if (isInteractiveDomTarget(event.target)) return;
            const hit = pickCardAtClientPos(event.clientX, event.clientY);
            if (hit === -1 && event.clientX < host.getBoundingClientRect().left + host.clientWidth * 0.45) return;
            heroDown = { x: event.clientX, y: event.clientY, hit };
        };

        const onHeroPointerUp = (event) => {
            if (!heroDown) return;
            const down = heroDown;
            heroDown = null;
            const dx = event.clientX - down.x;
            const dy = event.clientY - down.y;
            const dist = Math.hypot(dx, dy);

            if (dist >= 36 && Math.abs(dx) > Math.abs(dy)) {
                stepCarousel(dx < 0 ? 1 : -1);
                return;
            }
            if (dist < 12) {
                const hit = pickCardAtClientPos(event.clientX, event.clientY);
                if (hit === -1) return;
                if (hit === activeIndex) {
                    if (dockLinkEl) {
                        dockLinkEl.click();
                    } else if (showcaseItems[hit] && showcaseItems[hit].project && showcaseItems[hit].project.detailPage) {
                        window.location.href = showcaseItems[hit].project.detailPage;
                    }
                } else {
                    setActiveIndex(hit);
                }
            }
        };

        const onHeroPointerLeave = () => {
            heroDown = null;
            if (hoveredIndex !== -1) {
                hoveredIndex = -1;
                host.classList.remove('is-card-hovered');
                if (reduced) renderFrame(3.8);
            }
        };

        if (isFinePointer() || isHero) {
            window.addEventListener('pointermove', onPointerMove, { passive: true });
        }
        if (isHero) {
            host.addEventListener('pointerdown', onHeroPointerDown);
            host.addEventListener('pointerup', onHeroPointerUp);
            host.addEventListener('pointerleave', onHeroPointerLeave);
        }

        const onLanguageChanged = () => syncShowcaseHud();
        if (isHero && dockEl) {
            if (dockPrevBtn) dockPrevBtn.addEventListener('click', () => stepCarousel(-1));
            if (dockNextBtn) dockNextBtn.addEventListener('click', () => stepCarousel(1));
            dockEl.addEventListener('pointerenter', () => { dockHovered = true; });
            dockEl.addEventListener('pointerleave', () => {
                dockHovered = false;
                lastInteractionMs = performance.now();
            });
            dockEl.addEventListener('keydown', (event) => {
                if (event.key === 'ArrowLeft') {
                    event.preventDefault();
                    stepCarousel(-1);
                } else if (event.key === 'ArrowRight') {
                    event.preventDefault();
                    stepCarousel(1);
                }
            });
            document.addEventListener('languageChanged', onLanguageChanged);
        }

        const onVisibility = () => {
            if (document.hidden) stopLoop();
            else startLoop();
        };
        document.addEventListener('visibilitychange', onVisibility);

        let resizeObserver = null;
        if ('ResizeObserver' in window) {
            resizeObserver = new ResizeObserver(() => {
                resize();
                if (reduced) renderFrame(3.8);
            });
            resizeObserver.observe(host);
        } else {
            window.addEventListener('resize', resize, { passive: true });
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

        // 모드별 실제 게임 씬 이미지 비동기 로드
        if (isHero) {
            loadSortedProjects(true).then((projects) => {
                if (destroyed || !projects.length) return;
                projects.forEach((project, idx) => {
                    const item = {
                        project,
                        tex: null,
                        aspect: 1.6,
                        fade: 0,
                        hover: 0,
                        phase: idx * 1.45 + 0.2,
                        accent: CARD_ACCENTS[idx % CARD_ACCENTS.length]
                    };
                    showcaseItems.push(item);
                    loadImageTexture(gl, project.image, (result) => {
                        if (destroyed) return;
                        item.tex = result.texture;
                        item.aspect = result.aspect;
                        ownedTextures.push(result.texture);
                        if (idx === activeIndex) {
                            transitionBackdropTo(result.texture, result.aspect);
                        }
                        if (reduced) renderFrame(3.8);
                    });
                });
                buildShowcaseDots();
                syncShowcaseHud();
                if (dockEl) dockEl.classList.add('is-ready');
                if (reduced) renderFrame(3.8);
            });
        } else if (isDetail) {
            const projectId = document.body.getAttribute('data-project-id');
            collectDetailProjectAssets(projectId).then(({ backdropUrl, wingUrls }) => {
                if (destroyed) return;
                if (backdropUrl) {
                    loadImageTexture(gl, backdropUrl, (result) => {
                        if (destroyed) return;
                        ownedTextures.push(result.texture);
                        transitionBackdropTo(result.texture, result.aspect);
                        if (reduced) renderFrame(3.8);
                    });
                }
                if (wingUrls.length >= 2) {
                    wingUrls.forEach((url, idx) => {
                        const wing = {
                            tex: null,
                            aspect: 1.6,
                            fade: 0,
                            phase: idx * 1.7 + 0.4,
                            accent: CARD_ACCENTS[idx % CARD_ACCENTS.length]
                        };
                        detailWings.push(wing);
                        loadImageTexture(gl, url, (result) => {
                            if (destroyed) return;
                            wing.tex = result.texture;
                            wing.aspect = result.aspect;
                            ownedTextures.push(result.texture);
                            if (reduced) renderFrame(3.8);
                        });
                    });
                }
            });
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
                        if (cached.ready) {
                            tile.tex = cached.tex;
                            tile.aspect = cached.aspect;
                        } else {
                            cached.waiters.push(tile);
                        }
                    } else {
                        const entry = { ready: false, tex: null, aspect: 1.6, waiters: [tile] };
                        texCache.set(project.image, entry);
                        loadImageTexture(gl, project.image, (result) => {
                            if (destroyed) return;
                            ownedTextures.push(result.texture);
                            entry.ready = true;
                            entry.tex = result.texture;
                            entry.aspect = result.aspect;
                            entry.waiters.forEach((t) => {
                                t.tex = result.texture;
                                t.aspect = result.aspect;
                            });
                            if (reduced) renderFrame(3.8);
                        });
                    }
                }
            });
        }

        resize();
        startLoop();

        const api = isHero ? {
            getState: () => ({
                activeIndex,
                hoveredIndex,
                count: showcaseItems.length,
                activeProjectId: showcaseItems[activeIndex] ? showcaseItems[activeIndex].project.id : null,
                hasBackdrop: Boolean(backdrop.texA)
            }),
            goTo: (idx) => setActiveIndex(idx),
            next: () => stepCarousel(1),
            prev: () => stepCarousel(-1)
        } : null;

        if (isHero && window.NNNWebGLStage) {
            window.NNNWebGLStage.heroShowcase = api;
        }

        return {
            host,
            api,
            destroy: () => {
                destroyed = true;
                stopLoop();
                window.removeEventListener('pointermove', onPointerMove);
                if (isHero) {
                    host.removeEventListener('pointerdown', onHeroPointerDown);
                    host.removeEventListener('pointerup', onHeroPointerUp);
                    host.removeEventListener('pointerleave', onHeroPointerLeave);
                    document.removeEventListener('languageChanged', onLanguageChanged);
                }
                document.removeEventListener('visibilitychange', onVisibility);
                if (resizeObserver) resizeObserver.disconnect();
                if (intersectionObserver) intersectionObserver.disconnect();
                ownedTextures.forEach((tex) => { if (tex) gl.deleteTexture(tex); });
                if (fallbackTex) gl.deleteTexture(fallbackTex);
                [particleBuf, quadGeo.vbo, quadGeo.ebo].forEach((buf) => { if (buf) gl.deleteBuffer(buf); });
                [bgVao, cardVao, particleVao].forEach((vao) => { if (vao) gl.deleteVertexArray(vao); });
                [bgProg, cardProg, particleProg].forEach((prog) => { if (prog) gl.deleteProgram(prog); });
                const loseExt = gl.getExtension('WEBGL_lose_context');
                if (loseExt) loseExt.loseContext();
                if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
                host.classList.remove('has-webgl-stage', 'is-card-hovered');
                delete host.dataset.webglMounted;
            }
        };
    };

    // =========================================================================
    // UGC 스포트라이트 3D 인터랙티브 턴테이블 쇼케이스 (드래그 360° 회전)
    // - 향후 data-ugc-model="assets/.../item.glb" 지정 시 3단계 .glb 뷰어로 확장 가능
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

        const bgProg = createProgram(gl, BACKDROP_VS, BACKDROP_FS);
        const cardProg = createProgram(gl, CARD_VS, CARD_FS);
        const particleProg = createProgram(gl, PARTICLE_VS, PARTICLE_FS);
        if (!bgProg || !cardProg || !particleProg) return null;

        host.dataset.webglMounted = 'true';
        host.insertBefore(canvas, host.firstChild);

        const fallbackTex = createFallbackTexture(gl);
        const bgVao = gl.createVertexArray();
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

        const rng = createRng(993107);
        const particleCount = 42;
        const particleData = new Float32Array(particleCount * 4);
        for (let i = 0; i < particleCount; i += 1) {
            const angle = rng() * Math.PI * 2;
            const radius = 1.4 + rng() * 2.2;
            particleData[i * 4] = Math.cos(angle) * radius;
            particleData[i * 4 + 1] = -1.2 + rng() * 2.4;
            particleData[i * 4 + 2] = Math.sin(angle) * radius - 0.3;
            particleData[i * 4 + 3] = 0.8 + rng() * 1.8;
        }
        const particleVao = gl.createVertexArray();
        gl.bindVertexArray(particleVao);
        const particleBuf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, particleBuf);
        gl.bufferData(gl.ARRAY_BUFFER, particleData, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
        gl.bindVertexArray(null);

        const bgLoc = {
            time: gl.getUniformLocation(bgProg, 'uTime'),
            resolution: gl.getUniformLocation(bgProg, 'uResolution'),
            pointer: gl.getUniformLocation(bgProg, 'uPointer'),
            scroll: gl.getUniformLocation(bgProg, 'uScroll'),
            mode: gl.getUniformLocation(bgProg, 'uMode'),
            texA: gl.getUniformLocation(bgProg, 'uTexA'),
            texB: gl.getUniformLocation(bgProg, 'uTexB'),
            texAAspect: gl.getUniformLocation(bgProg, 'uTexAAspect'),
            texBAspect: gl.getUniformLocation(bgProg, 'uTexBAspect'),
            hasTexA: gl.getUniformLocation(bgProg, 'uHasTexA'),
            hasTexB: gl.getUniformLocation(bgProg, 'uHasTexB'),
            mix: gl.getUniformLocation(bgProg, 'uMix')
        };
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
        const particleLoc = {
            view: gl.getUniformLocation(particleProg, 'uView'),
            proj: gl.getUniformLocation(particleProg, 'uProj'),
            time: gl.getUniformLocation(particleProg, 'uTime'),
            dpr: gl.getUniformLocation(particleProg, 'uDpr'),
            pointer: gl.getUniformLocation(particleProg, 'uPointer'),
            color: gl.getUniformLocation(particleProg, 'uColor')
        };

        const panels = UGC_GALLERY_URLS.map((url, idx) => ({
            url,
            angleOffset: (idx / UGC_GALLERY_URLS.length) * Math.PI * 2,
            tex: null,
            aspect: idx === 0 ? 1.5 : 1.0,
            accent: idx % 2 === 0 ? [0.55, 0.36, 0.98] : [0.22, 0.74, 0.97]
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
            dpr = Math.min(window.devicePixelRatio || 1, 2);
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

            const aspect = width / Math.max(height, 1);
            const camZ = aspect < 1.3 ? 5.15 : 4.45;
            const eye = [0, 0.32 + pitch * 0.9, camZ];
            mat4LookAt(viewMat, eye, [0, 0.02, 0], [0, 1, 0]);

            gl.clearColor(0.045, 0.052, 0.125, 1.0);
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

            gl.disable(gl.DEPTH_TEST);
            gl.disable(gl.BLEND);
            gl.useProgram(bgProg);
            gl.bindVertexArray(bgVao);
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, fallbackTex);
            gl.uniform1i(bgLoc.texA, 0);
            gl.activeTexture(gl.TEXTURE1);
            gl.bindTexture(gl.TEXTURE_2D, fallbackTex);
            gl.uniform1i(bgLoc.texB, 1);
            gl.uniform1f(bgLoc.texAAspect, 1.6);
            gl.uniform1f(bgLoc.texBAspect, 1.6);
            gl.uniform1f(bgLoc.hasTexA, 0.0);
            gl.uniform1f(bgLoc.hasTexB, 0.0);
            gl.uniform1f(bgLoc.mix, 0.0);
            gl.uniform1f(bgLoc.time, timeSec);
            gl.uniform2f(bgLoc.resolution, width, height);
            gl.uniform2f(bgLoc.pointer, pointer.x, pointer.y);
            gl.uniform1f(bgLoc.scroll, 0.0);
            gl.uniform1f(bgLoc.mode, 3.0);
            gl.drawArrays(gl.TRIANGLES, 0, 3);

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
                gl.uniform1f(cardLoc.opacity, 0.48 + depthFactor * 0.50);
                gl.uniform3f(cardLoc.accent, panel.accent[0], panel.accent[1], panel.accent[2]);
                gl.drawElements(gl.TRIANGLES, quadGeo.indexCount, gl.UNSIGNED_SHORT, 0);
            }

            gl.depthMask(false);
            gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
            gl.useProgram(particleProg);
            gl.bindVertexArray(particleVao);
            gl.uniformMatrix4fv(particleLoc.view, false, viewMat);
            gl.uniformMatrix4fv(particleLoc.proj, false, projMat);
            gl.uniform1f(particleLoc.time, timeSec);
            gl.uniform1f(particleLoc.dpr, dpr);
            gl.uniform2f(particleLoc.pointer, pointer.x, pointer.y);
            gl.uniform3f(particleLoc.color, 0.72, 0.62, 1.0);
            gl.drawArrays(gl.POINTS, 0, particleCount);
            gl.depthMask(true);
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
            if (reduced) {
                renderFrame(1.4);
                return;
            }
            if (!rafId) rafId = requestAnimationFrame(tick);
        };

        host.addEventListener('pointerdown', (event) => {
            dragging = true;
            lastX = event.clientX;
            lastY = event.clientY;
            yawVel = 0;
            host.classList.add('is-dragging');
            if (host.setPointerCapture) {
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

        panels.forEach((panel) => {
            loadImageTexture(gl, panel.url, (result) => {
                if (destroyed) return;
                panel.tex = result.texture;
                panel.aspect = result.aspect;
                loadedCount += 1;
                if (loadedCount === 1) host.classList.add('is-webgl-ready');
                resize();
                if (reduced) renderFrame(1.4);
                else startLoop();
            });
        });

        resize();
        return {
            host,
            destroy: () => {
                destroyed = true;
                stopLoop();
                document.removeEventListener('visibilitychange', onVisibility);
                if (resizeObserver) resizeObserver.disconnect();
                if (intersectionObserver) intersectionObserver.disconnect();
                panels.forEach((p) => { if (p.tex) gl.deleteTexture(p.tex); });
                if (fallbackTex) gl.deleteTexture(fallbackTex);
                [particleBuf, quadGeo.vbo, quadGeo.ebo].forEach((buf) => { if (buf) gl.deleteBuffer(buf); });
                [bgVao, cardVao, particleVao].forEach((vao) => { if (vao) gl.deleteVertexArray(vao); });
                [bgProg, cardProg, particleProg].forEach((prog) => { if (prog) gl.deleteProgram(prog); });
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

        // 상세 페이지 렌더러가 생성한 .project-header에 게임 전용 2.5D 시네마틱 프리뷰 자동 마운트
        document.querySelectorAll('.project-header:not([data-webgl-mounted])').forEach((el) => {
            registerStage(createStudioStage(el, 'detail'));
        });

        // 홈 UGC 스포트라이트 3D 인터랙티브 턴테이블
        document.querySelectorAll('[data-webgl-ugc-stage]:not([data-webgl-mounted])').forEach((el) => {
            registerStage(createUgcShowcaseStage(el));
        });
    };

    const stageExports = {
        mountAll: mountAllStages,
        heroShowcase: null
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
