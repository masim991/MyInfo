const canvas = document.getElementById('intro-canvas');
const introText = document.getElementById('intro-text');
const ctx = canvas.getContext('2d');

let width, height;
let particles = [];
const particleCount = 200; // Number of particles
const mouse = { x: null, y: null };
let hue = 0; // Starting hue for rainbow effect

// Resize canvas to fill screen
function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    initParticles();
}

// Particle Class
class Particle {
    constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 1; // Slow random movement
        this.vy = (Math.random() - 0.5) * 1;
        this.size = Math.random() * 2 + 1; // Random size
        this.baseX = this.x;
        this.baseY = this.y;
        this.density = (Math.random() * 30) + 1;
        this.color = `hsl(${hue}, 100%, 50%)`; // Initial color
    }

    draw() {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
    }

    update() {
        // Mouse Repulsion Physics
        let dx = mouse.x - this.x;
        let dy = mouse.y - this.y;
        let distance = Math.sqrt(dx * dx + dy * dy);
        let forceDirectionX = dx / distance;
        let forceDirectionY = dy / distance;
        let maxDistance = 200; // Interaction radius
        let force = (maxDistance - distance) / maxDistance;
        let directionX = forceDirectionX * force * this.density;
        let directionY = forceDirectionY * force * this.density;

        if (distance < maxDistance) {
            // Repel
            this.x -= directionX * 5; // Strength of repulsion
            this.y -= directionY * 5;
        } else {
            // Return to original speed/drift
            if (this.x !== this.baseX) {
                let dx = this.x - this.baseX;
                this.x -= dx / 50; // Slowly return
            }
            if (this.y !== this.baseY) {
                let dy = this.y - this.baseY;
                this.y -= dy / 50;
            }
            // Add some random movement so it's not static
            this.x += this.vx;
            this.y += this.vy;
        }

        // Bounce off edges
        if (this.x < 0 || this.x > width) this.vx = -this.vx;
        if (this.y < 0 || this.y > height) this.vy = -this.vy;

        // Rainbow color cycle
        this.color = `hsl(${hue + this.x * 0.1 + this.y * 0.1}, 70%, 60%)`;

        this.draw();
    }
}

function initParticles() {
    particles = [];
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
}

function animate() {
    ctx.clearRect(0, 0, width, height); // usage of clearRect to clear canvas

    // Update hue for global color shift effect
    hue += 0.5;

    for (let i = 0; i < particles.length; i++) {
        particles[i].update();
    }
    requestAnimationFrame(animate);
}

// Event Listeners
window.addEventListener('resize', resize);

window.addEventListener('mousemove', (e) => {
    mouse.x = e.x;
    mouse.y = e.y;
});

// Clear mouse position when leaving window so particles don't get stuck repelled
window.addEventListener('mouseout', () => {
    mouse.x = undefined;
    mouse.y = undefined;
});

// Click to dismiss
function dismissIntro() {
    canvas.classList.add('fade-out');
    introText.classList.add('hidden');

    // Remove click listener so we don't re-trigger (though CSS pointer-events handles most of it)
    window.removeEventListener('click', dismissIntro);
}

// Listen on window to catch clicks anywhere
// Check if intro has already been shown
if (sessionStorage.getItem('introShown')) {
    // If shown, hide immediately
    canvas.style.display = 'none';
    introText.style.display = 'none';
    // No need to animate or listen for clicks
} else {
    // If first time, initialization
    resize();
    animate();

    // Set flag
    sessionStorage.setItem('introShown', 'true');

    // Listen on window to catch clicks anywhere
    window.addEventListener('click', dismissIntro);
}
