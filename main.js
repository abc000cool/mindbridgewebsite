/* MindBridge — Interactive experience */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ——— Loader ——— */
  const loader = document.getElementById("loader");
  document.body.classList.add("loading");

  window.addEventListener("load", () => {
    setTimeout(() => {
      loader.classList.add("hidden");
      document.body.classList.remove("loading");
      init();
    }, prefersReducedMotion ? 0 : 1600);
  });

  function init() {
    setupLenis();
    setupNav();
    setupCursor();
    setupReveals();
    setupMagnetic();
    setupHeroCanvas();
    setupModelScene();
    setupPipeline();
    setupCounters();
    setupRings();
    setupForm();
    setupTilt();
    ScrollTrigger.refresh();
  }

  /* ——— Smooth scroll ——— */
  let lenis;

  function setupLenis() {
    if (prefersReducedMotion || typeof Lenis === "undefined") return;

    lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* ——— Navigation ——— */
  function setupNav() {
    const nav = document.getElementById("nav");
    const toggle = document.querySelector(".nav-toggle");
    const mobileMenu = document.getElementById("mobileMenu");

    ScrollTrigger.create({
      start: "top -80",
      onUpdate: (self) => nav.classList.toggle("scrolled", self.scroll() > 40),
    });

    toggle?.addEventListener("click", () => {
      const open = mobileMenu.hidden;
      mobileMenu.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
    });

    mobileMenu?.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileMenu.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
      });
    });

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        const id = anchor.getAttribute("href");
        if (!id || id === "#") return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        if (lenis) lenis.scrollTo(target, { offset: -72 });
        else target.scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  /* ——— Cursor glow ——— */
  function setupCursor() {
    if (prefersReducedMotion || window.matchMedia("(pointer: coarse)").matches) return;

    const glow = document.querySelector(".cursor-glow");
    let x = 0;
    let y = 0;
    let cx = 0;
    let cy = 0;

    document.addEventListener("mousemove", (e) => {
      x = e.clientX;
      y = e.clientY;
      document.body.classList.add("cursor-active");
    });

    document.addEventListener("mouseleave", () => {
      document.body.classList.remove("cursor-active");
    });

    function tick() {
      cx += (x - cx) * 0.12;
      cy += (y - cy) * 0.12;
      glow.style.left = cx + "px";
      glow.style.top = cy + "px";
      requestAnimationFrame(tick);
    }
    tick();
  }

  /* ——— Scroll reveals ——— */
  function setupReveals() {
    gsap.registerPlugin(ScrollTrigger);

    gsap.to(".hero-title .line span", {
      y: 0,
      duration: 1.1,
      stagger: 0.12,
      ease: "power4.out",
      delay: 0.2,
    });

    document.querySelectorAll(".reveal").forEach((el) => {
      gsap.to(el, {
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          toggleActions: "play none none none",
        },
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: "power3.out",
        onStart: () => el.classList.add("visible"),
      });
    });
  }

  /* ——— Magnetic buttons ——— */
  function setupMagnetic() {
    if (prefersReducedMotion) return;

    document.querySelectorAll(".magnetic").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        gsap.to(el, { x: x * 0.25, y: y * 0.25, duration: 0.3, ease: "power2.out" });
      });
      el.addEventListener("mouseleave", () => {
        gsap.to(el, { x: 0, y: 0, duration: 0.5, ease: "elastic.out(1, 0.4)" });
      });
    });
  }

  /* ——— Card tilt ——— */
  function setupTilt() {
    if (prefersReducedMotion) return;

    document.querySelectorAll("[data-tilt]").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        gsap.to(card, {
          rotateY: px * 8,
          rotateX: -py * 8,
          transformPerspective: 800,
          duration: 0.4,
        });
      });
      card.addEventListener("mouseleave", () => {
        gsap.to(card, { rotateY: 0, rotateX: 0, duration: 0.6, ease: "power2.out" });
      });
    });
  }

  /* ——— Hero particle canvas ——— */
  function setupHeroCanvas() {
    const canvas = document.getElementById("heroCanvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    let w, h;
    const particles = [];
    const count = prefersReducedMotion ? 30 : 80;
    let mouse = { x: 0.5, y: 0.5 };

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = canvas.offsetWidth;
      const ch = canvas.offsetHeight;
      canvas.width = cw * dpr;
      canvas.height = ch * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random(),
        y: Math.random(),
        vx: (Math.random() - 0.5) * 0.0004,
        vy: (Math.random() - 0.5) * 0.0004,
        r: Math.random() * 2 + 0.5,
      });
    }

    document.addEventListener("mousemove", (e) => {
      mouse.x = e.clientX / window.innerWidth;
      mouse.y = e.clientY / window.innerHeight;
    });

    function draw() {
      const cw = canvas.offsetWidth;
      const ch = canvas.offsetHeight;
      if (!cw || !ch) {
        requestAnimationFrame(draw);
        return;
      }
      ctx.clearRect(0, 0, cw, ch);

      particles.forEach((p, i) => {
        p.x += p.vx + (mouse.x - 0.5) * 0.0002;
        p.y += p.vy + (mouse.y - 0.5) * 0.0002;
        if (p.x < 0 || p.x > 1) p.vx *= -1;
        if (p.y < 0 || p.y > 1) p.vy *= -1;

        const px = p.x * cw;
        const py = p.y * ch;

        particles.slice(i + 1).forEach((p2) => {
          const dx = (p.x - p2.x) * cw;
          const dy = (p.y - p2.y) * ch;
          const dist = Math.hypot(dx, dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(0, 212, 170, ${0.15 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.moveTo(px, py);
            ctx.lineTo(p2.x * cw, p2.y * ch);
            ctx.stroke();
          }
        });

        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0, 212, 170, 0.6)";
        ctx.fill();
      });

      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener("resize", resize);
    draw();
  }

  /* ——— 3D Wristband model (scroll-driven) ——— */
  function setupModelScene() {
    const canvas = document.getElementById("modelCanvas");
    if (!canvas || typeof THREE === "undefined") return;

    const steps = document.querySelectorAll(".model-step");
    const progressFill = document.querySelector(".model-progress-fill");
    const spacer = document.querySelector(".model-scroll-spacer");

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x05080f, 0.08);

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0.3, 4.2);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
    });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setClearColor(0x05080f, 0);

    const ambient = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0x00d4aa, 1.2);
    keyLight.position.set(3, 4, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x4d9fff, 0.8);
    rimLight.position.set(-4, 2, -3);
    scene.add(rimLight);

    const group = new THREE.Group();
    scene.add(group);

    // Wristband torus
    const bandGeo = new THREE.TorusGeometry(1.1, 0.22, 32, 80);
    const bandMat = new THREE.MeshPhysicalMaterial({
      color: 0x0a1520,
      metalness: 0.9,
      roughness: 0.25,
      clearcoat: 1,
      clearcoatRoughness: 0.1,
    });
    const band = new THREE.Mesh(bandGeo, bandMat);
    band.rotation.x = Math.PI / 2;
    group.add(band);

    // Sensor nodes
    const sensorGroup = new THREE.Group();
    const sensorMat = new THREE.MeshStandardMaterial({
      color: 0x00d4aa,
      emissive: 0x00d4aa,
      emissiveIntensity: 0.6,
      metalness: 0.5,
      roughness: 0.3,
    });
    const sensorCount = 12;
    for (let i = 0; i < sensorCount; i++) {
      const angle = (i / sensorCount) * Math.PI * 2;
      const geo = new THREE.SphereGeometry(0.06, 16, 16);
      const mesh = new THREE.Mesh(geo, sensorMat.clone());
      mesh.position.set(Math.cos(angle) * 1.1, Math.sin(angle) * 0.15, Math.sin(angle) * 1.1);
      sensorGroup.add(mesh);
    }
    group.add(sensorGroup);

    // Inner core (prosperity engine)
    const coreGeo = new THREE.IcosahedronGeometry(0.35, 1);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x4d9fff,
      metalness: 0.3,
      roughness: 0.1,
      transmission: 0.6,
      thickness: 0.5,
      transparent: true,
      opacity: 0.85,
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    core.visible = false;
    group.add(core);

    // Signal rings
    const rings = [];
    for (let r = 0; r < 3; r++) {
      const ringGeo = new THREE.TorusGeometry(0.6 + r * 0.25, 0.01, 8, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: r === 0 ? 0x00d4aa : 0x4d9fff,
        transparent: true,
        opacity: 0,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      rings.push(ring);
      group.add(ring);
    }

    // Output beams
    const beamGroup = new THREE.Group();
    for (let b = 0; b < 5; b++) {
      const beamGeo = new THREE.CylinderGeometry(0.02, 0.02, 2, 8);
      const beamMat = new THREE.MeshBasicMaterial({
        color: 0x4d9fff,
        transparent: true,
        opacity: 0,
      });
      const beam = new THREE.Mesh(beamGeo, beamMat);
      const angle = (b / 5) * Math.PI * 2;
      beam.position.set(Math.cos(angle) * 0.5, 0, Math.sin(angle) * 0.5);
      beam.rotation.z = Math.PI / 2 - angle;
      beamGroup.add(beam);
    }
    beamGroup.visible = false;
    group.add(beamGroup);

  // Neural particles
    const particleGeo = new THREE.BufferGeometry();
    const particleCount = 200;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i++) {
      positions[i] = (Math.random() - 0.5) * 4;
    }
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x00d4aa,
      size: 0.02,
      transparent: true,
      opacity: 0.4,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    let scrollProgress = 0;

    function resize() {
      const parent = canvas.parentElement;
      const width = parent.clientWidth;
      const height = parent.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    }

    function updateModel(p) {
      scrollProgress = p;

      group.rotation.y = p * Math.PI * 2;
      group.rotation.x = Math.sin(p * Math.PI) * 0.3;

      // Step 0: band only
      sensorGroup.children.forEach((s, i) => {
        const pulse = 0.6 + Math.sin(Date.now() * 0.003 + i) * 0.4;
        s.material.emissiveIntensity = p < 0.25 ? pulse : 0.2 + p * 0.5;
        s.scale.setScalar(p < 0.25 ? 1 : 1 + (p - 0.25) * 0.5);
      });

      // Step 1: core appears
      core.visible = p > 0.2;
      core.scale.setScalar(Math.max(0, (p - 0.2) * 2));
      core.rotation.y += 0.01;
      core.rotation.x = p * Math.PI;

      // Step 2: rings
      rings.forEach((ring, i) => {
        const threshold = 0.35 + i * 0.15;
        ring.material.opacity = Math.max(0, Math.min(1, (p - threshold) * 4));
        ring.rotation.z = Date.now() * 0.001 * (i % 2 ? 1 : -1);
        ring.scale.setScalar(1 + p * 0.3);
      });

      // Step 3: beams
      beamGroup.visible = p > 0.65;
      beamGroup.children.forEach((beam, i) => {
        beam.material.opacity = Math.max(0, (p - 0.65) * 3) * (0.3 + i * 0.1);
      });

      particleMat.opacity = 0.2 + p * 0.5;
      particles.rotation.y = p * Math.PI;

      camera.position.z = 4.2 - p * 0.8;
      camera.position.y = 0.3 + Math.sin(p * Math.PI) * 0.4;
      camera.lookAt(0, 0, 0);
    }

    function animate() {
      requestAnimationFrame(animate);
      updateModel(scrollProgress);
      renderer.render(scene, camera);
    }

    resize();
    window.addEventListener("resize", resize);
    animate();

    ScrollTrigger.create({
      trigger: ".model-sticky",
      start: "top top",
      end: () => "+=" + (spacer?.offsetHeight || window.innerHeight * 4),
      pin: ".model-layout",
      scrub: 1,
      onUpdate: (self) => {
        const p = self.progress;
        updateModel(p);
        if (progressFill) progressFill.style.width = p * 100 + "%";

        const stepIndex = Math.min(3, Math.floor(p * 4));
        steps.forEach((step, i) => {
          step.classList.toggle("active", i === stepIndex);
        });
      },
    });
  }

  /* ——— Horizontal pipeline ——— */
  function setupPipeline() {
    const track = document.querySelector(".pipeline-track");
    const inner = document.querySelector(".pipeline-inner");
    if (!track || !inner) return;

    const scrollWidth = () => inner.scrollWidth - track.clientWidth;

    gsap.to(inner, {
      x: () => -scrollWidth(),
      ease: "none",
      scrollTrigger: {
        trigger: ".pipeline",
        start: "top 20%",
        end: () => "+=" + scrollWidth(),
        scrub: 1,
        pin: true,
        anticipatePin: 1,
      },
    });
  }

  /* ——— Stat counters ——— */
  function setupCounters() {
    document.querySelectorAll(".stat-num").forEach((el) => {
      const target = parseFloat(el.dataset.count);
      ScrollTrigger.create({
        trigger: el,
        start: "top 85%",
        once: true,
        onEnter: () => {
          gsap.to(
            { val: 0 },
            {
              val: target,
              duration: 2,
              ease: "power2.out",
              onUpdate: function () {
                el.textContent = this.targets()[0].val.toFixed(1);
              },
            }
          );
        },
      });
    });
  }

  /* ——— Metric rings ——— */
  function setupRings() {
    document.querySelectorAll(".ring-fill").forEach((ring) => {
      const pct = parseFloat(ring.style.getPropertyValue("--pct")) || 0;
      ring.style.strokeDashoffset = "327";
      ScrollTrigger.create({
        trigger: ring,
        start: "top 85%",
        once: true,
        onEnter: () => {
          ring.style.strokeDashoffset = String(327 - (327 * pct) / 100);
        },
      });
    });
  }

  /* ——— Form ——— */
  function setupForm() {
    const form = document.getElementById("ctaForm");
    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const btn = form.querySelector("button");
      const original = btn.textContent;
      btn.textContent = "Request received";
      btn.disabled = true;
      setTimeout(() => {
        btn.textContent = original;
        btn.disabled = false;
        form.reset();
      }, 3000);
    });
  }
})();
