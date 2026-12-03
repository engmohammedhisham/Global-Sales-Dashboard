(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const ring = document.querySelector(".cursor-ring");
    const dot = document.querySelector(".cursor-dot");
    const glow = document.querySelector(".cursor-glow");
    let mouseX = -100;
    let mouseY = -100;
    let smoothX = -100;
    let smoothY = -100;
    if (finePointer && ring && dot && glow) {
        window.addEventListener("pointermove", event => {
            mouseX = event.clientX;
            mouseY = event.clientY;
            document.documentElement.style.setProperty("--mouse-x", mouseX + "px");
            document.documentElement.style.setProperty("--mouse-y", mouseY + "px");
        }, { passive: true });
        function animateCursor() {
            smoothX += (mouseX - smoothX) * 0.17;
            smoothY += (mouseY - smoothY) * 0.17;
            ring.style.left = smoothX + "px";
            ring.style.top = smoothY + "px";
            dot.style.left = mouseX + "px";
            dot.style.top = mouseY + "px";
            glow.style.left = smoothX + "px";
            glow.style.top = smoothY + "px";
            requestAnimationFrame(animateCursor);
        }
        animateCursor();
        document.addEventListener("pointerover", event => {
            const target = event.target.closest("button, a, input, select, textarea");
            ring.classList.toggle("is-hover", !!target);
        });
        document.addEventListener("pointerdown", () => {
            ring.classList.add("is-clicking");
        });
        document.addEventListener("pointerup", () => {
            ring.classList.remove("is-clicking");
        });
    }
    const cards = document.querySelectorAll("#kpis > div, #charts > div, .ml-section");
    cards.forEach(card => {
        card.classList.add("interactive-card");
        card.addEventListener("pointermove", event => {
            const rect = card.getBoundingClientRect();
            const x = (event.clientX - rect.left) / rect.width;
            const y = (event.clientY - rect.top) / rect.height;
            card.style.setProperty("--card-x", (x * 100) + "%");
            card.style.setProperty("--card-y", (y * 100) + "%");
            if (!reducedMotion && finePointer) {
                card.style.setProperty("--tilt-x", ((0.5 - y) * 3) + "deg");
                card.style.setProperty("--tilt-y", ((x - 0.5) * 3) + "deg");
            }
        });
        card.addEventListener("pointerleave", () => {
            card.style.setProperty("--tilt-x", "0deg");
            card.style.setProperty("--tilt-y", "0deg");
        });
    });
    const revealElements = document.querySelectorAll("header, #filters, #kpis > div, #machineLearning, #charts > div");
    if (reducedMotion) {
        revealElements.forEach(element => {
            element.classList.add("is-visible");
        });
    } else {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.08
        });
        revealElements.forEach(element => {
            element.classList.add("reveal");
            observer.observe(element);
        });
    }
    const canvas = document.getElementById("ambientCanvas");
    if (!canvas || reducedMotion) return;
    const ctx = canvas.getContext("2d");
    let particles = [];
    let width = 0;
    let height = 0;
    function resizeCanvas() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const count = Math.min(55, Math.floor((width * height) / 22000));
        particles = Array.from({ length: count }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.35,
            vy: (Math.random() - 0.5) * 0.35,
            size: Math.random() * 2 + 0.7
        }));
    }
    function animateBackground() {
        ctx.clearRect(0, 0, width, height);
        particles.forEach((p, i) => {
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < 0 || p.x > width) p.vx *= -1;
            if (p.y < 0 || p.y > height) p.vy *= -1;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(255,55,75,0.38)";
            ctx.fill();
            for (let j = i + 1; j < particles.length; j++) {
                const other = particles[j];
                const dx = p.x - other.x;
                const dy = p.y - other.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < 125) {
                    const opacity = (1 - distance / 125) * 0.13;
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(other.x, other.y);
                    ctx.strokeStyle = `rgba(255,48,69,${opacity})`;
                    ctx.lineWidth = 0.7;
                    ctx.stroke();
                }
            }
        });
        requestAnimationFrame(animateBackground);
    }
    resizeCanvas();
    animateBackground();
    window.addEventListener("resize", resizeCanvas, { passive: true });
})();