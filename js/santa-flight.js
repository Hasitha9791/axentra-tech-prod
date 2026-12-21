/**
 * Axentra Tech Software Solution — Live 60fps Flying Santa, Articulated Reindeer,
 * Cloth-Wave "Merry Christmas!" Banner & Magic Stardust Trail Engine
 */
(function () {
  "use strict";

  function initLiveSantaFlight() {
    if (!document.body.classList.contains("christmas-corporate")) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = document.getElementById("santa-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let wakeTimer = null;
    let resizeTimer = null;
    let isTabVisible = !document.hidden;
    let lastTimestamp = 0;

    // Cached banner glyph metrics (computed once, invalidated after webfont load)
    const BANNER_MSG = "Merry Christmas!";
    const BANNER_FONT = "800 15.5px 'Space Grotesk', 'Inter', system-ui, sans-serif";
    let cachedCharWidths = null;
    let cachedTotalTextWidth = 0;

    function invalidateBannerMetrics() {
      cachedCharWidths = null;
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(invalidateBannerMetrics);
    }

    // Flight state
    const FLIGHT_PASS_SEC_DESKTOP = 14.5;
    const FLIGHT_PASS_SEC_MOBILE = 10.8;
    const PAUSE_BETWEEN_PASSES_SEC = 6.5;

    let state = "waiting"; // "waiting" | "flying"
    let stateTimer = 0;
    let initialDelay = 0.45;
    let passCount = 0;
    let simTime = 0;

    // Particle systems (stardust behind sleigh/banner & subtle hoof frost mist)
    const particles = [];
    let particleEmitAccum = 0;
    let isMobileScrolling = false;
    let scrollResumeTimer = null;

    function getMaxParticles() {
      return width < 768 ? 36 : 110;
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = width < 768 ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    window.addEventListener("scroll", () => {
      if (width >= 768) return;
      isMobileScrolling = true;
      clearTimeout(scrollResumeTimer);
      scrollResumeTimer = setTimeout(() => {
        isMobileScrolling = false;
        lastTimestamp = 0;
      }, 150);
    }, { passive: true });

    function getRigScale() {
      if (width >= 1180) return 0.78;
      if (width >= 900) return 0.68;
      if (width >= 640) return 0.58;
      return Math.max(0.42, Math.min(0.49, (width * 0.84) / 620));
    }

    function getPassDuration() {
      return width < 640 ? FLIGHT_PASS_SEC_MOBILE : FLIGHT_PASS_SEC_DESKTOP;
    }

    function getBaseAltitude() {
      const desktopAlts = [174, 192, 182];
      const mobileAlts = [106, 114, 110];
      const list = width < 640 ? mobileAlts : desktopAlts;
      return list[passCount % list.length];
    }

    // Transform a point from rig local coordinates into viewport coordinates
    function rigToWorld(rigX, rigY, rigAngle, rigScale, lx, ly) {
      const cos = Math.cos(rigAngle);
      const sin = Math.sin(rigAngle);
      const sx = lx * rigScale;
      const sy = ly * rigScale;
      return {
        x: rigX + sx * cos - sy * sin,
        y: rigY + sx * sin + sy * cos
      };
    }

    function spawnParticle(wx, wy, kind, rigScale) {
      if (particles.length >= getMaxParticles()) return;
      const spread = kind === "mist" ? 9 * rigScale : 5 * rigScale;
      particles.push({
        kind, // "star" | "gold" | "mist" | "ruby"
        x: wx + (Math.random() - 0.5) * spread,
        y: wy + (Math.random() - 0.5) * spread,
        vx: -(18 + Math.random() * 44) * rigScale,
        vy: (kind === "mist" ? -6 : 4) + (Math.random() - 0.42) * 26 * rigScale,
        size:
          kind === "star"
            ? (3.2 + Math.random() * 3.4) * rigScale
            : kind === "mist"
            ? (4.0 + Math.random() * 5.0) * rigScale
            : (1.5 + Math.random() * 2.2) * rigScale,
        life: 0,
        maxLife:
          kind === "mist"
            ? 0.65 + Math.random() * 0.45
            : 0.75 + Math.random() * 0.85,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 4.2,
        twinkleOffset: Math.random() * Math.PI * 2
      });
    }

    function updateParticles(dt) {
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        p.vx *= Math.pow(0.45, dt);
        p.vy += (p.kind === "mist" ? -4 : 14) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.rotSpeed * dt;
      }
    }

    function drawRoundedRect(x, y, w, h, r) {
      const rr = Math.min(r, w * 0.5, h * 0.5);
      ctx.beginPath();
      if (typeof ctx.roundRect === "function") {
        ctx.roundRect(x, y, w, h, rr);
      } else {
        ctx.moveTo(x + rr, y);
        ctx.lineTo(x + w - rr, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
        ctx.lineTo(x + w, y + h - rr);
        ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
        ctx.lineTo(x + rr, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
        ctx.lineTo(x, y + rr);
        ctx.quadraticCurveTo(x, y, x + rr, y);
        ctx.closePath();
      }
    }

    function drawFourPointStar(cx, cy, r, rot, fillStyle) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(r * 0.22, -r * 0.22, r, 0);
      ctx.quadraticCurveTo(r * 0.22, r * 0.22, 0, r);
      ctx.quadraticCurveTo(-r * 0.22, r * 0.22, -r, 0);
      ctx.quadraticCurveTo(-r * 0.22, -r * 0.22, 0, -r);
      ctx.closePath();
      ctx.fillStyle = fillStyle;
      ctx.fill();
      ctx.restore();
    }

    function drawParticles() {
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const t = p.life / p.maxLife;
        const fade = t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85;
        const twinkle = 0.65 + 0.35 * Math.sin(simTime * 10 + p.twinkleOffset);
        const alpha = Math.max(0, fade * twinkle);

        if (p.kind === "star") {
          drawFourPointStar(p.x, p.y, p.size * (0.7 + 0.35 * (1 - t)), p.rot, `rgba(253, 224, 71, ${(alpha * 0.95).toFixed(3)})`);
        } else if (p.kind === "gold") {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(250, 204, 21, ${(alpha * 0.9).toFixed(3)})`;
          ctx.fill();
        } else if (p.kind === "ruby") {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(248, 113, 113, ${(alpha * 0.8).toFixed(3)})`;
          ctx.fill();
        } else {
          // Soft icy frost mist (flat lightweight alpha circle on mobile to skip per-particle radial gradients)
          const rad = p.size * (0.85 + t * 0.9);
          ctx.beginPath();
          ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
          if (width < 768) {
            ctx.fillStyle = `rgba(224, 242, 254, ${(alpha * 0.30).toFixed(3)})`;
          } else {
            const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
            g.addColorStop(0, `rgba(255, 255, 255, ${(alpha * 0.42).toFixed(3)})`);
            g.addColorStop(0.55, `rgba(186, 230, 253, ${(alpha * 0.22).toFixed(3)})`);
            g.addColorStop(1, "rgba(186, 230, 253, 0)");
            ctx.fillStyle = g;
          }
          ctx.fill();
        }
      }
    }

    /**
     * Draw one articulated two-segment reindeer leg with tapered silhouette & hoof
     * angle = 0 points straight down; +angle points forward (+x); -angle points backward (-x)
     */
    function drawDeerLeg(hx, hy, l1, a1, l2, a2, upperW, lowerW, color, hoofColor) {
      const kx = hx + Math.sin(a1) * l1;
      const ky = hy + Math.cos(a1) * l1;
      const fx = kx + Math.sin(a2) * l2;
      const fy = ky + Math.cos(a2) * l2;

      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // Upper limb
      ctx.strokeStyle = color;
      ctx.lineWidth = upperW;
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(kx, ky);
      ctx.stroke();

      // Lower limb
      ctx.lineWidth = lowerW;
      ctx.beginPath();
      ctx.moveTo(kx, ky);
      ctx.lineTo(fx, fy);
      ctx.stroke();

      // Hoof
      const hoofDx = Math.sin(a2) * 3.2;
      const hoofDy = Math.cos(a2) * 3.2;
      ctx.strokeStyle = hoofColor;
      ctx.lineWidth = lowerW + 0.6;
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + hoofDx, fy + hoofDy);
      ctx.stroke();

      return { x: fx + hoofDx, y: fy + hoofDy };
    }

    /**
     * Draw a lifelike articulated galloping reindeer
     * Returns attachment coordinates for reins, collar, and front hoof (for frost mist)
     */
    function drawReindeer(cx, cy, deerScale, phase, isRudolph) {
      // Smooth gallop cycle kinematics
      const stride = simTime * 7.6 + phase;
      const bobY = Math.sin(stride) * 4.4;
      const bodyPitch = Math.cos(stride) * 0.085;

      // Front leg pair (near & far slightly offset in phase for realistic gallop)
      const fNearCycle = Math.sin(stride);
      const fFarCycle = Math.sin(stride - 0.52);

      // Front upper arm swings from forward (+1.02) to under-chest (-0.28)
      // Knee bends naturally backward (a2 always <= a1)
      const fNearA1 = 0.36 + fNearCycle * 0.68;
      const fNearA2 = fNearA1 - (0.72 - fNearCycle * 0.48);
      const fFarA1 = 0.36 + fFarCycle * 0.68;
      const fFarA2 = fFarA1 - (0.72 - fFarCycle * 0.48);

      // Hind leg pair (counter-phase to front legs: gather under belly then power-kick backward)
      const hNearCycle = Math.sin(stride + Math.PI * 0.92);
      const hFarCycle = Math.sin(stride + Math.PI * 0.92 - 0.48);

      const hNearA1 = -0.22 + hNearCycle * 0.68;
      const hNearA2 = hNearA1 - (0.35 - hNearCycle * 0.55);
      const hFarA1 = -0.22 + hFarCycle * 0.68;
      const hFarA2 = hFarA1 - (0.35 - hFarCycle * 0.55);

      ctx.save();
      ctx.translate(cx, cy + bobY);
      ctx.scale(deerScale, deerScale);
      ctx.rotate(bodyPitch);

      // Color palette with warm chestnut depth
      const farLegCol = isRudolph ? "#5c280a" : "#4e2209";
      const nearLegCol = isRudolph ? "#8c3d0f" : "#7c340d";
      const hoofCol = "#1c1917";

      // 1. Far-side legs (behind torso)
      drawDeerLeg(-16, 4, 15, hFarA1, 14.5, hFarA2, 4.4, 2.7, farLegCol, hoofCol);
      drawDeerLeg(15, 4, 14.5, fFarA1, 14, fFarA2, 4.0, 2.5, farLegCol, hoofCol);

      // 2. Fluffy white tail (bobs gently)
      ctx.save();
      ctx.translate(-22, -3);
      ctx.rotate(-0.35 + Math.sin(stride + 0.5) * 0.14);
      ctx.fillStyle = "#fef3c7";
      ctx.beginPath();
      ctx.ellipse(-3, -1, 5.2, 2.6, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 3. Sculpted reindeer torso & arched muscular neck
      const bodyGrad = ctx.createLinearGradient(-24, -22, 28, 12);
      if (isRudolph) {
        bodyGrad.addColorStop(0, "#c2621a");
        bodyGrad.addColorStop(0.5, "#9a4110");
        bodyGrad.addColorStop(1, "#6c2c0a");
      } else {
        bodyGrad.addColorStop(0, "#b45718");
        bodyGrad.addColorStop(0.55, "#8b3b0e");
        bodyGrad.addColorStop(1, "#622709");
      }

      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      // Rump & back
      ctx.moveTo(-22, -2);
      ctx.bezierCurveTo(-20, -11, -5, -10, 9, -8);
      // Sweeping muscular neck up to head
      ctx.bezierCurveTo(15, -12, 18, -22, 22, -28);
      // Forehead & snout
      ctx.bezierCurveTo(25, -31, 31, -30, 36, -26);
      ctx.bezierCurveTo(38.5, -24.5, 38.2, -21, 35, -20.5);
      // Jaw & throat
      ctx.lineTo(27.5, -20.5);
      ctx.bezierCurveTo(25.5, -14, 25, -6, 22, 2);
      // Chest, slender belly & flank
      ctx.bezierCurveTo(18, 9, 6, 10, -4, 8.5);
      ctx.bezierCurveTo(-14, 9.5, -23, 6, -22, -2);
      ctx.closePath();
      ctx.fill();

      // Subtle warm highlight along back & neck
      ctx.strokeStyle = "rgba(254, 215, 170, 0.28)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-18, -5);
      ctx.quadraticCurveTo(0, -9, 14, -12);
      ctx.stroke();

      // Cream chest ruff & underbelly fur
      ctx.fillStyle = "rgba(254, 243, 199, 0.78)";
      ctx.beginPath();
      ctx.moveTo(22.5, -16);
      ctx.quadraticCurveTo(26.5, -6, 21.5, 2.5);
      ctx.quadraticCurveTo(17, 1, 18.5, -9);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-12, 7.2);
      ctx.quadraticCurveTo(2, 9.5, 14, 6.2);
      ctx.quadraticCurveTo(2, 6.5, -12, 7.2);
      ctx.fill();

      // Ear
      ctx.fillStyle = "#7c340d";
      ctx.beginPath();
      ctx.ellipse(21.5, -29.5, 4.2, 1.8, -0.55, 0, Math.PI * 2);
      ctx.fill();

      // 4. Branching Antlers (with subtle depth tint)
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      // Far antler
      ctx.strokeStyle = "#3b1506";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(23.5, -29.5);
      ctx.quadraticCurveTo(21, -38, 17, -43);
      ctx.moveTo(21, -36);
      ctx.lineTo(25, -40);
      ctx.moveTo(19, -40);
      ctx.lineTo(14.5, -41.5);
      ctx.stroke();

      // Near antler
      ctx.strokeStyle = "#5c240c";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(25.5, -29.5);
      ctx.quadraticCurveTo(27.5, -39, 31.5, -45);
      ctx.moveTo(27.2, -36.5);
      ctx.lineTo(33.5, -39.5);
      ctx.moveTo(29.2, -41);
      ctx.lineTo(26.2, -45.5);
      ctx.moveTo(26.5, -34);
      ctx.lineTo(23, -36.5);
      ctx.stroke();

      // 5. Festive Crimson Saddle Blanket & Collar with Gold Jingle Bells
      // Saddle blanket
      ctx.fillStyle = "#b91c1c";
      ctx.beginPath();
      ctx.moveTo(-11, -8.5);
      ctx.quadraticCurveTo(0, -9, 9, -7.2);
      ctx.lineTo(6.5, 2.5);
      ctx.quadraticCurveTo(-2, 3.8, -9.5, 1.5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 1.3;
      ctx.stroke();

      // Crimson collar strap
      ctx.strokeStyle = "#dc2626";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(15, -13);
      ctx.lineTo(24.5, -8.5);
      ctx.stroke();

      // Golden jingle bells
      ctx.fillStyle = "#fde047";
      ctx.strokeStyle = "#a16207";
      ctx.lineWidth = 0.7;
      [
        { x: 17.5, y: -11.5 },
        { x: 21.8, y: -9.5 },
        { x: -1.5, y: 2.2 }
      ].forEach((b) => {
        ctx.beginPath();
        ctx.arc(b.x, b.y, 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      // Bridle strap around muzzle
      ctx.strokeStyle = "#eab308";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(31, -28);
      ctx.lineTo(31.5, -20.5);
      ctx.stroke();

      // Eye with tiny white catchlight
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(28.5, -26.2, 1.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(29, -26.7, 0.45, 0, Math.PI * 2);
      ctx.fill();

      // Nose (Rudolph gets multi-layered pulsing crimson-gold beacon glow!)
      if (isRudolph) {
        const glowPulse = 0.78 + 0.22 * Math.sin(simTime * 5.2);
        // Forward headlight cone in sky
        const beam = ctx.createRadialGradient(38, -24.5, 1, 52, -24.5, 26);
        beam.addColorStop(0, `rgba(248, 113, 113, ${(0.42 * glowPulse).toFixed(3)})`);
        beam.addColorStop(0.45, `rgba(251, 191, 36, ${(0.16 * glowPulse).toFixed(3)})`);
        beam.addColorStop(1, "rgba(239, 68, 68, 0)");
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.arc(46, -24.5, 26, 0, Math.PI * 2);
        ctx.fill();

        // Inner bright halo
        const halo = ctx.createRadialGradient(37.5, -24.5, 0.5, 37.5, -24.5, 10.5);
        halo.addColorStop(0, "rgba(255, 255, 255, 0.95)");
        halo.addColorStop(0.28, `rgba(239, 68, 68, ${(0.95 * glowPulse).toFixed(3)})`);
        halo.addColorStop(1, "rgba(239, 68, 68, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(37.5, -24.5, 10.5, 0, Math.PI * 2);
        ctx.fill();

        // Crisp nose core
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(37.2, -24.5, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fecaca";
        ctx.beginPath();
        ctx.arc(38, -25.3, 0.9, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = "#1c1917";
        ctx.beginPath();
        ctx.arc(36.8, -24.4, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // 6. Near-side legs (drawn over torso for 3D depth)
      drawDeerLeg(-14, 4.5, 15.5, hNearA1, 14.5, hNearA2, 4.8, 2.9, nearLegCol, hoofCol);
      const frontHoof = drawDeerLeg(16.5, 4.5, 15, fNearA1, 14.5, fNearA2, 4.4, 2.7, nearLegCol, hoofCol);

      ctx.restore();

      // Return key rig-space attachment points
      return {
        bridle: {
          x: cx + 30.5 * deerScale,
          y: cy + bobY - 22.5 * deerScale
        },
        collar: {
          x: cx + 19.5 * deerScale,
          y: cy + bobY - 9.5 * deerScale
        },
        hoof: {
          x: cx + frontHoof.x * deerScale,
          y: cy + bobY + frontHoof.y * deerScale
        },
        nose: {
          x: cx + 37.5 * deerScale,
          y: cy + bobY - 24.5 * deerScale
        }
      };
    }

    /**
     * Draw ornate Victorian sleigh, gift sack, and live animated Santa Claus
     */
    function drawSantaAndSleigh() {
      const sleighBob = Math.sin(simTime * 3.8) * 1.6;
      const reinPump = Math.sin(simTime * 7.6) * 2.1;
      const waveCycle = Math.sin(simTime * 4.4);
      const hatFlutter = Math.sin(simTime * 8.2) * 3.2;

      ctx.save();
      ctx.translate(0, sleighBob);

      // 1. Overflowing Gift Sack & Wrapped Presents in Sleigh Back
      ctx.fillStyle = "#15803d";
      ctx.strokeStyle = "#14532d";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-64, 2);
      ctx.bezierCurveTo(-72, -16, -61, -30, -45, -28);
      ctx.bezierCurveTo(-32, -26, -24, -14, -27, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Gift Box 1 (Gold with Crimson Ribbon)
      ctx.save();
      ctx.translate(-56, -24);
      ctx.rotate(-0.22);
      ctx.fillStyle = "#facc15";
      ctx.strokeStyle = "#a16207";
      ctx.lineWidth = 1;
      ctx.fillRect(-7, -7, 14, 13);
      ctx.strokeRect(-7, -7, 14, 13);
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(-1.5, -7, 3, 13);
      ctx.fillRect(-7, -2, 14, 2.8);
      ctx.restore();

      // Gift Box 2 (Sapphire with Gold Ribbon)
      ctx.save();
      ctx.translate(-40, -21);
      ctx.rotate(0.16);
      ctx.fillStyle = "#0284c7";
      ctx.strokeStyle = "#0369a1";
      ctx.lineWidth = 1;
      ctx.fillRect(-6.5, -6.5, 13, 12);
      ctx.strokeRect(-6.5, -6.5, 13, 12);
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(-1.4, -6.5, 2.8, 12);
      ctx.fillRect(-6.5, -1.5, 13, 2.6);
      ctx.restore();

      // 2. Animated Santa Claus Seated
      // Back waving arm (cheerfully waving as he flies!)
      ctx.save();
      ctx.translate(-14, -15);
      ctx.rotate(-0.95 + waveCycle * 0.28);
      ctx.strokeStyle = "#b91c1c";
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -16);
      ctx.stroke();
      // White cuff
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 7.6;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(0, -16.5);
      ctx.stroke();
      // Gloved waving hand
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.arc(0, -19.5, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Santa Torso (plump crimson velvet coat)
      const coatGrad = ctx.createLinearGradient(-28, -26, 4, 6);
      coatGrad.addColorStop(0, "#ef4444");
      coatGrad.addColorStop(0.6, "#dc2626");
      coatGrad.addColorStop(1, "#991b1b");
      ctx.fillStyle = coatGrad;
      ctx.beginPath();
      ctx.moveTo(-27, 4);
      ctx.bezierCurveTo(-27, -14, -20, -23, -8, -22);
      ctx.bezierCurveTo(2, -21, 7, -11, 7, 4);
      ctx.closePath();
      ctx.fill();

      // White plush fur trim down front & black belt with gold buckle
      ctx.strokeStyle = "#f8fafc";
      ctx.lineWidth = 3.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-6, -18);
      ctx.lineTo(-4, 2);
      ctx.stroke();

      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.moveTo(-25, -4);
      ctx.lineTo(6, -4);
      ctx.stroke();

      ctx.fillStyle = "#facc15";
      ctx.strokeStyle = "#a16207";
      ctx.lineWidth = 0.8;
      ctx.fillRect(-10, -6.6, 6.5, 5.2);
      ctx.strokeRect(-10, -6.6, 6.5, 5.2);

      // Santa Head & Warm Rosy Face
      ctx.fillStyle = "#fed7aa";
      ctx.strokeStyle = "#ea580c";
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.arc(-10, -30.5, 8.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Smiling Eye & Rosy Cheek
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(-5.6, -31.8, 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(244, 63, 94, 0.52)";
      ctx.beginPath();
      ctx.arc(-5.2, -28.8, 2.0, 0, Math.PI * 2);
      ctx.fill();

      // Fluffy White Beard & Mustache
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(-17.5, -28.5);
      ctx.bezierCurveTo(-18, -19, -9, -14.5, -3.5, -18.5);
      ctx.bezierCurveTo(0.5, -21, 0, -26.5, -2.5, -29);
      ctx.bezierCurveTo(-6, -26.5, -12.5, -26.5, -17.5, -28.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Wind-blown Santa Hat & Fluttering Pom-Pom
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.moveTo(-19.5, -34.5);
      ctx.bezierCurveTo(-19, -46, -8, -48, -2, -41.5);
      ctx.bezierCurveTo(-4, -38.5, -2, -36, -1.5, -34.5);
      ctx.closePath();
      ctx.fill();

      // Trailing wind-blown hat tip
      const pomX = -32;
      const pomY = -36 + hatFlutter;
      ctx.strokeStyle = "#dc2626";
      ctx.lineWidth = 5.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-17.5, -40.5);
      ctx.quadraticCurveTo(-25, -42 + hatFlutter * 0.4, pomX, pomY);
      ctx.stroke();

      // White hat pom-pom
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.arc(pomX - 1, pomY, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // White fur hat brim
      ctx.fillStyle = "#ffffff";
      drawRoundedRect(-20.5, -37.2, 20.5, 4.6, 2.3);
      ctx.fill();
      ctx.stroke();

      // Forward arm holding the golden reins
      const handX = 18;
      const handY = -15 + reinPump;
      ctx.strokeStyle = "#dc2626";
      ctx.lineWidth = 6.8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-4, -12);
      ctx.quadraticCurveTo(7, -11, handX, handY);
      ctx.stroke();

      // White cuff & black leather glove
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 7.4;
      ctx.beginPath();
      ctx.moveTo(handX - 4.2, handY + 0.6);
      ctx.lineTo(handX - 1.5, handY + 0.2);
      ctx.stroke();

      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(handX + 1.2, handY, 3.6, 0, Math.PI * 2);
      ctx.fill();

      // 3. Ornate Crimson & Gold Victorian Sleigh Hull
      const sleighGrad = ctx.createLinearGradient(-72, -16, 36, 22);
      sleighGrad.addColorStop(0, "#ef4444");
      sleighGrad.addColorStop(0.45, "#b91c1c");
      sleighGrad.addColorStop(1, "#7f1d1d");

      ctx.fillStyle = sleighGrad;
      ctx.strokeStyle = "#450a0a";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-73, -11);
      ctx.bezierCurveTo(-70, 7, -58, 19, -40, 20);
      ctx.lineTo(18, 20);
      ctx.bezierCurveTo(31, 20, 39, 10, 36, -3);
      ctx.bezierCurveTo(34, -9, 26, -9, 23, -4);
      ctx.bezierCurveTo(19, 2, 12, 3, 2, 3);
      ctx.lineTo(-37, 3);
      ctx.bezierCurveTo(-49, 3, -57, -6, -61, -14);
      ctx.bezierCurveTo(-65, -16, -72, -15, -73, -11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glossy specular highlight on sleigh side
      ctx.strokeStyle = "rgba(255, 255, 255, 0.24)";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-54, 9);
      ctx.quadraticCurveTo(-12, 13, 22, 8);
      ctx.stroke();

      // Sweeping Golden Upper Rail & Scroll Trim
      const goldGrad = ctx.createLinearGradient(-72, -14, 48, 32);
      goldGrad.addColorStop(0, "#fef08a");
      goldGrad.addColorStop(0.5, "#eab308");
      goldGrad.addColorStop(1, "#a16207");

      ctx.strokeStyle = goldGrad;
      ctx.lineWidth = 3.0;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-70, -13);
      ctx.bezierCurveTo(-60, -10, -53, 2, -37, 2);
      ctx.lineTo(4, 2);
      ctx.bezierCurveTo(15, 2, 22, 0, 26, -6);
      ctx.bezierCurveTo(30, -10, 36, -8, 36, -2);
      ctx.stroke();

      // Gold decorative filigree scroll & star emblem on sleigh panel
      drawFourPointStar(-14, 11.5, 5.2, 0, "#fde047");
      ctx.strokeStyle = "rgba(253, 224, 71, 0.72)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-46, 12);
      ctx.bezierCurveTo(-36, 7, -28, 16, -21, 12);
      ctx.moveTo(-7, 12);
      ctx.bezierCurveTo(2, 7, 10, 16, 19, 11);
      ctx.stroke();

      // Golden Sleigh Runner Struts & Curled Runner Blade
      ctx.strokeStyle = goldGrad;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-44, 20);
      ctx.lineTo(-47, 30);
      ctx.moveTo(10, 20);
      ctx.lineTo(13, 30);
      ctx.stroke();

      // Runner blade with classic upward Victorian curl
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.moveTo(-66, 30.5);
      ctx.lineTo(31, 30.5);
      ctx.bezierCurveTo(42, 30.5, 48, 24, 47, 17);
      ctx.bezierCurveTo(46.5, 13, 41.5, 12, 39.5, 15.5);
      ctx.stroke();

      ctx.restore();

      return {
        hand: { x: handX + 1.2, y: handY + sleighBob },
        prow: { x: 35, y: 2 + sleighBob },
        bannerTopAnchor: { x: -69, y: -9 + sleighBob },
        bannerBotAnchor: { x: -64, y: 7 + sleighBob },
        runnerRear: { x: -65, y: 30.5 + sleighBob },
        runnerMid: { x: -16, y: 30.5 + sleighBob }
      };
    }

    /**
     * Draw real cloth-wave physics crimson-and-gold silk "Merry Christmas!" banner
     */
    function drawFlowingBanner(topAnchor, botAnchor) {
      const startX = -102; // Front pole attached behind sleigh
      const bannerLen = 194;
      const halfH = 19;
      const baseY = -2;
      const segs = width < 768 ? 12 : 24;

      function waveOffset(u) {
        // Anchored gently at u=0 (sleigh end), rippling smoothly toward u=1 (free swallowtail end)
        const amp = 1.6 + u * 5.2;
        return Math.sin(u * 5.4 - simTime * 5.2) * amp;
      }

      // 1. Twin golden tow cords connecting sleigh to vertical brass banner bar
      const poleY = baseY + waveOffset(0);
      ctx.strokeStyle = "#eab308";
      ctx.lineWidth = 1.7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(topAnchor.x, topAnchor.y);
      ctx.quadraticCurveTo((topAnchor.x + startX) * 0.5, topAnchor.y + 1, startX, poleY - halfH + 4);
      ctx.moveTo(botAnchor.x, botAnchor.y);
      ctx.quadraticCurveTo((botAnchor.x + startX) * 0.5, botAnchor.y + 1, startX, poleY + halfH - 4);
      ctx.stroke();

      // Precompute top & bottom cloth points
      const topPts = [];
      const botPts = [];
      for (let i = 0; i <= segs; i++) {
        const u = i / segs; // 0 = right (front near sleigh), 1 = left (tail)
        const x = startX - u * bannerLen;
        const wy = baseY + waveOffset(u);
        topPts.push({ x, y: wy - halfH });
        botPts.push({ x, y: wy + halfH });
      }

      // Tail swallowtail notch
      const notchX = startX - bannerLen + 15;
      const notchY = baseY + waveOffset(1) * 0.96;

      // 2. Main crimson silk ribbon fill
      const silkGrad = ctx.createLinearGradient(startX - bannerLen, baseY - halfH, startX, baseY + halfH);
      silkGrad.addColorStop(0, "#991b1b");
      silkGrad.addColorStop(0.35, "#dc2626");
      silkGrad.addColorStop(0.7, "#b91c1c");
      silkGrad.addColorStop(1, "#991b1b");

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(topPts[0].x, topPts[0].y);
      for (let i = 1; i <= segs; i++) ctx.lineTo(topPts[i].x, topPts[i].y);
      ctx.lineTo(notchX, notchY);
      for (let i = segs; i >= 0; i--) ctx.lineTo(botPts[i].x, botPts[i].y);
      ctx.closePath();

      ctx.fillStyle = silkGrad;
      ctx.fill();

      // 3. Dynamic cloth shading creases moving with the wave (gives realistic silk look!)
      ctx.save();
      ctx.clip();
      for (let i = 0; i < segs; i++) {
        const uMid = (i + 0.5) / segs;
        const slope = Math.cos(uMid * 5.4 - simTime * 5.2);
        const shadeAlpha = Math.abs(slope) * 0.16;
        ctx.fillStyle = slope > 0
          ? `rgba(255, 255, 255, ${shadeAlpha.toFixed(3)})`
          : `rgba(69, 10, 10, ${(shadeAlpha * 1.25).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(topPts[i].x, topPts[i].y - 2);
        ctx.lineTo(topPts[i + 1].x, topPts[i + 1].y - 2);
        ctx.lineTo(botPts[i + 1].x, botPts[i + 1].y + 2);
        ctx.lineTo(botPts[i].x, botPts[i].y + 2);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 4. Outer gold ribbon border & inner stitched gold trim
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 2.2;
      ctx.lineJoin = "round";
      ctx.stroke();

      ctx.strokeStyle = "rgba(254, 240, 138, 0.75)";
      ctx.lineWidth = 0.9;
      ctx.setLineDash([3.5, 2.5]);
      ctx.beginPath();
      ctx.moveTo(topPts[1].x, topPts[1].y + 4.2);
      for (let i = 2; i < segs; i++) ctx.lineTo(topPts[i].x, topPts[i].y + 4.2);
      ctx.moveTo(botPts[1].x, botPts[1].y - 4.2);
      for (let i = 2; i < segs; i++) ctx.lineTo(botPts[i].x, botPts[i].y - 4.2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Vertical brass front spreader rod
      ctx.fillStyle = "#facc15";
      ctx.strokeStyle = "#a16207";
      ctx.lineWidth = 0.9;
      drawRoundedRect(startX - 2.5, poleY - halfH - 3, 5, halfH * 2 + 6, 2.5);
      ctx.fill();
      ctx.stroke();

      // 5. Crisp "Merry Christmas!" text rippling character-by-character along the silk wave
      const message = BANNER_MSG;
      ctx.font = BANNER_FONT;
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";

      if (!cachedCharWidths) {
        cachedCharWidths = [];
        cachedTotalTextWidth = 0;
        for (let i = 0; i < message.length; i++) {
          const w = ctx.measureText(message[i]).width;
          cachedCharWidths.push(w);
          cachedTotalTextWidth += w;
        }
      }

      const totalTextWidth = cachedTotalTextWidth;
      const textCenterX = startX - bannerLen * 0.47;
      let cursorX = textCenterX - totalTextWidth * 0.5;

      // Flanking little gold stars
      const leftStarU = Math.min(0.9, Math.max(0.05, (startX - (cursorX - 11)) / bannerLen));
      const rightStarU = Math.min(0.9, Math.max(0.05, (startX - (cursorX + totalTextWidth + 11)) / bannerLen));
      drawFourPointStar(cursorX - 11, baseY + waveOffset(leftStarU), 4.2, 0, "#fef08a");
      drawFourPointStar(cursorX + totalTextWidth + 11, baseY + waveOffset(rightStarU), 4.2, 0, "#fef08a");

      for (let i = 0; i < message.length; i++) {
        const ch = message[i];
        const chW = cachedCharWidths[i];
        const charCenterX = cursorX + chW * 0.5;
        const u = Math.min(0.98, Math.max(0.02, (startX - charCenterX) / bannerLen));
        const charY = baseY + waveOffset(u) + 0.5;
        // Subtle wave tilt per character (right-side-up along +x direction)
        const du = 0.015;
        const dy = waveOffset(Math.max(0, u - du)) - waveOffset(Math.min(1, u + du));
        const dx = du * 2 * bannerLen;
        const tilt = Math.max(-0.16, Math.min(0.16, Math.atan2(dy, dx) * 0.65));

        ctx.save();
        ctx.translate(charCenterX, charY);
        ctx.rotate(tilt);
        // Subtle dark crimson text shadow for high legibility
        ctx.fillStyle = "rgba(69, 10, 10, 0.72)";
        ctx.fillText(ch, 0.8, 1.1);
        ctx.fillStyle = "#ffffff";
        ctx.fillText(ch, 0, 0);
        ctx.restore();

        cursorX += chW;
      }

      ctx.restore();

      return {
        tailTop: topPts[segs],
        tailBot: botPts[segs]
      };
    }

    /**
     * Draw flowing golden reins & harness traces connecting sleigh to all 3 reindeer
     */
    function drawReinsAndTraces(sleighPts, deers) {
      // Main golden control reins from Santa's hand through each deer's bridle
      ctx.strokeStyle = "rgba(250, 204, 21, 0.92)";
      ctx.lineWidth = 1.45;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sleighPts.hand.x, sleighPts.hand.y);
      let prev = sleighPts.hand;
      for (let i = 0; i < deers.length; i++) {
        const target = deers[i].bridle;
        const midX = (prev.x + target.x) * 0.5;
        const sag = 6 + Math.sin(simTime * 7.6 + i) * 1.6;
        ctx.quadraticCurveTo(midX, Math.max(prev.y, target.y) + sag, target.x, target.y);
        prev = target;
      }
      ctx.stroke();

      // Lower gold harness traces from sleigh prow to each reindeer collar
      ctx.strokeStyle = "rgba(217, 119, 6, 0.82)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(sleighPts.prow.x, sleighPts.prow.y);
      prev = sleighPts.prow;
      for (let i = 0; i < deers.length; i++) {
        const target = deers[i].collar;
        const midX = (prev.x + target.x) * 0.5;
        ctx.quadraticCurveTo(midX, (prev.y + target.y) * 0.5 + 4.5, target.x, target.y);
        prev = target;
      }
      ctx.stroke();
    }

    function computeFlightPose(progress) {
      const scale = getRigScale();
      const startX = -350 * scale;
      const endX = width + 360 * scale;
      const x = startX + (endX - startX) * progress;

      const baseY = getBaseAltitude();
      const arcLift = (width < 640 ? 7 : 24) * Math.sin(progress * Math.PI);
      const wave = (width < 640 ? 3 : 7) * Math.sin(progress * Math.PI * 3);
      const y = baseY - arcLift + wave;

      // Smooth analytical derivative for natural flight pitch
      const dx = endX - startX;
      const dy =
        -(width < 640 ? 7 : 24) * Math.PI * Math.cos(progress * Math.PI) +
        (width < 640 ? 3 : 7) * Math.PI * 3 * Math.cos(progress * Math.PI * 3);
      const angle = Math.max(-0.075, Math.min(0.075, Math.atan2(dy, dx)));

      // Soft entrance/exit edge fade
      let alpha = 1;
      if (progress < 0.05) alpha = progress / 0.05;
      else if (progress > 0.94) alpha = (1 - progress) / 0.06;

      return { x, y, angle, scale, alpha: Math.max(0, Math.min(1, alpha)) };
    }

    function scheduleNextPass(delaySec) {
      if (wakeTimer) clearTimeout(wakeTimer);
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      ctx.clearRect(0, 0, width, height);
      wakeTimer = setTimeout(() => {
        wakeTimer = null;
        if (!isTabVisible) return;
        state = "flying";
        stateTimer = 0;
        lastTimestamp = 0;
        rafId = requestAnimationFrame(frame);
      }, Math.max(50, Math.round(delaySec * 1000)));
    }

    function frame(timestamp) {
      if (!isTabVisible) return;
      if (isMobileScrolling) {
        rafId = requestAnimationFrame(frame);
        return;
      }
      // Smooth 30fps cap on mobile (< 768px) to cut mobile GPU fillrate in half
      if (width < 768 && lastTimestamp && timestamp - lastTimestamp < 31) {
        rafId = requestAnimationFrame(frame);
        return;
      }
      if (!lastTimestamp) lastTimestamp = timestamp;
      const dt = Math.min(0.06, Math.max(0.001, (timestamp - lastTimestamp) / 1000));
      lastTimestamp = timestamp;
      simTime += dt;

      ctx.clearRect(0, 0, width, height);

      // Update & draw trailing stardust particles first (behind sleigh)
      updateParticles(dt);
      drawParticles();

      stateTimer += dt;

      if (state === "waiting") {
        const waitGoal = passCount === 0 ? initialDelay : PAUSE_BETWEEN_PASSES_SEC;
        if (particles.length === 0) {
          // Zero-CPU idle sleep until the next scheduled pass
          scheduleNextPass(Math.max(0.05, waitGoal - stateTimer));
          return;
        }
        if (stateTimer >= waitGoal) {
          state = "flying";
          stateTimer = 0;
        }
      } else if (state === "flying") {
        const duration = getPassDuration();
        const progress = stateTimer / duration;

        if (progress >= 1) {
          state = "waiting";
          stateTimer = 0;
          passCount++;
        } else {
          const pose = computeFlightPose(progress);

          ctx.save();
          ctx.globalAlpha = pose.alpha;
          ctx.translate(pose.x, pose.y);
          ctx.rotate(pose.angle);
          ctx.scale(pose.scale, pose.scale);

          // Draw articulated 3-reindeer team (staggered graceful sky formation)
          const deer1 = drawReindeer(106, -1, 0.93, 0.0, false);
          const deer2 = drawReindeer(186, -8, 0.97, 1.35, false);
          const deer3 = drawReindeer(268, -14, 1.03, 2.55, true);

          // Draw Santa & Sleigh
          const sleighPts = drawSantaAndSleigh();

          // Draw dynamic golden reins & harness traces
          drawReinsAndTraces(sleighPts, [deer1, deer2, deer3]);

          // Draw real cloth-wave "Merry Christmas!" banner
          const bannerPts = drawFlowingBanner(sleighPts.bannerTopAnchor, sleighPts.bannerBotAnchor);

          ctx.restore();

          // Emit live magic stardust & frost mist particles into world space
          particleEmitAccum += dt;
          const emitInterval = width < 640 ? 0.065 : 0.04;
          if (particleEmitAccum >= emitInterval && pose.alpha > 0.35) {
            particleEmitAccum = 0;

            // Golden stardust from sleigh runners
            const runnerW = rigToWorld(pose.x, pose.y, pose.angle, pose.scale, sleighPts.runnerRear.x, sleighPts.runnerRear.y);
            spawnParticle(runnerW.x, runnerW.y, Math.random() < 0.45 ? "star" : "gold", pose.scale);

            // Twinkle from banner swallowtail
            const tailSrc = Math.random() < 0.5 ? bannerPts.tailTop : bannerPts.tailBot;
            const tailW = rigToWorld(pose.x, pose.y, pose.angle, pose.scale, tailSrc.x, tailSrc.y);
            spawnParticle(tailW.x, tailW.y, Math.random() < 0.5 ? "star" : "gold", pose.scale);

            // Subtle icy mist from reindeer hooves
            if (Math.random() < 0.65) {
              const pickDeer = Math.random() < 0.5 ? deer3 : deer2;
              const hoofW = rigToWorld(pose.x, pose.y, pose.angle, pose.scale, pickDeer.hoof.x, pickDeer.hoof.y);
              spawnParticle(hoofW.x, hoofW.y, "mist", pose.scale);
            }

            // Occasional ruby sparkle behind Rudolph's glowing nose
            if (Math.random() < 0.3) {
              const noseW = rigToWorld(pose.x, pose.y, pose.angle, pose.scale, deer3.nose.x, deer3.nose.y);
              spawnParticle(noseW.x, noseW.y, "ruby", pose.scale);
            }
          }
        }
      }

      rafId = requestAnimationFrame(frame);
    }

    let lastW = window.innerWidth;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (Math.abs(window.innerWidth - lastW) > 6 || window.innerWidth >= 640) {
          lastW = window.innerWidth;
          resize();
        }
      }, 180);
    }, { passive: true });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        isTabVisible = false;
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        if (wakeTimer) {
          clearTimeout(wakeTimer);
          wakeTimer = null;
        }
      } else {
        isTabVisible = true;
        lastTimestamp = 0;
        if (state === "waiting" && particles.length === 0) {
          scheduleNextPass(0.6);
        } else if (!rafId) {
          rafId = requestAnimationFrame(frame);
        }
      }
    });

    resize();
    scheduleNextPass(initialDelay);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initLiveSantaFlight);
  } else {
    initLiveSantaFlight();
  }
})();
