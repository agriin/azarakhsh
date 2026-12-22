(() => {
    "use strict";

    if (!window.THREE) {
        console.error("AZARAKHSH: Three.js is not loaded.");
        return;
    }

    const THREE = window.THREE;
    const PI = Math.PI;

    const C = {
        cyan: 0x00eaff,
        blue: 0x2455ff,
        purple: 0x8b35ff,
        pink: 0xff27d5,
        gold: 0xffbd45,
        white: 0xffffff,
        dark: 0x080c18,
        steel: 0x27354b,
        red: 0xff2a4b,
        darkRed: 0x5a0b16,
        silver: 0xd8e2ed
    };

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const clock = new THREE.Clock();
    const instances = [];

    const metal = (color, roughness = 0.25, metalness = 0.9) =>
        new THREE.MeshStandardMaterial({ color, roughness, metalness });

    const emissive = (color, intensity = 0.6) =>
        new THREE.MeshStandardMaterial({
            color,
            emissive: color,
            emissiveIntensity: intensity,
            roughness: 0.2,
            metalness: 0.4
        });

    const neon = (color, opacity = 0.9) =>
        new THREE.MeshBasicMaterial({
            color,
            transparent: true,
            opacity,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

    const box = (w, h, d, mat) =>
        new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);

    const ball = (r, mat, det = 32) =>
        new THREE.Mesh(new THREE.SphereGeometry(r, det, det), mat);

    const roundedPanel = (w, h, depth, radius, material) => {
        const shape = new THREE.Shape();
        const hw = w / 2;
        const hh = h / 2;
        shape.moveTo(-hw + radius, -hh);
        shape.lineTo(hw - radius, -hh);
        shape.quadraticCurveTo(hw, -hh, hw, -hh + radius);
        shape.lineTo(hw, hh - radius);
        shape.quadraticCurveTo(hw, hh, hw - radius, hh);
        shape.lineTo(-hw + radius, hh);
        shape.quadraticCurveTo(-hw, hh, -hw, hh - radius);
        shape.lineTo(-hw, -hh + radius);
        shape.quadraticCurveTo(-hw, -hh, -hw + radius, -hh);

        const geom = new THREE.ExtrudeGeometry(shape, {
            depth,
            bevelEnabled: true,
            bevelSegments: 4,
            steps: 1,
            bevelSize: 0.035,
            bevelThickness: 0.035
        });
        geom.center();
        return new THREE.Mesh(geom, material);
    };

    const addParticles = (group, count = 50, color = C.cyan, spread = 4.5) => {
        const geom = new THREE.BufferGeometry();
        const pos = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
            pos[i * 3] = (Math.random() - 0.5) * spread;
            pos[i * 3 + 1] = (Math.random() - 0.5) * spread;
            pos[i * 3 + 2] = (Math.random() - 0.5) * spread;
        }
        geom.setAttribute("position", new THREE.BufferAttribute(pos, 3));
        const mat = new THREE.PointsMaterial({
            color,
            size: 0.035,
            transparent: true,
            opacity: 0.65,
            blending: THREE.AdditiveBlending
        });
        const pts = new THREE.Points(geom, mat);
        group.add(pts);
        return pts;
    };

    const createBitcoinTexture = () => {
        const canvas = document.createElement("canvas");
        canvas.width = 1024;
        canvas.height = 1024;
        const ctx = canvas.getContext("2d");

        ctx.fillStyle = "#ffb703";
        ctx.fillRect(0, 0, 1024, 1024);

        const grad = ctx.createRadialGradient(512, 512, 50, 512, 512, 500);
        grad.addColorStop(0, "#ffe8a3");
        grad.addColorStop(0.35, "#d49200");
        grad.addColorStop(0.7, "#ffc338");
        grad.addColorStop(1, "#8a5800");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(512, 512, 490, 0, PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#fff2b2";
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.arc(512, 512, 450, 0, PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "#5a3a00";
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(512, 512, 410, 0, PI * 2);
        ctx.stroke();

        for (let i = 0; i < 28; i++) {
            const angle = (i / 28) * PI * 2;
            const x1 = 512 + Math.cos(angle) * 330;
            const y1 = 512 + Math.sin(angle) * 330;
            const x2 = 512 + Math.cos(angle) * 410;
            const y2 = 512 + Math.sin(angle) * 410;
            ctx.strokeStyle = "rgba(0, 234, 255, 0.85)";
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();

            ctx.fillStyle = "#00eaff";
            ctx.beginPath();
            ctx.arc(x1, y1, 5, 0, PI * 2);
            ctx.fill();
        }

               ctx.fillStyle = "#ffffff";
        ctx.shadowColor = "#502800";
        ctx.shadowBlur = 35;
        ctx.font = "900 480px 'Segoe UI', Arial, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("₿", 512, 532);

        const tex = new THREE.CanvasTexture(canvas);
        tex.anisotropy = 8;
        return tex;
    };

    const chapter1 = (root) => {
        const btcTexture = createBitcoinTexture();
        const faceMat = new THREE.MeshStandardMaterial({
            map: btcTexture,
            bumpMap: btcTexture,
            metalness: 0.92,
            roughness: 0.18,
            bumpScale: 0.05
        });
        const edgeMat = new THREE.MeshStandardMaterial({
            color: 0xffb703,
            metalness: 0.95,
            roughness: 0.22,
            emissive: 0x472800,
            emissiveIntensity: 0.3
        });

        const coinGeom = new THREE.CylinderGeometry(1.85, 1.85, 0.32, 96);
        const coin = new THREE.Mesh(coinGeom, [edgeMat, faceMat, faceMat]);
        coin.rotation.x = PI / 2;
        root.add(coin);

        const outerRimGeom = new THREE.TorusGeometry(1.85, 0.08, 16, 96);
        const rimMat = metal(0xffd166, 0.15, 0.98);
        const rim = new THREE.Mesh(outerRimGeom, rimMat);
        root.add(rim);

        const teethGroup = new THREE.Group();
        const toothGeom = new THREE.BoxGeometry(0.04, 0.33, 0.12);
        const toothMat = metal(0xffd166, 0.2, 0.95);
        for (let i = 0; i < 72; i++) {
            const angle = (i / 72) * PI * 2;
            const tooth = new THREE.Mesh(toothGeom, toothMat);
            tooth.position.set(Math.cos(angle) * 1.86, Math.sin(angle) * 1.86, 0);
            tooth.rotation.z = angle;
            teethGroup.add(tooth);
        }
        root.add(teethGroup);
        addParticles(root, 40, C.gold, 5);

        return (t) => {
            root.rotation.y = t * 0.7;
            root.rotation.x = Math.sin(t * 0.4) * 0.12;
        };
    };

    const chapter2 = (root) => {
        const bodyMat = metal(0x131926, 0.3, 0.85);
        const screenMat = metal(0x050a12, 0.15, 0.95);
        const accentMat = emissive(C.cyan, 0.9);
        const goldPinMat = metal(C.gold, 0.2, 0.9);

        const walletBody = roundedPanel(2.4, 3.8, 0.38, 0.25, bodyMat);
        root.add(walletBody);

        const screen = roundedPanel(1.9, 1.6, 0.05, 0.1, screenMat);
        screen.position.set(0, 0.65, 0.21);
        root.add(screen);

        const led = box(1.6, 0.04, 0.02, accentMat);
        led.position.set(0, -0.1, 0.23);
        root.add(led);

        const chip = box(0.9, 0.9, 0.04, goldPinMat);
        chip.position.set(0, -0.9, 0.21);
        root.add(chip);

        for (let i = 0; i < 4; i++) {
            const pinH = box(0.8, 0.04, 0.02, metal(0x27354b, 0.3, 0.7));
            pinH.position.set(0, -0.7 + i * -0.13, 0.235);
            root.add(pinH);
        }

        const border = roundedPanel(2.46, 3.86, 0.04, 0.26, neon(C.blue, 0.6));
        border.position.z = -0.05;
        root.add(border);
        addParticles(root, 35, C.cyan, 4.5);

        return (t) => {
            root.rotation.y = Math.sin(t * 0.6) * 0.45;
            root.rotation.x = Math.cos(t * 0.5) * 0.18;
            accentMat.emissiveIntensity = 0.6 + Math.sin(t * 3) * 0.35;
        };
    };

    const chapter3 = (root) => {
        const lockGroup = new THREE.Group();
        root.add(lockGroup);

        const bodyMat = metal(0x172133, 0.22, 0.88);
        const goldMat = metal(C.gold, 0.2, 0.95);
        const shackleMat = metal(0xd0d8e5, 0.18, 0.96);
        const glowMat = emissive(C.cyan, 0.85);

        const body = roundedPanel(2.0, 1.7, 0.5, 0.25, bodyMat);
        body.position.y = -0.2;
        lockGroup.add(body);

        const coreHole = box(0.12, 0.5, 0.52, metal(0x020408, 0.1, 0.1));
        coreHole.position.set(0, -0.25, 0);
        lockGroup.add(coreHole);

        const coreRim = roundedPanel(0.7, 0.9, 0.04, 0.1, glowMat);
        coreRim.position.set(0, -0.2, 0.26);
        lockGroup.add(coreRim);

        const shackleGeom = new THREE.TorusGeometry(0.75, 0.14, 20, 48, PI);
        const shackleMesh = new THREE.Mesh(shackleGeom, shackleMat);
        shackleMesh.position.set(0, 0.65, 0);

        const shackleLegL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.6, 24), shackleMat);
        shackleLegL.position.set(-0.75, 0.35, 0);
        const shackleLegR = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.6, 24), shackleMat);
        shackleLegR.position.set(0.75, 0.35, 0);

        const shackleGroup = new THREE.Group();
        shackleGroup.add(shackleMesh);
        shackleGroup.add(shackleLegL);
        shackleGroup.add(shackleLegR);
        lockGroup.add(shackleGroup);

        const keyGroup = new THREE.Group();
        root.add(keyGroup);

        const keyHeadGeom = new THREE.TorusGeometry(0.38, 0.08, 16, 36);
        const keyHead = new THREE.Mesh(keyHeadGeom, goldMat);
        keyHead.position.set(0, -0.85, 0);
        keyGroup.add(keyHead);

        const keyStem = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.1, 20), goldMat);
        keyStem.position.set(0, -0.2, 0);
        keyGroup.add(keyStem);

        const tooth1 = box(0.24, 0.08, 0.08, goldMat);
        tooth1.position.set(0.12, 0.18, 0);
        const tooth2 = box(0.18, 0.08, 0.08, goldMat);
        tooth2.position.set(0.09, 0.02, 0);
        keyGroup.add(tooth1);
        keyGroup.add(tooth2);

        keyGroup.position.set(0, -2.4, 0);
        addParticles(root, 40, C.cyan, 4);

        return (t) => {
            const loopTime = (t * 0.75) % 6;
            let keyY = -2.4;
            let shackleOffset = 0;
            let lockTwist = 0;

            if (loopTime < 1.4) {
                const p = loopTime / 1.4;
                keyY = -2.4 + (p * 2.15);
            } else if (loopTime < 2.2) {
                keyY = -0.25;
                const p = (loopTime - 1.4) / 0.8;
                keyGroup.rotation.y = Math.sin(p * PI) * 1.57;
                shackleOffset = Math.sin(p * 1.57) * 0.45;
                lockTwist = Math.sin(p * PI) * 0.15;
            } else if (loopTime < 3.2) {
                keyY = -0.25;
                shackleOffset = 0.45;
            } else if (loopTime < 4.4) {
                const p = (loopTime - 3.2) / 1.2;
                keyY = -0.25 - (p * 2.15);
                shackleOffset = (1 - p) * 0.45;
                keyGroup.rotation.y = 0;
            } else {
                keyY = -2.4;
                shackleOffset = 0;
            }

            keyGroup.position.y = keyY;
            shackleGroup.position.y = shackleOffset;
            shackleGroup.rotation.y = (shackleOffset > 0.2) ? 0.35 : 0;
            lockGroup.rotation.y = Math.sin(t * 0.5) * 0.2 + lockTwist;
            glowMat.emissiveIntensity = (shackleOffset > 0.1) ? 1.4 : 0.6;
        };
    };

    const chapter4 = (root) => {
        const hackerGroup = new THREE.Group();
        root.add(hackerGroup);

        const whiteMat = metal(0xf4f6fa, 0.45, 0.15);
        const shadowFaceMat = metal(0x060911, 0.2, 0.2);
        const visorMat = emissive(C.red, 1.2);
        const darkBodyMat = metal(0x181e28, 0.3, 0.8);

        const hoodOuterGeom = new THREE.SphereGeometry(1.25, 32, 24, 0, PI * 2, 0, PI * 0.72);
        const hoodOuter = new THREE.Mesh(hoodOuterGeom, whiteMat);
        hoodOuter.position.set(0, 0.3, 0);
        hackerGroup.add(hoodOuter);

        const hoodInnerGeom = new THREE.SphereGeometry(1.15, 32, 24, 0, PI * 2, 0, PI * 0.68);
        const hoodInner = new THREE.Mesh(hoodInnerGeom, shadowFaceMat);
        hoodInner.position.set(0, 0.3, 0.05);
        hackerGroup.add(hoodInner);

        const shoulders = roundedPanel(2.8, 1.2, 1.2, 0.35, whiteMat);
        shoulders.position.set(0, -1.0, -0.1);
        hackerGroup.add(shoulders);

        const chest = box(1.2, 1.0, 0.3, darkBodyMat);
        chest.position.set(0, -1.1, 0.48);
        hackerGroup.add(chest);

        const eyeSlot = roundedPanel(0.85, 0.14, 0.08, 0.05, visorMat);
        eyeSlot.position.set(0, 0.38, 0.7);
        hackerGroup.add(eyeSlot);

        const codeCanvas = document.createElement("canvas");
        codeCanvas.width = 512;
        codeCanvas.height = 1024;
        const codeCtx = codeCanvas.getContext("2d");
        const codeTex = new THREE.CanvasTexture(codeCanvas);
        codeTex.wrapS = THREE.RepeatWrapping;
        codeTex.wrapT = THREE.RepeatWrapping;

        const codeGeom = new THREE.PlaneGeometry(5.2, 5.2);
        const codeMat = new THREE.MeshBasicMaterial({
            map: codeTex,
            transparent: true,
            opacity: 0.85,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide
        });
        const codePlane1 = new THREE.Mesh(codeGeom, codeMat);
        codePlane1.position.set(0, 0, -1.2);
        root.add(codePlane1);

        const codePlane2 = new THREE.Mesh(codeGeom, codeMat);
        codePlane2.position.set(0, 0, -1.8);
        codePlane2.scale.set(1.25, 1.25, 1.25);
        root.add(codePlane2);

        const glyphs = "0101101001100101AZARAKHSH_SECURITY_01_SEC_BYPASS_HASH_HEX_0x4F_CRACK_DATA_KEY";
        const streams = [];
        for (let i = 0; i < 24; i++) {
            streams.push({
                x: i * 22,
                y: Math.random() * 1024,
                speed: 3 + Math.random() * 6
            });
        }

        const redDots = addParticles(root, 60, C.red, 5.5);

        return (t) => {
            codeCtx.fillStyle = "rgba(0, 0, 0, 0.12)";
            codeCtx.fillRect(0, 0, 512, 1024);
            codeCtx.fillStyle = "#ff2247";
            codeCtx.font = "bold 18px monospace";

            for (let i = 0; i < streams.length; i++) {
                const s = streams[i];
                const char = glyphs[Math.floor(Math.random() * glyphs.length)];
                codeCtx.fillText(char, s.x, s.y);
                s.y += s.speed;
                if (s.y > 1024) s.y = 0;
            }
            codeTex.needsUpdate = true;

            hackerGroup.rotation.y = Math.sin(t * 0.7) * 0.35;
            hackerGroup.position.y = Math.sin(t * 1.2) * 0.08;
            visorMat.emissiveIntensity = 0.9 + Math.sin(t * 4) * 0.4;
            codePlane1.position.y = (t * 0.25) % 0.8;
            redDots.rotation.y = t * 0.2;
        };
    };

    const chapter5 = (root) => {
        const bot = new THREE.Group();
        root.add(bot);

        const whiteGloss = metal(0xf8fafc, 0.18, 0.1);
        const darkTrim = metal(0x192131, 0.25, 0.85);
        const eyeGlow = emissive(C.cyan, 1.2);
        const goldMat = metal(C.gold, 0.2, 0.95);

        const head = roundedPanel(2.1, 1.6, 1.4, 0.45, whiteGloss);
        head.position.set(0, 0.6, 0);
        bot.add(head);

        const facePlate = roundedPanel(1.7, 1.2, 0.1, 0.25, darkTrim);
        facePlate.position.set(0, 0.6, 0.72);
        bot.add(facePlate);

        const eyeL = roundedPanel(0.42, 0.22, 0.08, 0.08, eyeGlow);
        eyeL.position.set(-0.46, 0.66, 0.76);
        const eyeR = roundedPanel(0.42, 0.22, 0.08, 0.08, eyeGlow);
        eyeR.position.set(0.46, 0.66, 0.76);
        bot.add(eyeL);
        bot.add(eyeR);

        const mouth = box(0.5, 0.06, 0.04, eyeGlow);
        mouth.position.set(0, 0.36, 0.76);
        bot.add(mouth);

        const antennaPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.6, 16), darkTrim);
        antennaPole.position.set(0, 1.65, 0);
        const antennaBall = ball(0.16, emissive(C.pink, 1.0));
        antennaBall.position.set(0, 1.95, 0);
        bot.add(antennaPole);
        bot.add(antennaBall);

        const earL = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.25, 24), darkTrim);
        earL.rotation.z = PI / 2;
        earL.position.set(-1.15, 0.6, 0);
        const earR = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.25, 24), darkTrim);
        earR.rotation.z = PI / 2;
        earR.position.set(1.15, 0.6, 0);
        bot.add(earL);
        bot.add(earR);

        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.3, 24), darkTrim);
        neck.position.set(0, -0.22, 0);
        bot.add(neck);

        const torso = roundedPanel(1.8, 1.4, 1.1, 0.3, whiteGloss);
        torso.position.set(0, -1.0, 0);
        bot.add(torso);

        const badge = ball(0.22, goldMat);
        badge.position.set(0, -0.9, 0.58);
        bot.add(badge);

        const armL = roundedPanel(0.35, 1.0, 0.35, 0.12, whiteGloss);
        armL.position.set(-1.25, -0.9, 0);
        const armR = roundedPanel(0.35, 1.0, 0.35, 0.12, whiteGloss);
        armR.position.set(1.25, -0.9, 0);
        bot.add(armL);
        bot.add(armR);

        addParticles(root, 40, C.blue, 4.5);

        return (t) => {
            bot.position.y = Math.sin(t * 1.8) * 0.12;
            head.rotation.y = Math.sin(t * 1.1) * 0.25;
            facePlate.rotation.y = head.rotation.y;
            eyeL.rotation.y = head.rotation.y;
            eyeR.rotation.y = head.rotation.y;
            mouth.rotation.y = head.rotation.y;
            head.rotation.z = Math.sin(t * 1.6) * 0.06;

            armL.rotation.x = Math.sin(t * 2.2) * 0.28;
            armR.rotation.x = -Math.sin(t * 2.2) * 0.28;
            armR.rotation.z = -0.15 + Math.sin(t * 3.5) * 0.15;

            antennaBall.material.emissiveIntensity = 0.8 + Math.sin(t * 5) * 0.5;
            eyeGlow.emissiveIntensity = 0.9 + Math.sin(t * 3) * 0.3;
        };
    };

    const chapter6 = (root) => {
        const shieldGroup = new THREE.Group();
        root.add(shieldGroup);

        const steelMat = metal(0x223048, 0.2, 0.9);
        const chromeMat = metal(0xdbe3ed, 0.15, 0.98);
        const blueGlow = emissive(C.blue, 0.85);
        const goldMat = metal(C.gold, 0.22, 0.95);

        const createShieldShape = (w, h) => {
            const s = new THREE.Shape();
            const hw = w / 2;
            s.moveTo(0, h * 0.52);
            s.lineTo(hw, h * 0.42);
            s.lineTo(hw * 0.88, 0);
            s.quadraticCurveTo(hw * 0.7, -h * 0.35, 0, -h * 0.52);
            s.quadraticCurveTo(-hw * 0.7, -h * 0.35, -hw * 0.88, 0);
            s.lineTo(-hw, h * 0.42);
            s.closePath();
            return s;
        };

        const baseShape = createShieldShape(2.5, 3.4);
        const baseGeom = new THREE.ExtrudeGeometry(baseShape, {
            depth: 0.22,
            bevelEnabled: true,
            bevelSize: 0.08,
            bevelThickness: 0.08,
            bevelSegments: 3
        });
        baseGeom.center();
        const baseMesh = new THREE.Mesh(baseGeom, steelMat);
        shieldGroup.add(baseMesh);

        const rimShape = createShieldShape(2.65, 3.55);
        const rimGeom = new THREE.ExtrudeGeometry(rimShape, {
            depth: 0.12,
            bevelEnabled: true,
            bevelSize: 0.04,
            bevelThickness: 0.04,
            bevelSegments: 2
        });
        rimGeom.center();
        const rimMesh = new THREE.Mesh(rimGeom, chromeMat);
        rimMesh.position.z = -0.06;
        shieldGroup.add(rimMesh);

        const innerShape = createShieldShape(1.8, 2.5);
        const innerGeom = new THREE.ExtrudeGeometry(innerShape, {
            depth: 0.08,
            bevelEnabled: true,
            bevelSize: 0.04,
            bevelThickness: 0.04
        });
        innerGeom.center();
        const innerMesh = new THREE.Mesh(innerGeom, blueGlow);
        innerMesh.position.z = 0.15;
        shieldGroup.add(innerMesh);

        const emblemCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.48, 1), goldMat);
        emblemCore.position.z = 0.28;
        shieldGroup.add(emblemCore);

        const hStrip = box(1.3, 0.08, 0.06, metal(0xffffff, 0.1, 0.9));
        hStrip.position.z = 0.25;
        shieldGroup.add(hStrip);

        const vStrip = box(0.08, 1.8, 0.06, metal(0xffffff, 0.1, 0.9));
        vStrip.position.z = 0.25;
        shieldGroup.add(vStrip);

        addParticles(root, 40, C.cyan, 4.5);

        return (t) => {
            shieldGroup.rotation.y = Math.sin(t * 0.7) * 0.42;
            shieldGroup.rotation.x = Math.cos(t * 0.5) * 0.12;
            emblemCore.rotation.y = t * 1.5;
            emblemCore.rotation.z = t * 0.8;
            blueGlow.emissiveIntensity = 0.75 + Math.sin(t * 2.5) * 0.35;
        };
    };

    const chapter7 = (root) => {
        const grid = new THREE.Group();
        const blockMat = metal(0x192233, 0.3, 0.8);
        const dangerMat = emissive(0xff245e, 0.9);
        const safeMat = emissive(C.cyan, 0.85);

        const blocks = [];
        const cols = 4;
        const rows = 6;
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const b = box(0.68, 0.32, 0.42, blockMat.clone());
                b.position.set((c - (cols - 1) / 2) * 0.78, (r - (rows - 1) / 2) * 0.42, 0);
                grid.add(b);
                blocks.push(b);
            }
        }
        root.add(grid);

        const scanner = box(3.4, 0.05, 0.7, neon(0x00eaff, 0.95));
        root.add(scanner);
        addParticles(root, 45, 0xff245e, 4.5);

        return (t) => {
            root.rotation.y = Math.sin(t * 0.5) * 0.35;
            const scanY = Math.sin(t * 1.4) * 1.3;
            scanner.position.y = scanY;

            for (let i = 0; i < blocks.length; i++) {
                const blk = blocks[i];
                const dist = Math.abs(blk.position.y - scanY);
                if (dist < 0.25) {
                    blk.material = (i % 5 === 0) ? dangerMat : safeMat;
                } else {
                    blk.material = blockMat;
                }
            }
        };
    };

    const chapter8 = (root) => {
        const coreHub = new THREE.Group();
        root.add(coreHub);

        const btcMiniGeom = new THREE.CylinderGeometry(0.65, 0.65, 0.1, 48);
        const btcMiniMat = metal(C.gold, 0.2, 0.95);
        const btcMini = new THREE.Mesh(btcMiniGeom, btcMiniMat);
        btcMini.rotation.x = PI / 2;
        coreHub.add(btcMini);

        const btcSymbol = ball(0.22, emissive(C.white, 0.9), 16);
        btcSymbol.position.z = 0.08;
        coreHub.add(btcSymbol);

        const createMiniShield = () => {
            const s = new THREE.Shape();
            s.moveTo(0, 0.45);
            s.lineTo(0.35, 0.3);
            s.lineTo(0.28, 0);
            s.quadraticCurveTo(0.2, -0.3, 0, -0.45);
            s.quadraticCurveTo(-0.2, -0.3, -0.28, 0);
            s.lineTo(-0.35, 0.3);
            s.closePath();
            return new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false });
        };
        const shieldMesh1 = new THREE.Mesh(createMiniShield(), metal(C.steel, 0.25, 0.9));
        shieldMesh1.position.set(1.4, 0, 0);
        coreHub.add(shieldMesh1);

        const shieldMesh2 = shieldMesh1.clone();
        shieldMesh2.position.set(-1.4, 0, 0);
        coreHub.add(shieldMesh2);

        const keyStem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.7, 16), metal(C.gold, 0.2, 0.9));
        keyStem.position.set(0, 1.35, 0);
        const keyRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 12, 24), metal(C.gold, 0.2, 0.9));
        keyRing.position.set(0, 1.7, 0);
        coreHub.add(keyStem);
        coreHub.add(keyRing);

        const wallGrid = new THREE.Group();
        for (let i = 0; i < 4; i++) {
            const node = box(0.3, 0.15, 0.1, emissive(C.cyan, 0.8));
            node.position.set((i - 1.5) * 0.38, -1.35, 0);
            wallGrid.add(node);
        }
        coreHub.add(wallGrid);

        const ringGeom = new THREE.TorusGeometry(2.0, 0.025, 16, 96);
        const ring1 = new THREE.Mesh(ringGeom, neon(C.cyan, 0.8));
        const ring2 = new THREE.Mesh(ringGeom, neon(C.purple, 0.7));
        ring2.rotation.x = PI / 2.8;
        const ring3 = new THREE.Mesh(ringGeom, neon(C.red, 0.65));
        ring3.rotation.y = PI / 2.5;

        coreHub.add(ring1);
        coreHub.add(ring2);
        coreHub.add(ring3);

        const orbitBot = ball(0.16, emissive(C.pink, 1.2));
        coreHub.add(orbitBot);

        addParticles(root, 65, C.cyan, 5);

        return (t) => {
            coreHub.rotation.y = t * 0.55;
            coreHub.rotation.x = Math.sin(t * 0.4) * 0.25;

            ring1.rotation.z = t * 0.8;
            ring2.rotation.y = -t * 0.6;
            ring3.rotation.x = t * 0.7;

            const orbAngle = t * 2.0;
            orbitBot.position.set(Math.cos(orbAngle) * 2.0, Math.sin(orbAngle) * 0.9, Math.sin(orbAngle) * 2.0);
            btcMini.rotation.z = -t * 1.2;
        };
    };

    const chapterBuilders = [
        chapter1,
        chapter2,
        chapter3,
        chapter4,
        chapter5,
        chapter6,
        chapter7,
        chapter8
    ];

       const chapterData = [
        {
            num: 1,
            title: "ارزهای دیجیتال؛ پارادایم دارایی‌های نامتمرکز",
            desc: `
                <p><strong>مقدمه و مفهوم پایه:</strong> ارزهای دیجیتال و بلاکچین پاسخی تاریخی به بحران اعتماد در سیستم‌های سنتی مالی هستند. در دنیای متمرکز، بانک‌ها و نهادهای واسط مالک نهایی حساب شما هستند و توانایی مسدودسازی یا سانسور تراکنش‌ها را دارند. بیت‌کوین برای اولین بار در سال ۲۰۰۸ مدلی را عرضه کرد که در آن پول به جای تکه کاغذی بدون پشتوانه یا رکوردی در سرور یک شرکت، یک حقیقت ریاضیاتی و غیرقابل دستکاری بر بستر زنجیره‌بلوکی باشد.</p>

                <p><strong>مکانیسم‌های فنی و معماری دفتر کل:</strong> شبکه بلاکچین از هزاران گره (Node) همتا‌به‌همتا در سراسر جهان تشکیل شده است. هر تراکنش شامل ورودی‌ها و خروجی‌هایی بر پایه مدل UTXO یا Account-based است که با الگوریتم هش SHA-256 رمزنگاری می‌شود. اجماع اثبات کار (Proof-of-Work) تضمین می‌کند که برای ثبت یک بلاک جدید، ماینرها باید توان پردازشی عظیمی را صرف حل پازل‌های کریپتوگرافیک کنند. زنجیره‌ای از هش‌های پیوسته که تغییر حتی یک بیت از اطلاعات تاریخی در آن، نیازمند بازنویسی کل توان محاسباتی شبکه است.</p>

                <p><strong>تحلیل امنیت پیشرفته و بردار حمله ۵۱٪:</strong> امنیت بلاکچین ناشی از تئوری بازی‌ها (Game Theory) و بازدارندگی اقتصادی است. برای معکوس کردن یک تراکنش، یک نهاد مخرب نیازمند تصاحب بیش از ۵۱ درصد از کل هش‌ریت شبکه است که هزینه‌ای میلیارد دلاری داشته و عملاً انگیزه‌های اقتصادی مهاجم را نابود می‌کند. با ارتقاهای پیشرفته نظیر SegWit و Taproot بر پایه امضاهای Schnorr، نه تنها مقیاس‌پذیری بلکه سطح محرمانگی تراکنش‌های زنجیره اصلی به رکوردی تاریخی رسیده است.</p>
            `
        },
        {
            num: 2,
            title: "بحران امنیت سنتی و ذخیره‌سازی سرد",
            desc: `
                <p><strong>مقدمه و خطرات کیف‌پول‌های گرم:</strong> اولین و مهم‌ترین قانون کریپتو: «نه کلیدهای تو، نه کوین‌های تو» (Not Your Keys, Not Your Coins). نگهداری دارایی در صرافی‌های متمرکز یعنی واگذاری کامل سرنوشت مالی به شرکت‌هایی که در معرض ورشکستگی، مصادره قضایی و حملات سایبری هستند. کیف‌پول‌های نرم‌افزاری متصل به اینترنت (Hot Wallets) نیز همواره در تیررس بدافزارهای استخراج حافظه، تروجان‌های کی‌لاگر و اسکریپت‌های آلوده قرار دارند.</p>

                <p><strong>معماری ذخیره‌سازی سرد و چیپست‌های فیزیکی:</strong> والت‌های سخت‌افزاری (Cold Wallets) کلیدهای خصوصی شما را در محیطی کاملاً ایزوله و جدا از سیستم‌عامل رایانه نگهداری می‌کنند. قلب تپنده این ابزارها چیپ‌های امنیتی استاندارد بانکی نظیر Secure Element با گواهی CC EAL5+ یا EAL6+ است. در این معماری، داده‌های خام تراکنش از طریق کابل یا بلوتوث به کیف‌پول ارسال می‌شود؛ امضای ریاضیاتی درون چیپ امن انجام شده و فقط تراکنشِ امضاشده به شبکه برمی‌گردد؛ کلید خصوصی هرگز از چیپ خارج نمی‌شود.</p>

                <p><strong>تحلیل حملات پیشرفته Side-Channel و پروتکل Air-Gap:</strong> هکرهای دولتی و پیشرفته تلاش می‌کنند از طریق تحلیل نوسانات ولتاژ، امواج الکترومغناطیسی یا زمان‌بندی محاسبات چیپ، به بایت‌های کلید دست پیدا کنند. نسل جدید والت‌های سخت‌افزاری با تجهیز به پروتکل کاملاً ایزوله Air-Gap، ارتباطات فیزیکی را حذف کرده و تبادل داده را منحصراً از طریق کدهای QR متحرک و دوربین انجام می‌دهند تا احتمال هرگونه نفوذ سخت‌افزاری به صفر مطلق برسد.</p>
            `
        },
        {
            num: 3,
            title: "حریم خصوصی، کلیدهای عمومی و امضای چندگانه",
            desc: `
                <p><strong>مفاهیم پایه رمزنگاری نامتقارن:</strong> تمام بنیاد امنیت تراکنش‌ها بر جفت‌کلیدهای عمومی (Public Key) و خصوصی (Private Key) استوار است. کلید عمومی شبیه شماره شبا یا شماره کارت است که همه می‌توانند برای واریز وجه آن را ببینند؛ اما کلید خصوصی مانند رمز عبور غیرقابل تغییر و امضای محضری شماست. اگر این کلید فاش شود، دارایی بدون قابلیت بازگشت به یغما خواهد رفت.</p>

                <p><strong>ریاضیات منحنی‌های بیضوی و ECDSA:</strong> بیت‌کوین و اتریوم از الگوریتم امضای دیجیتال بر پایه منحنی‌های بیضوی (secp256k1) استفاده می‌کنند. تابع ریاضیاتی یک‌طرفه به شما اجازه می‌دهد از روی کلید خصوصی، کلید عمومی را در کسری از ثانیه تولید کنید؛ اما معکوس کردن این معادله و استخراج کلید خصوصی از کلید عمومی با قوی‌ترین سوپرکامپیوترهای جهان، میلیاردها سال زمان می‌برد. عبارت بازیابی ۱۲ یا ۲۴ کلمه‌ای (BIP-39) نیز فرمولی ریاضی برای بازتولید تمام درخت آدرس‌های والت است.</p>

                <p><strong>قراردادهای چندامضایی (Multi-Sig) و محاسبات امن چندطرفه:</strong> برای سازمان‌ها و صندوق‌های بزرگ، تکیه بر یک کلید خصوصی ریسک بحرانی نقطه شکست منفرد (Single Point of Failure) ایجاد می‌کند. معماری Multi-Sig (مثلاً ۲ از ۳ یا ۳ از ۵) مستلزم آن است که چندین امضاکننده مستقل در مکان‌های جغرافیایی مختلف تراکنش را تایید کنند. در مرزهای دانش کریپتو، پروتکل‌های MPC و Threshold Signatures نیاز به وجود کلید کامل در یک جا را به کلی حذف کرده و امنیت نهادی را تضمین می‌کنند.</p>
            `
        },
        {
            num: 4,
            title: "مهندسی معکوس نفوذ و تحلیل حملات سایبری",
            desc: `
                <p><strong>مقدمه و بردار حملات فیشینگ مهندسی‌شده:</strong> در دنیای کریپتو ضعیف‌ترین حلقه امنیتی، انسان است. مهاجمان با طراحی وب‌سایت‌های جعلی دکس‌ها، افزونه‌های مخرب شبیه متامسک و تبلیغات گوگل آلوده، قربانیان را فریب می‌دهند تا عبارات ۲۴ کلمه‌ای خود را دستی وارد کنند یا به قراردادهای هوشمند کلاهبرداری اجازه دسترسی نامحدود (Infinite Approval) به توکن‌هایشان را بدهند.</p>

                <p><strong>بدافزارهای حافظه و کلیپ‌بورد هایجکینگ:</strong> بدافزارهای موسوم به Clipper به طور نامحسوس در حافظه موقت (RAM) ویندوز و اندروید مقیم می‌شوند. هنگامی که کاربر آدرس والت مقصد را کپی می‌کند، بدافزار در کسری از میلی‌ثانیه آدرس قربانی را با آدرس شبیه به آن متعلق به مهاجم جایگزین می‌کند. بدون بررسی دقیق و کاراکتر‌به‌کاراکتر ۴ رقم ابتدایی و انتهایی آدرس، سرمایه مستقیماً به حساب مهاجم واریز خواهد شد.</p>

                <p><strong>تحلیل اکسپلویت‌های دیفای، Reentrancy و اوراکل‌ها:</strong> در لایه قراردادهای هوشمند، مهاجمان پروتکل‌های مالی را با حملات وام‌های سریع (Flash Loans) و دستکاری قیمت اوراکل‌ها (مانند فلش‌دامپ قیمت در استخرهای یونی‌سواپ) خالی می‌کنند. باگ‌های کلاسیک مانند Reentrancy Attack در DAO و سرقت پل‌های میان‌زنجیره‌ای (Bridges) با استفاده از جعل امضا، نشان‌دهنده لزوم اجرای ممیزی‌های چندمرحله‌ای بایت‌کد و روش‌های Formal Verification است.</p>
            `
        },
        {
            num: 5,
            title: "هوش مصنوعی و نظارت خودکار بر جریان تراکنش‌ها",
            desc: `
                <p><strong>مقدمه و ضرورت اتوماسیون امنیتی:</strong> حجم سرسام‌آور تراکنش‌های بلاکچینی در هر ثانیه، بررسی دستی هشدارها را برای تیم‌های امنیتی غیرممکن ساخته است. از لحظه امضای یک تراکنش مخرب تا اضافه شدن آن به بلاک، تنها چند ثانیه زمان وجود دارد. اینجاست که هوش مصنوعی و مدل‌های بلادرنگ یادگیری عمیق به عنوان خط اول پدافند وارد میدان می‌شوند.</p>

                <p><strong>تحلیل گراف و یادگیری ماشین برای تشخیص آنومالی:</strong> الگوریتم‌های مبتنی بر شبکه‌های عصبی گراف (GNNs) به طور زنده تمام روابط بین آدرس‌های کیف‌پول، استخرهای تورنادو کش و آدرس‌های بلک‌لیست‌شده را پردازش می‌کنند. اگر حسابی با پیشینه پاک، ناگهان تراکنشی با حجم غیرعادی یا تعامل با یک کانترکت بدون پیشینه را استارت بزند، مدل هوش مصنوعی در کسری از میلی‌ثانیه امتیاز ریسک (Risk Score) را بالا برده و تراکنش را پرچم‌گذاری می‌کند.</p>

                <p><strong>ایجنت‌های خودمختار و فرانت‌رانینگ مهاجمان (White-hat MEV):</strong> در سطوح پیشرفته، بات‌های امنیتی هوش مصنوعی به عنوان نگهبانان مم‌پول (Mempool) عمل می‌کنند. به محض اینکه یک تراکنش مخرب یا اکسپلویت در استخر انتظار کشف شود، بات‌های مدافع با پرداخت گس بالاتر، تراکنش پادزهر را جلوتر از مهاجم ماین کرده و منابع را به والت امن منتقل می‌نمایند تا از سرقت پروتکل جلوگیری شود.</p>
            `
        },
        {
            num: 6,
            title: "سپر دفاعی چندلایه و سیاست‌های Zero-Trust",
            desc: `
                <p><strong>اصول پایه معماری عدم اعتماد مطلق:</strong> فلسفه سنتی قلعه و خندق در دنیای امنیت ابری و دارایی‌های دیجیتال منسوخ شده است. در پارادایم Zero-Trust فرض بر این است که سیستم در حال حاضر هک شده و دشمن پشت درهای خروجی قرار دارد! بنابراین هیچ کاربری، هیچ نودی و هیچ سروری چه در داخل شبکه و چه در خارج، بدون احراز هویت مستمر و لحظه‌ای مورد اعتماد نیست.</p>

                <p><strong>تفکیک محیط کاربری و ماژول‌های امنیتی HSM:</strong> سازمان‌های مدیریت دارایی ملزم به ایزوله‌سازی کامل شبکه‌های عملیاتی از شبکه‌های عمومی هستند. فراخوانی APIها منحصراً از طریق تونل‌های رمزنگاری‌شده mTLS و کدهای احراز هویت توزیع‌شده مجاز است. همچنین کلیدهای مدیریتی در ماژول‌های سخت‌افزاری اختصاصی (Hardware Security Module) نگه داشته می‌شوند که در صورت دستکاری فیزیکی، خودبه‌خود صفر می‌شوند.</p>

                <p><strong>احراز هویت بیومتریک و سیاست‌های Least Privilege:</strong> تعیین سطوح دسترسی دقیق بر اساس نقش افراد (RBAC) مانع از دسترسی فردی به سرمایه‌های کلان می‌شود. اعمال احراز هویت چندعاملی سخت‌افزاری (FIDO2 / YubiKey) و بیومتریک ایزوله، مانع از نفوذ از طریق سرقت نشست کاربری (Session Hijacking) یا حملات SIM-Swap به پشتیبانی مخابرات خواهد شد.</p>
            `
        },
        {
            num: 7,
            title: "فایروال پیشرفته شبکه‌های بلاکچینی و تحلیل گره‌ها",
            desc: `
                <p><strong>مقدمه و عملکرد فایروال لایه P2P:</strong> در یک شبکه غیرمتمرکز، نودها داده‌های تراکنش‌ها و بلاک‌ها را با پروتکل‌های شایعه‌پراکنی (Gossip Protocols) بین یکدیگر بازپخش می‌کنند. اگر گره‌ها توانایی تفکیک داده‌های جعلی از داده‌های قانونی را نداشته باشند، کل زیرساخت ارتباطی شبکه زیر بار ترافیک مخرب زمین‌گیر خواهد شد.</p>

                <p><strong>فیلترینگ و اعتبارسنجی بسته‌ها قبل از مم‌پول:</strong> فایروال نود بلاکچین قبل از پذیرش هر تراکنش به مم‌پول، آن را در یک سندباکس مجازی اعتبارسنجی می‌کند: بررسی معتبر بودن فرمت امضای رمزی، تایید موجودی ورودی‌ها، تست هزینه‌کرد مجدد (Double-Spending) و ممانعت از اسپم‌های گس با کارمزد صفر. بسته‌های حاوی ناهنجاری ساختاری در لایه سوکت شبکه Drop می‌شوند.</p>

                <p><strong>دفاع در برابر حملات Eclipse، Sybil و استراق سمع BGP:</strong> هکرها تلاش می‌کنند با ساخت صدها نود جعلی و اشباع اتصالات ورودی قربانی، او را از بقیه شبکه جهانی ایزوله کنند (حمله Eclipse). فایروال تخصصی آذرخش با رصد مستمر تنوع رنج IPها، استفاده از مکانیسم‌های امتیازدهی به همتایان (Peer Scoring) و نظارت بر مسیرهای مسیریابی BGP، از یکپارچگی اتصالات نود مراقبت می‌کند.</p>
            `
        },
        {
            num: 8,
            title: "هسته امنیت یکپارچه آذرخش؛ تلفیق کامل",
            desc: `
                <p><strong>مقدمه و چشم‌انداز امنیت نسل بعدی:</strong> هسته امنیتی آذرخش، نقطه همگرایی تمام لایه‌های دفاعی از فلز فیزیکی چیپست تا لایه‌های انتزاعی هوش مصنوعی است. امنیت یک ویژگی افزودنی نیست؛ یک طراحی از پایه و یک متدولوژی سیستماتیک برای حفظ بقا در تاریک‌ترین میدان‌های جنگ اطلاعاتی است.</p>

                <p><strong>معماری دفاع عمقی و واکنش بلادرنگ:</strong> در این ماتریکس یکپارچه، هر هشدار دریافتی از فایروال شبکه، موتورهای هوش مصنوعی و وضعیت سنسورهای فیزیکی در یک داشبورد فرماندهی مشترک پایش می‌شوند. پروتکل‌های Fail-Safe در صورت بروز هرگونه رفتار ناشناخته در کمتر از ۱۰۰ میلی‌ثانیه دسترسی‌ها را محدود و ذخایر سرد را وارد لاک‌داون امنیتی کامل می‌کنند.</p>

                <p><strong>رمزنگاری پساکوانتومی و پایداری ابدی:</strong> با ظهور کامپیوترهای کوانتومی و الگوریتم Shor، الگوریتم‌های کلاسیک RSA و ECC در خطر شکستن قرار خواهند گرفت. هسته آذرخش در فاز نهایی خود به الگوریتم‌های شبکه مشبک (Lattice-Based Cryptography) نظیر کریستال-کایبر (CRYSTALS-Kyber) و دیلیتیوم مجهز شده تا دارایی‌ها در برابر حملات سایبری آینده تا دهه‌ها ایمن و مصون باقی بمانند.</p>
            `
        }
    ];

    const initScene = (container, builderIndex) => {
        const width = container.clientWidth || 300;
        const height = container.clientHeight || 300;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
        camera.position.set(0, 0, 6.2);

        const renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true,
            powerPreference: "high-performance"
        });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.15;
        container.appendChild(renderer.domElement);

        const ambLight = new THREE.AmbientLight(0xffffff, 0.85);
        scene.add(ambLight);

        const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.4);
        dirLight1.position.set(5, 8, 6);
        scene.add(dirLight1);

        const dirLight2 = new THREE.DirectionalLight(0x00eaff, 0.9);
        dirLight2.position.set(-6, -4, -4);
        scene.add(dirLight2);

        const root = new THREE.Group();
        scene.add(root);

        const updater = chapterBuilders[builderIndex](root);

        const state = {
            container,
            scene,
            camera,
            renderer,
            root,
            updater,
            isVisible: true
        };

        const ro = new ResizeObserver((entries) => {
            for (let entry of entries) {
                const nw = entry.contentRect.width;
                const nh = entry.contentRect.height;
                if (nw > 0 && nh > 0) {
                    camera.aspect = nw / nh;
                    camera.updateProjectionMatrix();
                    renderer.setSize(nw, nh);
                }
            }
        });
        ro.observe(container);

        const io = new IntersectionObserver((entries) => {
            entries.forEach((e) => {
                state.isVisible = e.isIntersecting;
            });
        }, { threshold: 0.05 });
        io.observe(container);

        instances.push(state);
    };

    const initHeroAtom = () => {
        const heroEl = document.querySelector("#canvas-hero") ||
            document.querySelector(".hero-3d-canvas") ||
            document.querySelector(".top-atom-canvas");
        if (!heroEl) return;

        const width = heroEl.clientWidth || 300;
        const height = heroEl.clientHeight || 300;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
        camera.position.set(0, 0, 5.5);

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        heroEl.appendChild(renderer.domElement);

        scene.add(new THREE.AmbientLight(0xffffff, 0.9));
        const light = new THREE.DirectionalLight(0x00eaff, 1.5);
        light.position.set(3, 4, 5);
        scene.add(light);

        const atomRoot = new THREE.Group();
        scene.add(atomRoot);

        const core = ball(0.7, emissive(C.cyan, 0.9));
        atomRoot.add(core);

        const ringGeom = new THREE.TorusGeometry(1.8, 0.03, 16, 80);
        const r1 = new THREE.Mesh(ringGeom, neon(C.blue, 0.8));
        const r2 = new THREE.Mesh(ringGeom, neon(C.purple, 0.8));
        r2.rotation.x = PI / 2.5;
        const r3 = new THREE.Mesh(ringGeom, neon(C.pink, 0.8));
        r3.rotation.y = PI / 2.5;
        atomRoot.add(r1);
        atomRoot.add(r2);
        atomRoot.add(r3);

        const state = {
            container: heroEl,
            scene,
            camera,
            renderer,
            root: atomRoot,
            updater: (t) => {
                atomRoot.rotation.y = t * 0.4;
                atomRoot.rotation.x = Math.sin(t * 0.3) * 0.2;
                r1.rotation.z = t * 0.6;
                r2.rotation.y = -t * 0.5;
            },
            isVisible: true
        };

        const ro = new ResizeObserver((entries) => {
            for (let entry of entries) {
                const nw = entry.contentRect.width;
                const nh = entry.contentRect.height;
                if (nw > 0 && nh > 0) {
                    camera.aspect = nw / nh;
                    camera.updateProjectionMatrix();
                    renderer.setSize(nw, nh);
                }
            }
        });
        ro.observe(heroEl);
        instances.push(state);
    };

    const injectStyles = () => {
        if (document.getElementById("azarakhsh-hud-style")) return;
        const style = document.createElement("style");
        style.id = "azarakhsh-hud-style";
        style.textContent = `
            @keyframes arrowPulse {
                0%, 100% { transform: translateY(0); filter: drop-shadow(0 0 4px #00eaff); }
                50% { transform: translateY(7px); filter: drop-shadow(0 0 12px #00eaff); }
            }
            .azk-arrow-btn {
                display: flex;
                align-items: center;
                justify-content: center;
                width: 44px;
                height: 44px;
                margin: 18px auto 6px auto;
                background: rgba(0, 234, 255, 0.06);
                border: 1px solid rgba(0, 234, 255, 0.35);
                border-radius: 50%;
                cursor: pointer;
                transition: all 0.3s ease;
                animation: arrowPulse 2s infinite ease-in-out;
                user-select: none;
                z-index: 10;
                position: relative;
            }
            .azk-arrow-btn:hover {
                background: rgba(0, 234, 255, 0.2);
                border-color: #00eaff;
                transform: scale(1.15) translateY(3px);
                box-shadow: 0 0 18px rgba(0, 234, 255, 0.6);
            }
            .azk-arrow-btn svg {
                width: 22px;
                height: 22px;
                fill: none;
                stroke: #00eaff;
                stroke-width: 2.4;
                stroke-linecap: round;
                stroke-linejoin: round;
            }
            .azk-hud-modal {
                position: fixed;
                bottom: 25px;
                right: 25px;
                width: 460px;
                max-width: calc(100vw - 40px);
                height: 560px;
                background: rgba(7, 12, 24, 0.88);
                backdrop-filter: blur(20px);
                -webkit-backdrop-filter: blur(20px);
                border: 1px solid rgba(0, 234, 255, 0.38);
                box-shadow: 0 18px 50px rgba(0, 0, 0, 0.8), 0 0 30px rgba(0, 234, 255, 0.22);
                border-radius: 18px;
                display: flex;
                flex-direction: column;
                z-index: 99999;
                opacity: 0;
                pointer-events: none;
                transform: translateY(30px) scale(0.96);
                transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1);
                direction: rtl;
                font-family: inherit;
                overflow: hidden;
            }
            .azk-hud-modal.active {
                opacity: 1;
                pointer-events: auto;
                transform: translateY(0) scale(1);
            }
            .azk-hud-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 14px 18px;
                border-bottom: 1px solid rgba(0, 234, 255, 0.18);
                background: rgba(0, 234, 255, 0.05);
            }
            .azk-hud-title {
                display: flex;
                align-items: center;
                gap: 8px;
                color: #00eaff;
                font-size: 13.5px;
                font-weight: 700;
                letter-spacing: 0.5px;
            }
            .azk-hud-badge {
                background: rgba(0, 234, 255, 0.15);
                border: 1px solid #00eaff;
                color: #fff;
                padding: 2px 8px;
                border-radius: 8px;
                font-size: 11px;
            }
            .azk-hud-close {
                background: transparent;
                border: none;
                color: #8fa0be;
                font-size: 20px;
                cursor: pointer;
                transition: color 0.2s;
                display: flex;
                align-items: center;
                justify-content: center;
                width: 28px;
                height: 28px;
                border-radius: 6px;
            }
            .azk-hud-close:hover {
                color: #ff2a4b;
                background: rgba(255, 42, 75, 0.1);
            }
            .azk-hud-viewport {
                flex: 1;
                position: relative;
                overflow: hidden;
                mask-image: linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%);
                -webkit-mask-image: linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%);
            }
            .azk-hud-crawl {
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                padding: 24px 22px;
                will-change: transform;
                cursor: grab;
            }
            .azk-hud-chapter-title {
                color: #ffffff;
                font-size: 16.5px;
                font-weight: 800;
                line-height: 1.6;
                margin-bottom: 16px;
                padding-bottom: 8px;
                border-bottom: 1px solid rgba(0, 234, 255, 0.25);
                text-shadow: 0 0 12px rgba(0, 234, 255, 0.4);
            }
            .azk-hud-desc {
                color: #c7d6ec;
                font-size: 13px;
                line-height: 1.95;
                text-align: justify;
            }
            .azk-hud-desc p {
                margin-bottom: 16px;
            }
            .azk-hud-desc strong {
                color: #00eaff;
                display: inline-block;
                margin-left: 4px;
            }
            .azk-hud-footer {
                padding: 10px 16px;
                background: rgba(4, 8, 16, 0.95);
                border-top: 1px solid rgba(0, 234, 255, 0.15);
                display: flex;
                align-items: center;
                justify-content: space-between;
                font-size: 11px;
                color: #71839b;
            }
        `;
        document.head.appendChild(style);
    };

    let crawlAnimId = null;
    let crawlState = {
        pos: 0,
        speed: 0.6,
        isPaused: false,
        height: 0,
        viewHeight: 0
    };

    const stopCrawl = () => {
        if (crawlAnimId) {
            cancelAnimationFrame(crawlAnimId);
            crawlAnimId = null;
        }
    };

    const startCrawl = (crawlEl, viewportEl) => {
        stopCrawl();
        crawlState.viewHeight = viewportEl.clientHeight || 400;
        crawlState.height = crawlEl.scrollHeight;
        crawlState.pos = crawlState.viewHeight;
        crawlState.isPaused = false;

        const loop = () => {
            if (!crawlState.isPaused) {
                crawlState.pos -= crawlState.speed;
                if (crawlState.pos < -crawlState.height - 40) {
                    crawlState.pos = crawlState.viewHeight;
                }
                crawlEl.style.transform = `translateY(${crawlState.pos}px)`;
            }
            crawlAnimId = requestAnimationFrame(loop);
        };
        crawlAnimId = requestAnimationFrame(loop);
    };

    const createHUDModal = () => {
        let modal = document.getElementById("azarakhsh-hud-modal");
        if (modal) return modal;

              modal = document.createElement("div");
        modal.id = "azarakhsh-hud-modal";
        modal.className = "azk-hud-modal";
        modal.innerHTML = `
            <div class="azk-hud-header">
                <div class="azk-hud-title">
                    <span class="azk-hud-badge" id="azk-badge">بخش ۱</span>
                    <span>اطلاعات جامع و تخصصی پایگاه</span>
                </div>
                <button class="azk-hud-close" id="azk-close" title="بستن پنجره">✕</button>
            </div>
            <div class="azk-hud-viewport" id="azk-viewport">
                <div class="azk-hud-crawl" id="azk-crawl">
                    <div class="azk-hud-chapter-title" id="azk-crawl-title">تیتر بخش</div>
                    <div class="azk-hud-desc" id="azk-crawl-desc">توضیحات بخش</div>
                </div>
            </div>
            <div class="azk-hud-footer">
                <span>مکث خودکار با لمس یا نگه داشتن موس</span>
                <span id="azk-status" style="color:#00eaff;">● در حال پخش روان</span>
            </div>
        `;
        document.body.appendChild(modal);

        const closeBtn = modal.querySelector("#azk-close");
        const viewportEl = modal.querySelector("#azk-viewport");
        const statusEl = modal.querySelector("#azk-status");

        closeBtn.addEventListener("click", () => {
            modal.classList.remove("active");
            stopCrawl();
        });

           const pause = () => {
            crawlState.isPaused = true;
            statusEl.textContent = "⏸ متوقف شد";
            statusEl.style.color = "#ffbd45";
        };
        const resume = () => {
            crawlState.isPaused = false;
            statusEl.textContent = "● در حال پخش روان";
            statusEl.style.color = "#00eaff";
        };

        viewportEl.addEventListener("mouseenter", pause);
        viewportEl.addEventListener("mouseleave", resume);
        viewportEl.addEventListener("touchstart", pause, { passive: true });
        viewportEl.addEventListener("touchend", resume, { passive: true });

        return modal;
    };

    const openHUDModal = (chapterIndex) => {
        const modal = createHUDModal();
        const info = chapterData[chapterIndex];
        if (!info) return;

                modal.querySelector("#azk-badge").textContent = `بخش ${info.num}`;
        modal.querySelector("#azk-crawl-title").textContent = info.title;
        modal.querySelector("#azk-crawl-desc").innerHTML = info.desc;

        modal.classList.add("active");

        const crawlEl = modal.querySelector("#azk-crawl");
        const viewportEl = modal.querySelector("#azk-viewport");
        setTimeout(() => {
            startCrawl(crawlEl, viewportEl);
        }, 120);
    };

    const addChapterArrows = () => {
        for (let i = 1; i <= 8; i++) {
            const canvasEl = document.getElementById(`canvas-ch${i}`);
            if (!canvasEl) continue;

            const parentCard = canvasEl.closest("section, article, div.card, div.chapter, div") || canvasEl.parentElement;
            if (!parentCard) continue;

            if (parentCard.querySelector(`.azk-arrow-btn[data-ch="${i}"]`)) continue;

                      const arrowBtn = document.createElement("div");
            arrowBtn.className = "azk-arrow-btn";
            arrowBtn.dataset.ch = i;
            arrowBtn.setAttribute("title", `مشاهده اطلاعات کامل بخش ${i}`);
            arrowBtn.innerHTML = `
                <svg viewBox="0 0 24 24">
                    <path d="M7 10l5 5 5-5"/>
                </svg>
            `;

            arrowBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                openHUDModal(i - 1);
            });

            canvasEl.insertAdjacentElement("afterend", arrowBtn);
        }
    };

    window.addEventListener("pointermove", (e) => {
        mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.ty = -(e.clientY / window.innerHeight) * 2 + 1;
    }, { passive: true });

    const animate = () => {
        requestAnimationFrame(animate);
        const t = clock.getElapsedTime();

        mouse.x += (mouse.tx - mouse.x) * 0.05;
        mouse.y += (mouse.ty - mouse.y) * 0.05;

        for (let i = 0; i < instances.length; i++) {
            const inst = instances[i];
            if (!inst.isVisible) continue;

            if (inst.updater) {
                inst.updater(t);
            }

            inst.camera.position.x = mouse.x * 0.45;
            inst.camera.position.y = mouse.y * 0.45;
            inst.camera.lookAt(0, 0, 0);

            inst.renderer.render(inst.scene, inst.camera);
        }
    };

    const init = () => {
        injectStyles();

        for (let i = 1; i <= 8; i++) {
            const el = document.getElementById(`canvas-ch${i}`);
            if (el) {
                initScene(el, i - 1);
            }
        }

        initHeroAtom();
        addChapterArrows();
        createHUDModal();
        animate();
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
