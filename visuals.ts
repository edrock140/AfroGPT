// Class to manage a single particle in the visualization
class Particle {
    x: number;
    y: number;
    size: number;
    dx: number;
    dy: number;
    hue: number;
    
    constructor(x: number, y: number, dx: number, dy: number, size: number) {
        this.x = x;
        this.y = y;
        this.dx = dx;
        this.dy = dy;
        this.size = size;
        this.hue = Math.random() * 60 + 180; // Start in blues/cyans
    }
    
    /**
     * Draws the particle on the canvas.
     * @param ctx The canvas rendering context.
     */
    draw(ctx: CanvasRenderingContext2D) {
        const color = `hsl(${this.hue}, 100%, 70%)`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
        ctx.fillStyle = color;
        
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
        
        ctx.fill();

        ctx.shadowBlur = 0; // Reset for performance
    }
    
    /**
     * Updates the particle's position and handles bouncing off canvas edges.
     * @param canvasWidth The width of the canvas.
     * @param canvasHeight The height of the canvas.
     * @param motionForce A vector representing external forces from device motion.
     */
    update(canvasWidth: number, canvasHeight: number, motionForce: {x: number, y: number}) {
        if (this.x > canvasWidth || this.x < 0) {
            this.dx = -this.dx;
        }
        if (this.y > canvasHeight || this.y < 0) {
            this.dy = -this.dy;
        }
        
        // Apply motion force
        this.dx += motionForce.x;
        this.dy += motionForce.y;

        // Apply friction
        this.dx *= 0.97;
        this.dy *= 0.97;

        this.x += this.dx;
        this.y += this.dy;

        // Update hue for color shifting effect
        this.hue += 0.1;
        if (this.hue > 240) this.hue = 180;
    }
}

/**
 * Manages the entire canvas-based background visualization.
 */
export class Visuals {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private particles: Particle[] = [];
    private particleCount = 70;
    private connectDistance = 120;
    private lineColor = '121, 230, 243'; // accent-cyan
    private motionForce = { x: 0, y: 0 };

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d')!;
        this.resize();
        window.addEventListener('resize', this.resize.bind(this));
    }
    
    /**
     * Updates the motion force vector based on device sensor data.
     * @param gamma Left-to-right tilt.
     * @param beta Front-to-back tilt.
     */
    public updateMotion(gamma: number, beta: number) {
        this.motionForce.x = gamma;
        this.motionForce.y = beta;
    }

    /**
     * Initializes or re-initializes the particle array.
     */
    init() {
        this.particles = [];
        const area = this.canvas.width * this.canvas.height;
        this.particleCount = Math.floor(area / 20000); 

        for (let i = 0; i < this.particleCount; i++) {
            const size = Math.random() * 2 + 1;
            const x = Math.random() * this.canvas.width;
            const y = Math.random() * this.canvas.height;
            const dx = (Math.random() - 0.5) * 0.5;
            const dy = (Math.random() - 0.5) * 0.5;
            this.particles.push(new Particle(x, y, dx, dy, size));
        }
    }
    
    /**
     * The main animation loop, called recursively with requestAnimationFrame.
     */
    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.connect();
        for (const particle of this.particles) {
            particle.update(this.canvas.width, this.canvas.height, this.motionForce);
            particle.draw(this.ctx);
        }
        
        requestAnimationFrame(this.animate.bind(this));
    }

    /**
     * Draws lines between nearby particles to create a web-like effect.
     */
    connect() {
        let opacityValue = 1;
        for (let a = 0; a < this.particles.length; a++) {
            for (let b = a; b < this.particles.length; b++) {
                const distance = Math.sqrt(
                    (this.particles[a].x - this.particles[b].x) ** 2 +
                    (this.particles[a].y - this.particles[b].y) ** 2
                );

                if (distance < this.connectDistance) {
                    opacityValue = 1 - (distance / this.connectDistance);
                    this.ctx.strokeStyle = `rgba(${this.lineColor}, ${opacityValue * 0.5})`;
                    this.ctx.lineWidth = 1;
                    this.ctx.beginPath();
                    this.ctx.moveTo(this.particles[a].x, this.particles[a].y);
                    this.ctx.lineTo(this.particles[b].x, this.particles[b].y);
                    this.ctx.stroke();
                }
            }
        }
    }
    
    /**
     * Handles window resize events to make the canvas responsive.
     */
    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.init();
    }
}
