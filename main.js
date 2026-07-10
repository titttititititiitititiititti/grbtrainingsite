/* ======================================================
   GRB Tyre Training Facility — Immersive Dark Theme
   Per-Section Effects + GSAP + Lenis
   (matches grbmining.com.au experience)
====================================================== */

(function () {
    'use strict';

    // ─── Device Detection ────────────────────────────────────────
    const isMobile = window.innerWidth <= 768;
    const isTablet = window.innerWidth <= 1024 && window.innerWidth > 768;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ─── Smooth Scrolling (Lenis) ──────────────────────────────
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        smoothWheel: !prefersReducedMotion,
    });

    gsap.registerPlugin(ScrollTrigger);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    // ─── Full-Page Background Particles (2D Canvas) ─────────────
    const bgCanvas = document.getElementById('bg-canvas');
    const bgCtx = bgCanvas.getContext('2d');
    let bgWidth, bgHeight;
    let globalMouseX = 0, globalMouseY = 0;

    function resizeBgCanvas() {
        bgWidth = window.innerWidth;
        bgHeight = window.innerHeight;
        bgCanvas.width = bgWidth;
        bgCanvas.height = bgHeight;
    }
    resizeBgCanvas();
    window.addEventListener('resize', resizeBgCanvas);

    document.addEventListener('mousemove', (e) => {
        globalMouseX = e.clientX;
        globalMouseY = e.clientY;
    });

    class Particle {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = Math.random() * bgWidth;
            this.y = Math.random() * bgHeight;
            this.size = Math.random() * 2.5 + 0.5;
            this.baseSpeedX = (Math.random() - 0.5) * 0.4;
            this.baseSpeedY = (Math.random() - 0.5) * 0.4;
            this.speedX = this.baseSpeedX;
            this.speedY = this.baseSpeedY;
            this.opacity = Math.random() * 0.6 + 0.1;
            this.glowing = Math.random() > 0.75;
            this.pulseOffset = Math.random() * Math.PI * 2;
        }
        update(time) {
            const dx = this.x - globalMouseX;
            const dy = this.y - globalMouseY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 150) {
                const force = (150 - dist) / 150;
                this.speedX = this.baseSpeedX + (dx / dist) * force * 0.8;
                this.speedY = this.baseSpeedY + (dy / dist) * force * 0.8;
            } else {
                this.speedX += (this.baseSpeedX - this.speedX) * 0.05;
                this.speedY += (this.baseSpeedY - this.speedY) * 0.05;
            }

            this.x += this.speedX;
            this.y += this.speedY;

            if (this.x < -10) this.x = bgWidth + 10;
            if (this.x > bgWidth + 10) this.x = -10;
            if (this.y < -10) this.y = bgHeight + 10;
            if (this.y > bgHeight + 10) this.y = -10;

            if (this.glowing) {
                this.currentOpacity = this.opacity * (0.7 + 0.3 * Math.sin(time * 2 + this.pulseOffset));
            } else {
                this.currentOpacity = this.opacity;
            }
        }
        draw() {
            bgCtx.beginPath();
            bgCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            if (this.glowing) {
                bgCtx.fillStyle = `rgba(7, 176, 187, ${this.currentOpacity})`;
            } else {
                bgCtx.fillStyle = `rgba(200, 200, 220, ${this.currentOpacity * 0.4})`;
            }
            bgCtx.fill();
        }
    }

    const bgParticles = [];
    const bgParticleCount = isMobile ? 25 : (isTablet ? 40 : 70);
    for (let i = 0; i < bgParticleCount; i++) {
        bgParticles.push(new Particle());
    }

    // Geometric wireframe shapes
    class GeoShape {
        constructor() {
            this.x = Math.random() * bgWidth;
            this.y = Math.random() * bgHeight;
            this.size = Math.random() * 50 + 25;
            this.rotation = Math.random() * Math.PI * 2;
            this.rotSpeed = (Math.random() - 0.5) * 0.003;
            this.speedY = (Math.random() - 0.5) * 0.1;
            this.opacity = Math.random() * 0.06 + 0.02;
            this.sides = Math.floor(Math.random() * 4) + 3;
            this.pulseOffset = Math.random() * Math.PI * 2;
        }
        update(time) {
            this.rotation += this.rotSpeed;
            this.y += this.speedY;
            if (this.y < -this.size * 2) this.y = bgHeight + this.size * 2;
            if (this.y > bgHeight + this.size * 2) this.y = -this.size * 2;
            this.currentOpacity = this.opacity * (0.7 + 0.3 * Math.sin(time * 0.5 + this.pulseOffset));
        }
        draw() {
            bgCtx.save();
            bgCtx.translate(this.x, this.y);
            bgCtx.rotate(this.rotation);
            bgCtx.strokeStyle = `rgba(5, 139, 148, ${this.currentOpacity})`;
            bgCtx.lineWidth = 0.8;
            bgCtx.beginPath();
            for (let i = 0; i <= this.sides; i++) {
                const angle = (i / this.sides) * Math.PI * 2;
                const px = Math.cos(angle) * this.size;
                const py = Math.sin(angle) * this.size;
                if (i === 0) bgCtx.moveTo(px, py);
                else bgCtx.lineTo(px, py);
            }
            bgCtx.closePath();
            bgCtx.stroke();
            bgCtx.restore();
        }
    }

    const geoShapes = [];
    for (let i = 0; i < 8; i++) {
        geoShapes.push(new GeoShape());
    }

    // Connection lines (optimized — batched path, limited checks)
    function drawConnections() {
        const maxDist = 120;
        const maxDistSq = maxDist * maxDist;
        bgCtx.strokeStyle = 'rgba(5, 139, 148, 0.06)';
        bgCtx.lineWidth = 0.5;
        bgCtx.beginPath();
        var drawn = 0;
        for (let i = 0; i < bgParticles.length && drawn < 60; i += 2) {
            for (let j = i + 1; j < bgParticles.length && drawn < 60; j += 2) {
                const dx = bgParticles[i].x - bgParticles[j].x;
                const dy = bgParticles[i].y - bgParticles[j].y;
                const distSq = dx * dx + dy * dy;
                if (distSq < maxDistSq) {
                    bgCtx.moveTo(bgParticles[i].x, bgParticles[i].y);
                    bgCtx.lineTo(bgParticles[j].x, bgParticles[j].y);
                    drawn++;
                }
            }
        }
        bgCtx.stroke();
    }

    let bgTime = 0;
    let bgFrameSkip = 0;
    function animateBg() {
        bgFrameSkip++;
        var skipRate = isMobile ? 3 : 2;
        if (bgFrameSkip % skipRate !== 0) { requestAnimationFrame(animateBg); return; }
        bgTime += 0.02;
        bgCtx.clearRect(0, 0, bgWidth, bgHeight);
        geoShapes.forEach(s => { s.update(bgTime); s.draw(); });
        bgParticles.forEach(p => { p.update(bgTime); p.draw(); });
        if (!isMobile) drawConnections();
        requestAnimationFrame(animateBg);
    }
    if (!prefersReducedMotion) animateBg();

    // ─── Per-Section Particle Canvases (visibility-gated) ──────
    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            entry.target._particlesVisible = entry.isIntersecting;
        });
    }, { rootMargin: '100px' });

    document.querySelectorAll('.section-particles').forEach(container => {
        const canvas = document.createElement('canvas');
        canvas.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;';
        container.appendChild(canvas);
        const ctx = canvas.getContext('2d');
        const rawDensity = parseInt(container.getAttribute('data-density')) || 20;
        const density = Math.min(isMobile ? Math.floor(rawDensity * 0.4) : rawDensity, 25);
        let particles = [];
        let w, h;
        container._particlesVisible = false;
        sectionObserver.observe(container);

        function resize() {
            const rect = container.parentElement.getBoundingClientRect();
            w = rect.width;
            h = rect.height;
            canvas.width = w;
            canvas.height = h;
            particles = [];
            for (let i = 0; i < density; i++) {
                particles.push({
                    x: Math.random() * w,
                    y: Math.random() * h,
                    size: Math.random() * 3 + 1,
                    speedX: (Math.random() - 0.5) * 0.5,
                    speedY: -Math.random() * 0.5 - 0.1,
                    opacity: Math.random() * 0.4 + 0.1,
                    glow: Math.random() > 0.6,
                });
            }
        }
        resize();
        window.addEventListener('resize', resize);

        function animate() {
            if (!container._particlesVisible) {
                requestAnimationFrame(animate);
                return;
            }
            ctx.clearRect(0, 0, w, h);
            particles.forEach(p => {
                p.x += p.speedX;
                p.y += p.speedY;
                if (p.y < -5) { p.y = h + 5; p.x = Math.random() * w; }
                if (p.x < -5) p.x = w + 5;
                if (p.x > w + 5) p.x = -5;

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                if (p.glow) {
                    ctx.fillStyle = `rgba(7, 176, 187, ${p.opacity})`;
                } else {
                    ctx.fillStyle = `rgba(150, 150, 170, ${p.opacity * 0.5})`;
                }
                ctx.fill();
            });
            requestAnimationFrame(animate);
        }
        if (!prefersReducedMotion) animate();
    });

    // ─── Custom Cursor ──────────────────────────────────────────
    const cursorDot = document.getElementById('cursor-dot');
    const cursorRing = document.getElementById('cursor-ring');
    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        cursorDot.style.left = mouseX + 'px';
        cursorDot.style.top = mouseY + 'px';
    });

    function animateCursor() {
        ringX += (mouseX - ringX) * 0.1;
        ringY += (mouseY - ringY) * 0.1;
        cursorRing.style.left = ringX + 'px';
        cursorRing.style.top = ringY + 'px';
        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    const interactiveElements = document.querySelectorAll('a, button, .magnetic-btn, .tilt-card, .yard-zone');
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursorDot.classList.add('hovering');
            cursorRing.classList.add('hovering');
        });
        el.addEventListener('mouseleave', () => {
            cursorDot.classList.remove('hovering');
            cursorRing.classList.remove('hovering');
        });
    });

    // ─── Magnetic Buttons ──────────────────────────────────────
    document.querySelectorAll('.magnetic-btn').forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            btn.style.transform = `translate(${x * 0.25}px, ${y * 0.25}px)`;
        });
        btn.addEventListener('mouseleave', () => {
            btn.style.transform = 'translate(0, 0)';
            btn.style.transition = 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
        });
        btn.addEventListener('mouseenter', () => {
            btn.style.transition = 'none';
        });
    });

    // ─── 3D Tilt Cards ─────────────────────────────────────────
    document.querySelectorAll('.tilt-card').forEach(card => {
        const inner = card.querySelector('.card-inner');
        const glow = card.querySelector('.card-glow');
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width;
            const y = (e.clientY - rect.top) / rect.height;
            const rotateX = (y - 0.5) * -12;
            const rotateY = (x - 0.5) * 12;
            inner.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
            if (glow) {
                glow.style.left = `${x * 100 - 100}%`;
                glow.style.top = `${y * 100 - 100}%`;
            }
        });
        card.addEventListener('mouseleave', () => {
            inner.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
        });
    });

    // ─── Three.js — Tyre Handler carrying Ultra-Class OTR Tyre ──
    var heroMats = null;
    var heroContainer = document.getElementById('hero-canvas-container');

    if (window.THREE && heroContainer) {

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(45, heroContainer.clientWidth / heroContainer.clientHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(heroContainer.clientWidth, heroContainer.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1 : 1.5));
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    heroContainer.appendChild(renderer.domElement);

    // Lighting — front-facing key for white machine, teal accents
    const hemiLight = new THREE.HemisphereLight(0xf0f4ff, 0x1a1a2e, 1.5);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(-4, 10, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.left = -12;
    keyLight.shadow.camera.right = 12;
    keyLight.shadow.camera.top = 12;
    keyLight.shadow.camera.bottom = -12;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x038184, 0.8);
    fillLight.position.set(5, 3, -4);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(0x038184, 1.0, 30);
    rimLight.position.set(6, 5, -6);
    scene.add(rimLight);

    const underGlow = new THREE.PointLight(0x038184, 0.5, 12);
    underGlow.position.set(2, -1.0, 3);
    scene.add(underGlow);

    const frontFill = new THREE.DirectionalLight(0xffffff, 0.7);
    frontFill.position.set(0, 4, 8);
    scene.add(frontFill);

    // Materials — white body + teal accents (matches main-site Liebherr render)
    const mats = {
        white: new THREE.MeshStandardMaterial({ color: 0xe8e8e8, roughness: 0.55, metalness: 0.1, flatShading: true, side: THREE.DoubleSide }),
        whiteDark: new THREE.MeshStandardMaterial({ color: 0xc0c0c0, roughness: 0.65, metalness: 0.12, flatShading: true }),
        black: new THREE.MeshStandardMaterial({ color: 0x121214, roughness: 0.92, metalness: 0.04, flatShading: true }),
        darkMetal: new THREE.MeshStandardMaterial({ color: 0x2a2a30, roughness: 0.7, metalness: 0.4, flatShading: true }),
        tyre: new THREE.MeshStandardMaterial({ color: 0x17171c, roughness: 0.95, metalness: 0.05, flatShading: true }),
        hydraulic: new THREE.MeshStandardMaterial({ color: 0x4a4a52, roughness: 0.5, metalness: 0.5, flatShading: true }),
        glass: new THREE.MeshStandardMaterial({ color: 0x038184, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.7, flatShading: true, emissive: 0x038184, emissiveIntensity: 0.1 }),
        light: new THREE.MeshStandardMaterial({ color: 0xffeebb, emissive: 0xffcc55, emissiveIntensity: 0.6, roughness: 0.35, flatShading: true }),
        accent: new THREE.MeshStandardMaterial({ color: 0x038184, metalness: 0.6, roughness: 0.25, emissive: 0x038184, emissiveIntensity: 0.25, flatShading: true }),
        yellow: new THREE.MeshStandardMaterial({ color: 0xd4940f, roughness: 0.68, metalness: 0.15, flatShading: true }),
        counterweight: new THREE.MeshStandardMaterial({ color: 0x3d3d42, roughness: 0.8, metalness: 0.3, flatShading: true }),
    };
    heroMats = mats;

    const rig = new THREE.Group();

    function addM(mesh, grp) {
        grp = grp || rig;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        grp.add(mesh);
        return mesh;
    }
    function bx(s, p, m, r, g) {
        r = r || [0,0,0]; g = g || rig;
        var mesh = new THREE.Mesh(new THREE.BoxGeometry(s[0],s[1],s[2]), m);
        mesh.position.set(p[0],p[1],p[2]);
        mesh.rotation.set(r[0],r[1],r[2]);
        return addM(mesh, g);
    }
    function cy(rt, rb, d, p, m, r, seg, g) {
        r = r || [0,0,0]; seg = seg || 12; g = g || rig;
        var mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,d,seg,1,false), m);
        mesh.position.set(p[0],p[1],p[2]);
        mesh.rotation.set(r[0],r[1],r[2]);
        return addM(mesh, g);
    }

    // === WHEELS (4, low-poly with tread blocks) ===
    function makeWheel(x, z) {
        var w = new THREE.Group();
        w.position.set(x, 1.15, z);
        var tire = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.8, 14), mats.tyre);
        tire.rotation.x = Math.PI / 2;
        addM(tire, w);
        var rim = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.84, 12), mats.darkMetal);
        rim.rotation.x = Math.PI / 2;
        addM(rim, w);
        var hub = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.9, 10), mats.accent);
        hub.rotation.x = Math.PI / 2;
        addM(hub, w);
        for (var i = 0; i < 12; i++) {
            var a = (i / 12) * Math.PI * 2;
            var tb = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.86), mats.black);
            tb.position.set(Math.cos(a) * 1.12, Math.sin(a) * 1.12, 0);
            tb.rotation.z = a + Math.PI / 2;
            addM(tb, w);
        }
        rig.add(w);
        return w;
    }
    makeWheel(0.7, 1.35);
    makeWheel(0.7, -1.35);
    makeWheel(-3.1, 1.35);
    makeWheel(-3.1, -1.35);

    // === REAR UNIT (engine module + counterweight) ===
    bx([3.6, 1.9, 2.3], [-2.9, 2.45, 0], mats.white);
    bx([3.4, 0.14, 2.1], [-2.9, 3.47, 0], mats.whiteDark);
    // Rear grille + louvers
    bx([0.25, 1.5, 2.0], [-4.75, 2.35, 0], mats.darkMetal);
    for (var lv = 0; lv < 4; lv++) {
        bx([0.06, 1.3, 0.07], [-4.62, 2.35, -0.75 + lv * 0.5], mats.darkMetal);
    }
    // Counterweight
    bx([0.9, 1.1, 2.1], [-4.95, 1.5, 0], mats.counterweight);
    // Engine deck details
    cy(0.09, 0.11, 0.9, [-3.6, 3.95, -0.7], mats.darkMetal, [0,0,0], 8);
    bx([0.26, 0.06, 0.26], [-3.6, 4.42, -0.7], mats.darkMetal);
    cy(0.12, 0.12, 0.5, [-3.6, 3.75, 0.7], mats.hydraulic, [0,0,0], 8);
    cy(0.16, 0.16, 0.07, [-3.6, 4.02, 0.7], mats.darkMetal, [0,0,0], 8);
    // Side panel seams
    bx([3.4, 0.05, 0.05], [-2.9, 2.0, 1.16], mats.whiteDark);
    bx([3.4, 0.05, 0.05], [-2.9, 2.9, 1.16], mats.whiteDark);
    bx([3.4, 0.05, 0.05], [-2.9, 2.0, -1.16], mats.whiteDark);
    bx([3.4, 0.05, 0.05], [-2.9, 2.9, -1.16], mats.whiteDark);
    // Side vents
    for (var vt = 0; vt < 4; vt++) {
        bx([0.5, 0.05, 0.06], [-4.0, 2.15 + vt * 0.16, 1.17], mats.darkMetal);
        bx([0.5, 0.05, 0.06], [-4.0, 2.15 + vt * 0.16, -1.17], mats.darkMetal);
    }
    // Handrails (yellow, rear deck)
    for (var hrp = 0; hrp < 4; hrp++) {
        bx([0.05, 0.6, 0.05], [-4.3 + hrp * 0.95, 3.85, 1.05], mats.yellow);
        bx([0.05, 0.6, 0.05], [-4.3 + hrp * 0.95, 3.85, -1.05], mats.yellow);
    }
    bx([2.95, 0.05, 0.05], [-2.87, 4.15, 1.05], mats.yellow);
    bx([2.95, 0.05, 0.05], [-2.87, 4.15, -1.05], mats.yellow);
    // Access ladder (rear left)
    bx([0.05, 1.6, 0.05], [-4.45, 1.35, 1.2], mats.yellow);
    bx([0.05, 1.6, 0.05], [-4.15, 1.35, 1.2], mats.yellow);
    for (var lr = 0; lr < 4; lr++) {
        bx([0.32, 0.05, 0.05], [-4.3, 0.75 + lr * 0.4, 1.2], mats.yellow);
    }

    // === CAB (elevated, glass all round) ===
    bx([1.9, 0.5, 2.0], [-1.5, 3.55, 0], mats.whiteDark);
    bx([1.8, 1.5, 1.9], [-1.5, 4.4, 0], mats.white);
    bx([2.0, 0.14, 2.1], [-1.5, 5.22, 0], mats.whiteDark);
    // Glass
    bx([0.06, 1.1, 1.6], [-0.58, 4.4, 0], mats.glass);
    bx([1.5, 1.05, 0.06], [-1.5, 4.4, 0.98], mats.glass);
    bx([1.5, 1.05, 0.06], [-1.5, 4.4, -0.98], mats.glass);
    bx([0.06, 0.95, 1.6], [-2.42, 4.4, 0], mats.glass);
    // Cab posts
    bx([0.08, 1.55, 0.08], [-0.62, 4.4, 0.92], mats.darkMetal);
    bx([0.08, 1.55, 0.08], [-0.62, 4.4, -0.92], mats.darkMetal);
    bx([0.08, 1.55, 0.08], [-2.38, 4.4, 0.92], mats.darkMetal);
    bx([0.08, 1.55, 0.08], [-2.38, 4.4, -0.92], mats.darkMetal);
    // Roof beacon + work lights
    cy(0.08, 0.08, 0.18, [-1.5, 5.38, 0.6], mats.light, [0,0,0], 8);
    bx([0.14, 0.14, 0.14], [-0.62, 5.32, 0.7], mats.light);
    bx([0.14, 0.14, 0.14], [-0.62, 5.32, -0.7], mats.light);
    // Mirrors
    bx([0.05, 0.3, 0.18], [-0.5, 4.85, 1.15], mats.darkMetal);
    bx([0.05, 0.3, 0.18], [-0.5, 4.85, -1.15], mats.darkMetal);

    // === ARTICULATION + FRONT FRAME ===
    cy(0.3, 0.3, 1.4, [-0.85, 2.0, 0], mats.darkMetal, [0,0,0], 10);
    cy(0.2, 0.2, 1.7, [-0.85, 2.0, 0], mats.hydraulic, [0,0,0], 8);
    bx([2.8, 1.3, 1.9], [0.6, 2.0, 0], mats.white);
    bx([1.4, 1.0, 1.7], [1.9, 1.85, 0], mats.whiteDark);
    // Front fenders
    bx([1.7, 0.12, 0.85], [0.7, 2.5, 1.35], mats.whiteDark);
    bx([1.7, 0.12, 0.85], [0.7, 2.5, -1.35], mats.whiteDark);
    // Front frame seam + tow points
    bx([2.6, 0.05, 0.05], [0.6, 1.5, 0.98], mats.whiteDark);
    bx([2.6, 0.05, 0.05], [0.6, 1.5, -0.98], mats.whiteDark);
    bx([0.2, 0.25, 0.3], [2.6, 1.5, 0.5], mats.darkMetal);
    bx([0.2, 0.25, 0.3], [2.6, 1.5, -0.5], mats.darkMetal);
    // Front work lights
    bx([0.12, 0.12, 0.12], [2.55, 2.5, 0.7], mats.light);
    bx([0.12, 0.12, 0.12], [2.55, 2.5, -0.7], mats.light);

    // === LIFT ARMS ===
    var armAngle = 0.32;
    bx([3.4, 0.4, 0.32], [3.4, 2.8, 0.72], mats.whiteDark, [0, 0, armAngle]);
    bx([3.4, 0.4, 0.32], [3.4, 2.8, -0.72], mats.whiteDark, [0, 0, armAngle]);
    // Arm pivot pins
    cy(0.18, 0.18, 0.5, [1.8, 2.28, 0.72], mats.darkMetal, [Math.PI/2, 0, 0], 8);
    cy(0.18, 0.18, 0.5, [1.8, 2.28, -0.72], mats.darkMetal, [Math.PI/2, 0, 0], 8);
    // Cross member
    bx([0.38, 0.38, 1.72], [4.45, 3.12, 0], mats.darkMetal, [0, 0, armAngle]);
    // Lift cylinders (hydraulic + chrome accent rods)
    cy(0.14, 0.12, 1.7, [2.6, 2.2, 0.95], mats.hydraulic, [0, 0, -0.9], 8);
    cy(0.14, 0.12, 1.7, [2.6, 2.2, -0.95], mats.hydraulic, [0, 0, -0.9], 8);
    cy(0.07, 0.07, 1.1, [3.5, 2.9, 0.95], mats.accent, [0, 0, -0.9], 8);
    cy(0.07, 0.07, 1.1, [3.5, 2.9, -0.95], mats.accent, [0, 0, -0.9], 8);
    // Hose bundle along arm
    cy(0.035, 0.035, 3.0, [3.4, 3.05, 0.6], mats.black, [0, 0, armAngle - Math.PI/2], 6);
    cy(0.035, 0.035, 3.0, [3.4, 3.12, 0.52], mats.black, [0, 0, armAngle - Math.PI/2], 6);

    // === TYRE HANDLER CLAMP ===
    bx([0.35, 1.9, 1.5], [4.05, 2.9, 0], mats.darkMetal);
    // Clamp rotate ring
    cy(0.55, 0.55, 0.2, [4.28, 2.9, 0], mats.hydraulic, [0, 0, Math.PI/2], 12);
    // Side pads (gripping the tyre)
    bx([0.55, 2.5, 0.2], [4.75, 2.9, 1.0], mats.darkMetal);
    bx([0.55, 2.5, 0.2], [4.75, 2.9, -1.0], mats.darkMetal);
    // Pad support arms
    bx([0.7, 0.26, 0.9], [4.35, 4.0, 0.6], mats.darkMetal);
    bx([0.7, 0.26, 0.9], [4.35, 4.0, -0.6], mats.darkMetal);
    bx([0.7, 0.26, 0.9], [4.35, 1.8, 0.6], mats.darkMetal);
    bx([0.7, 0.26, 0.9], [4.35, 1.8, -0.6], mats.darkMetal);
    // Grip strips (teal)
    bx([0.45, 2.3, 0.05], [4.75, 2.9, 0.88], mats.accent);
    bx([0.45, 2.3, 0.05], [4.75, 2.9, -0.88], mats.accent);

    // === THE ULTRA-CLASS OTR TYRE (star of the show — spins slowly) ===
    var tyreGrp = new THREE.Group();
    tyreGrp.position.set(4.75, 2.9, 0);
    rig.add(tyreGrp);

    var bigTyre = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.6, 7, 18), mats.tyre);
    addM(bigTyre, tyreGrp);
    // Tread blocks
    for (var tt = 0; tt < 18; tt++) {
        var ta = (tt / 18) * Math.PI * 2;
        var tread = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 1.24), mats.black);
        tread.position.set(Math.cos(ta) * 2.02, Math.sin(ta) * 2.02, 0);
        tread.rotation.z = ta + Math.PI / 2;
        addM(tread, tyreGrp);
    }
    // Rim barrel
    var rimBarrel = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 1.05, 14), mats.darkMetal);
    rimBarrel.rotation.x = Math.PI / 2;
    addM(rimBarrel, tyreGrp);
    // Glowing rim face rings (both sides)
    var faceRing1 = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.07, 6, 18), mats.accent);
    faceRing1.position.z = 0.55;
    addM(faceRing1, tyreGrp);
    var faceRing2 = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.07, 6, 18), mats.accent);
    faceRing2.position.z = -0.55;
    addM(faceRing2, tyreGrp);
    // Hub + centre cap
    var hubC = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.12, 10), mats.darkMetal);
    hubC.rotation.x = Math.PI / 2;
    addM(hubC, tyreGrp);
    var capC = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.18, 8), mats.accent);
    capC.rotation.x = Math.PI / 2;
    addM(capC, tyreGrp);
    // Lug bolts (8)
    for (var lg = 0; lg < 8; lg++) {
        var la = (lg / 8) * Math.PI * 2;
        var lug = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.16, 6), mats.hydraulic);
        lug.position.set(Math.cos(la) * 0.68, Math.sin(la) * 0.68, 0);
        lug.rotation.x = Math.PI / 2;
        addM(lug, tyreGrp);
    }
    // Rim spokes (5, low-poly)
    for (var sp = 0; sp < 5; sp++) {
        var sa = (sp / 5) * Math.PI * 2;
        var spoke = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.18, 1.0), mats.darkMetal);
        spoke.position.set(Math.cos(sa) * 0.68, Math.sin(sa) * 0.68, 0);
        spoke.rotation.z = sa;
        addM(spoke, tyreGrp);
    }

    // Position rig (front-quarter view, tyre on the right)
    rig.scale.setScalar(isMobile ? 0.34 : 0.46);
    rig.position.set(isMobile ? 0.9 : 3.2, isMobile ? -1.1 : -0.7, 0);
    var baseRotY = -0.3;
    rig.rotation.y = baseRotY;
    scene.add(rig);

    // === Wireframe geometry floating around ===
    const wireframes = [];
    if (!isMobile) {
        const wireGeos = [
            new THREE.IcosahedronGeometry(0.4, 0),
            new THREE.OctahedronGeometry(0.35, 0),
            new THREE.TetrahedronGeometry(0.3, 0),
            new THREE.DodecahedronGeometry(0.3, 0),
        ];
        const wireMat = new THREE.MeshBasicMaterial({
            color: 0x038184,
            wireframe: true,
            transparent: true,
            opacity: 0.25,
        });

        for (let i = 0; i < 8; i++) {
            const geo = wireGeos[i % wireGeos.length];
            const mesh = new THREE.Mesh(geo, wireMat.clone());
            mesh.position.set(
                (Math.random() - 0.5) * 14,
                (Math.random() - 0.5) * 8 + 1,
                (Math.random() - 0.5) * 8
            );
            mesh.userData.rotSpeed = (Math.random() - 0.5) * 0.015;
            mesh.userData.floatSpeed = Math.random() * 0.4 + 0.2;
            mesh.userData.floatOffset = Math.random() * Math.PI * 2;
            mesh.userData.baseY = mesh.position.y;
            scene.add(mesh);
            wireframes.push(mesh);
        }
    }

    // === 3D Particles ===
    const particleCount3D = isMobile ? 60 : 200;
    const pGeo = new THREE.BufferGeometry();
    const pPositions = new Float32Array(particleCount3D * 3);
    for (let i = 0; i < particleCount3D * 3; i += 3) {
        pPositions[i] = (Math.random() - 0.5) * 25;
        pPositions[i + 1] = (Math.random() - 0.5) * 15;
        pPositions[i + 2] = (Math.random() - 0.5) * 20;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({
        color: 0x038184,
        size: 0.04,
        transparent: true,
        opacity: 0.6,
    });
    const points3D = new THREE.Points(pGeo, pMat);
    scene.add(points3D);

    // Ground grid
    const gridGeo = new THREE.PlaneGeometry(25, 25, 25, 25);
    const gridMat = new THREE.MeshBasicMaterial({
        color: 0x038184,
        wireframe: true,
        transparent: true,
        opacity: 0.03,
    });
    const grid = new THREE.Mesh(gridGeo, gridMat);
    grid.rotation.x = -Math.PI / 2;
    grid.position.y = -1.0;
    scene.add(grid);

    if (isMobile) {
        camera.position.set(2, 2.5, 10.0);
        camera.lookAt(0.5, 0.5, 0);
    } else {
        camera.position.set(4, 3.0, 9.0);
        camera.lookAt(1.5, 1.5, 0);
    }

    // ─── Fixed Orientation + Mouse Parallax + Gentle Scroll ─────
    let targetRotY = baseRotY;
    const targetRotX = 0;
    let rigMouseX = 0, rigMouseY = 0;

    ScrollTrigger.create({
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
            targetRotY = baseRotY + (self.progress * Math.PI * 0.15);
        }
    });

    document.addEventListener('mousemove', (e) => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        const ny = (e.clientY / window.innerHeight - 0.5) * 2;
        rigMouseX = ny * 0.04;
        rigMouseY = nx * 0.06;
    });

    // Render loop (visibility-gated for performance)
    let sceneTime = 0;
    let heroVisible = true;
    let frameCount = 0;
    const heroObserver = new IntersectionObserver((entries) => {
        heroVisible = entries[0].isIntersecting;
    }, { rootMargin: '200px' });
    heroObserver.observe(heroContainer);

    function animate3D() {
        requestAnimationFrame(animate3D);
        if (!heroVisible) return;
        frameCount++;
        if (isMobile && frameCount % 2 !== 0) return;

        // Reduced motion: hold a static pose, just keep rendering for theme changes
        if (prefersReducedMotion) {
            rig.rotation.y = baseRotY;
            rig.rotation.x = 0;
            renderer.render(scene, camera);
            return;
        }

        sceneTime += 0.01;

        rig.rotation.y += (targetRotY + rigMouseY - rig.rotation.y) * 0.035;
        rig.rotation.x += (targetRotX + rigMouseX - rig.rotation.x) * 0.035;
        rig.position.y = (isMobile ? -1.1 : -0.7) + Math.sin(sceneTime * 0.7) * 0.03;

        // The carried tyre slowly rotates in the clamp
        tyreGrp.rotation.z -= 0.0035;

        camera.lookAt(isMobile ? 0.5 : 1.5, isMobile ? 0.5 : 1.5, 0);

        wireframes.forEach(wf => {
            wf.rotation.x += wf.userData.rotSpeed;
            wf.rotation.y += wf.userData.rotSpeed * 0.7;
            wf.position.y = wf.userData.baseY + Math.sin(sceneTime * wf.userData.floatSpeed + wf.userData.floatOffset) * 0.4;
        });

        points3D.rotation.y += 0.0004;
        rimLight.intensity = 1.0 + Math.sin(sceneTime * 2) * 0.3;
        underGlow.intensity = 0.5 + Math.sin(sceneTime * 1.5) * 0.2;

        renderer.render(scene, camera);
    }
    animate3D();

    window.addEventListener('resize', () => {
        var w = heroContainer.clientWidth;
        var h = heroContainer.clientHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
    });

    // Apply initial theme to 3D model materials
    var initialTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    if (initialTheme === 'light') {
        mats.white.color.setHex(0x3a3a3f);
        mats.whiteDark.color.setHex(0x2e2e33);
    }

    } // end THREE guard

    // ─── LOADING SCREEN ──────────────────────────────────────
    // Full loader on first visit only; repeat visits (and reduced-motion users) skip straight in
    var loader = document.getElementById('loader');
    var loaderFill = document.querySelector('.loader-bar-fill');
    var loaderLogo = document.querySelector('.loader-logo');
    var loaderText = document.querySelector('.loader-text');

    var loaderSeen = false;
    try { loaderSeen = !!sessionStorage.getItem('grbt-loader-seen'); } catch (e) {}

    if (loaderSeen || prefersReducedMotion) {
        loader.style.display = 'none';
        loader.classList.add('loaded');
        startHeroAnimation();
    } else {
        try { sessionStorage.setItem('grbt-loader-seen', '1'); } catch (e) {}
        var loaderTL = gsap.timeline();
        loaderTL
            .to(loaderLogo, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' })
            .to(loaderText, { opacity: 1, duration: 0.4, ease: 'power2.out' }, '-=0.3')
            .to(loaderFill, { width: '100%', duration: 1.4, ease: 'power2.inOut' }, '-=0.2')
            .to(loader, { opacity: 0, duration: 0.5, ease: 'power2.in', onComplete: function() {
                loader.classList.add('loaded');
                startHeroAnimation();
            }}, '+=0.2');
    }

    // ─── GSAP Scroll Animations ──────────────────────────────

    function startHeroAnimation() {
        if (prefersReducedMotion) {
            gsap.set('.title-word', { y: 0 });
            gsap.set('.hero-badge, .hero-tag, .hero-subtitle, .hero-cta', { opacity: 1, y: 0 });
            gsap.set('.scroll-indicator', { opacity: 0.7 });
            return;
        }
        var heroTL = gsap.timeline();
        heroTL
            .to('.title-word', {
                y: 0,
                duration: 1.2,
                stagger: 0.12,
                ease: 'power4.out',
            })
            .to('.hero-badge', {
                opacity: 1,
                duration: 1.4,
                ease: 'power3.out',
            }, '-=1.0')
            .to('.hero-tag', {
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: 'power3.out',
            }, '-=1.2')
            .to('.hero-subtitle', {
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: 'power3.out',
            }, '-=0.9')
            .to('.hero-cta', {
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: 'power3.out',
            }, '-=0.5')
            .to('.scroll-indicator', {
                opacity: 0.7,
                duration: 1,
                ease: 'power2.out',
            }, '-=0.3');
    }

    // Scroll reveals — standard (instant when reduced motion is preferred)
    if (prefersReducedMotion) {
        gsap.set('.reveal-text, .reveal-up', { opacity: 1, y: 0 });
    } else {
        gsap.utils.toArray('.reveal-text').forEach(function(el) {
            gsap.to(el, {
                scrollTrigger: {
                    trigger: el,
                    start: 'top 85%',
                    end: 'top 55%',
                    scrub: 1,
                },
                opacity: 1,
                y: 0,
                ease: 'power3.out',
            });
        });

        gsap.utils.toArray('.reveal-up').forEach(function(el) {
            gsap.to(el, {
                scrollTrigger: {
                    trigger: el,
                    start: 'top 90%',
                    end: 'top 60%',
                    scrub: 1,
                },
                opacity: 1,
                y: 0,
                ease: 'power3.out',
            });
        });
    }

    // Hero canvas + badge fade on scroll
    gsap.to('#hero-canvas-container, .hero-badge', {
        scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true },
        opacity: 0,
        ease: 'none',
    });

    // Marquee extra movement
    if (!prefersReducedMotion) {
        gsap.to('.marquee-content', {
            scrollTrigger: { trigger: '.marquee-section', start: 'top bottom', end: 'bottom top', scrub: 1 },
            x: '-200px',
            ease: 'none',
        });
    }

    // ─── STAT COUNTERS ─────────────────────────────────────────
    var facilityStats = document.querySelectorAll('.facility-stat-number');
    if (facilityStats.length && prefersReducedMotion) {
        facilityStats.forEach(function(s) { s.textContent = s.getAttribute('data-target'); });
    } else if (facilityStats.length) {
        var statsObserver = new IntersectionObserver(function(entries) {
            entries.forEach(function(entry) {
                if (entry.isIntersecting) {
                    var el = entry.target;
                    var target = parseInt(el.getAttribute('data-target'));
                    var duration = 1800;
                    var start = performance.now();
                    function tick(now) {
                        var progress = Math.min((now - start) / duration, 1);
                        var eased = 1 - Math.pow(1 - progress, 3);
                        el.textContent = Math.floor(eased * target);
                        if (progress < 1) requestAnimationFrame(tick);
                        else el.textContent = target;
                    }
                    requestAnimationFrame(tick);
                    statsObserver.unobserve(el);
                }
            });
        }, { threshold: 0.5 });
        facilityStats.forEach(function(s) { statsObserver.observe(s); });
    }

    // ─── PROCESS TIMELINE SCROLL ANIMATION ──────────────────
    var processTimeline = document.querySelector('.process-timeline');
    if (processTimeline && prefersReducedMotion) {
        processTimeline.classList.add('active');
        processTimeline.querySelectorAll('.timeline-step').forEach(function(step) { step.classList.add('lit'); });
    } else if (processTimeline) {
        var timelineSteps = processTimeline.querySelectorAll('.timeline-step');
        var timelineObserver = new IntersectionObserver(function(entries) {
            entries.forEach(function(entry) {
                if (entry.isIntersecting) {
                    processTimeline.classList.add('active');
                    timelineSteps.forEach(function(step, i) {
                        setTimeout(function() {
                            step.classList.add('lit');
                        }, 400 + i * 500);
                    });
                    timelineObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.4 });
        timelineObserver.observe(processTimeline);
    }

    // ─── BACK TO TOP ──────────────────────────────────────
    var backToTop = document.getElementById('back-to-top');
    var progressFill = document.querySelector('.progress-ring-fill');
    var circumference = 2 * Math.PI * 20;

    if (backToTop && progressFill) {
        lenis.on('scroll', function(data) {
            var scrolled = data.scroll;
            var docHeight = document.documentElement.scrollHeight - window.innerHeight;
            var progress = scrolled / docHeight;
            var offset = circumference - (progress * circumference);
            progressFill.style.strokeDashoffset = offset;

            if (scrolled > window.innerHeight) {
                backToTop.classList.add('visible');
            } else {
                backToTop.classList.remove('visible');
            }
        });

        backToTop.addEventListener('click', function() {
            lenis.scrollTo(0);
        });
    }

    // ─── THEME TOGGLE ──────────────────────────────────────
    var themeToggle = document.getElementById('theme-toggle');
    var htmlEl = document.documentElement;
    var stored = localStorage.getItem('grb-training-theme');
    if (stored) {
        htmlEl.setAttribute('data-theme', stored);
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', function() {
            var current = htmlEl.getAttribute('data-theme');
            var next = current === 'dark' ? 'light' : 'dark';
            htmlEl.setAttribute('data-theme', next);
            localStorage.setItem('grb-training-theme', next);
            if (heroMats) {
                if (next === 'light') {
                    heroMats.white.color.setHex(0x3a3a3f);
                    heroMats.whiteDark.color.setHex(0x2e2e33);
                } else {
                    heroMats.white.color.setHex(0xe8e8e8);
                    heroMats.whiteDark.color.setHex(0xc0c0c0);
                }
            }
        });
    }

    // ─── MOBILE NAV TOGGLE ─────────────────────────────────────
    var navToggle = document.getElementById('nav-toggle');
    var navLinks = document.querySelector('.nav-links');
    var navBackdrop = document.getElementById('nav-backdrop');
    if (navToggle && navLinks) {
        function closeNav() {
            navToggle.classList.remove('active');
            navLinks.classList.remove('open');
            if (navBackdrop) navBackdrop.classList.remove('visible');
            document.body.style.overflow = '';
        }
        function openNav() {
            navToggle.classList.add('active');
            navLinks.classList.add('open');
            if (navBackdrop) navBackdrop.classList.add('visible');
            document.body.style.overflow = 'hidden';
        }
        navToggle.addEventListener('click', function() {
            if (navLinks.classList.contains('open')) {
                closeNav();
            } else {
                openNav();
            }
        });
        if (navBackdrop) {
            navBackdrop.addEventListener('click', closeNav);
        }
        navLinks.querySelectorAll('.nav-link').forEach(function(link) {
            link.addEventListener('click', closeNav);
        });
    }

    // Nav hide/show
    var lastScroll = 0;
    var navbar = document.getElementById('navbar');
    lenis.on('scroll', function(data) {
        if (data.scroll > lastScroll && data.scroll > 100) {
            navbar.classList.add('hidden');
        } else {
            navbar.classList.remove('hidden');
        }
        lastScroll = data.scroll;
    });

    // Smooth anchor scrolling
    document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            var target = document.querySelector(anchor.getAttribute('href'));
            if (target) {
                lenis.scrollTo(target, { offset: -80 });
            }
        });
    });

    // Pathway enquiry buttons — pre-select the matching training type
    var trainingSelect = document.getElementById('form-training');
    document.querySelectorAll('.pathway-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
            var type = btn.getAttribute('data-training');
            if (trainingSelect && type) {
                trainingSelect.value = type;
            }
        });
    });

    // ─── YARD MAP INTERACTION ──────────────────────────────────
    var yardData = {
        bay1: { tag: 'Machine Bay 1', title: 'Ultra-Class Machine Bay 1', desc: 'Ultra-class machine configured for tyre fitment and removal training. Trainees work through safe positioning, tooling and step-by-step removal and fitment procedures.' },
        bay2: { tag: 'Machine Bay 2', title: 'Ultra-Class Machine Bay 2', desc: 'Ultra-class machine configured for tyre fitment and removal training, supporting repeated practical cycles without live production pressure.' },
        bay3: { tag: 'Machine Bay 3', title: 'Ultra-Class Machine Bay 3', desc: 'Ultra-class machine configured for tyre fitment and removal training, with space for trainer demonstration and supervised practice.' },
        bay4: { tag: 'Machine Bay 4', title: 'Ultra-Class Machine Bay 4', desc: 'Ultra-class machine configured for tyre fitment and removal training, supporting group rotations and one-on-one coaching.' },
        bay5: { tag: 'Machine Bay 5', title: 'Ultra-Class Machine Bay 5', desc: 'Ultra-class machine configured for tyre fitment and removal training — the fifth of five dedicated training machines on site.' },
        rim: { tag: 'Rim Zone', title: 'Rim Assembly Training Zone', desc: 'Multiple rim assemblies for identification, inspection and fitment training — including double gutter and five-piece rim configurations.' },
        handler: { tag: 'Tyre Handler Zone', title: 'Tyre Handler & Equipment Zone', desc: 'Practical equipment familiarisation with tyre handlers and supporting tooling used in heavy-duty tyre operations.' },
        briefing: { tag: 'Briefing Area', title: 'Classroom & Briefing Area', desc: 'Theory, safety briefing and pre-start discussion before trainees move into the practical training zones.' },
        assess: { tag: 'Assessment Area', title: 'Practical Assessment Area', desc: 'Practical observation and competency evidence — supporting VOC outcomes and RTO-issued documentation where applicable.' },
        entry: { tag: 'Entry Point', title: 'Entry / Visitor Point', desc: 'Sign-in, induction and visitor access point for trainees, clients and partner RTO representatives.' }
    };

    var yardZones = document.querySelectorAll('.yard-zone');
    var yardPanelTag = document.getElementById('yard-panel-tag');
    var yardPanelTitle = document.getElementById('yard-panel-title');
    var yardPanelDesc = document.getElementById('yard-panel-desc');

    function activateZone(zone) {
        var key = zone.getAttribute('data-zone');
        var data = yardData[key];
        if (!data) return;
        yardZones.forEach(function(z) { z.classList.remove('active'); });
        zone.classList.add('active');
        yardPanelTitle.style.opacity = '0';
        yardPanelDesc.style.opacity = '0';
        setTimeout(function() {
            yardPanelTag.textContent = data.tag;
            yardPanelTitle.textContent = data.title;
            yardPanelDesc.textContent = data.desc;
            yardPanelTitle.style.opacity = '1';
            yardPanelDesc.style.opacity = '1';
        }, 200);
    }

    if (yardZones.length && yardPanelTitle) {
        yardZones.forEach(function(zone) {
            zone.addEventListener('click', function() { activateZone(zone); });
            zone.addEventListener('keydown', function(e) {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    activateZone(zone);
                }
            });
        });
    }

    // ─── ENQUIRY FORM (FormSubmit.co) — always AJAX ───────────
    var enquiryForm = document.getElementById('enquiry-form');
    var formStatus = document.getElementById('form-status');
    var lastSubmitTime = 0;

    if (enquiryForm) {
        enquiryForm.addEventListener('submit', function(e) {
            e.preventDefault();

            // Rate limit: 30 seconds between submissions
            var now = Date.now();
            if (now - lastSubmitTime < 30000) {
                formStatus.className = 'form-status error';
                formStatus.textContent = 'Please wait before submitting again.';
                return;
            }

            // Client-side validation
            var nameVal = enquiryForm.querySelector('[name="name"]').value.trim();
            var emailVal = enquiryForm.querySelector('[name="email"]').value.trim();
            var messageVal = enquiryForm.querySelector('[name="message"]').value.trim();
            var trainingVal = enquiryForm.querySelector('[name="training_type"]').value;

            if (nameVal.length < 2 || nameVal.length > 100) {
                formStatus.className = 'form-status error';
                formStatus.textContent = 'Please enter a valid name.';
                return;
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal) || emailVal.length > 254) {
                formStatus.className = 'form-status error';
                formStatus.textContent = 'Please enter a valid email address.';
                return;
            }
            if (!trainingVal) {
                formStatus.className = 'form-status error';
                formStatus.textContent = 'Please select a training type.';
                return;
            }
            if (messageVal.length < 10 || messageVal.length > 2000) {
                formStatus.className = 'form-status error';
                formStatus.textContent = 'Message must be between 10 and 2000 characters.';
                return;
            }

            var btn = enquiryForm.querySelector('.form-submit');
            btn.disabled = true;
            btn.querySelector('span').textContent = 'Sending...';
            formStatus.className = 'form-status';
            formStatus.textContent = '';
            lastSubmitTime = now;

            var formData = new FormData(enquiryForm);

            fetch(enquiryForm.action, {
                method: 'POST',
                body: formData,
                headers: { 'Accept': 'application/json' }
            }).then(function(response) {
                return response.json();
            }).then(function(data) {
                if (data.success) {
                    formStatus.className = 'form-status success';
                    formStatus.textContent = 'Thank you! Your training enquiry has been sent successfully.';
                    enquiryForm.reset();
                } else {
                    formStatus.className = 'form-status error';
                    formStatus.textContent = 'Something went wrong. Please email us directly at martin@grb.com.au';
                }
            }).catch(function() {
                formStatus.className = 'form-status error';
                formStatus.textContent = 'Something went wrong. Please email us directly at martin@grb.com.au';
            }).finally(function() {
                btn.disabled = false;
                btn.querySelector('span').textContent = 'Enquire Now';
            });
        });
    }

})();
