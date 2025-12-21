import * as THREE from 'three';

// ===================================
// Three.js Scene Setup
// ===================================
class ParticleScene {
    constructor() {
        this.canvas = document.getElementById('webgl');
        this.scene = new THREE.Scene();
        this.clock = new THREE.Clock();
        this.mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
        this.scrollY = 0;
        
        this.init();
    }
    
    init() {
        this.setupCamera();
        this.setupRenderer();
        this.createParticles();
        this.createGeometricShapes();
        this.setupEventListeners();
        this.animate();
    }
    
    setupCamera() {
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.z = 30;
    }
    
    setupRenderer() {
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            alpha: true,
            antialias: true
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    }
    
    createParticles() {
        const particlesCount = 2000;
        const positions = new Float32Array(particlesCount * 3);
        const colors = new Float32Array(particlesCount * 3);
        
        const colorPrimary = new THREE.Color(0x6366f1);
        const colorAccent = new THREE.Color(0x22d3ee);
        
        for (let i = 0; i < particlesCount; i++) {
            const i3 = i * 3;
            
            // Position - spread in 3D space
            positions[i3] = (Math.random() - 0.5) * 100;
            positions[i3 + 1] = (Math.random() - 0.5) * 100;
            positions[i3 + 2] = (Math.random() - 0.5) * 50;
            
            // Color - interpolate between primary and accent
            const mixRatio = Math.random();
            const color = colorPrimary.clone().lerp(colorAccent, mixRatio);
            colors[i3] = color.r;
            colors[i3 + 1] = color.g;
            colors[i3 + 2] = color.b;
        }
        
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
        const material = new THREE.PointsMaterial({
            size: 0.15,
            vertexColors: true,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending,
            sizeAttenuation: true
        });
        
        this.particles = new THREE.Points(geometry, material);
        this.scene.add(this.particles);
        
        // Store original positions for animation
        this.particlePositions = positions;
    }
    
    createGeometricShapes() {
        this.shapes = [];
        
        // Create floating geometric shapes
        const shapesData = [
            { geometry: new THREE.IcosahedronGeometry(2, 0), position: [-15, 10, -10], color: 0x6366f1 },
            { geometry: new THREE.OctahedronGeometry(1.5, 0), position: [18, -8, -15], color: 0x22d3ee },
            { geometry: new THREE.TetrahedronGeometry(1.8, 0), position: [-20, -15, -8], color: 0x818cf8 },
            { geometry: new THREE.TorusGeometry(1.5, 0.5, 8, 20), position: [15, 15, -12], color: 0x6366f1 },
            { geometry: new THREE.DodecahedronGeometry(1.2, 0), position: [-8, -20, -10], color: 0x22d3ee },
        ];
        
        shapesData.forEach((data, index) => {
            const material = new THREE.MeshBasicMaterial({
                color: data.color,
                wireframe: true,
                transparent: true,
                opacity: 0.3
            });
            
            const mesh = new THREE.Mesh(data.geometry, material);
            mesh.position.set(...data.position);
            mesh.userData = {
                originalPosition: [...data.position],
                rotationSpeed: {
                    x: 0.001 + Math.random() * 0.002,
                    y: 0.001 + Math.random() * 0.002,
                    z: 0.001 + Math.random() * 0.001
                },
                floatSpeed: 0.5 + Math.random() * 0.5,
                floatOffset: Math.random() * Math.PI * 2
            };
            
            this.shapes.push(mesh);
            this.scene.add(mesh);
        });
    }
    
    setupEventListeners() {
        // Resize handler
        window.addEventListener('resize', () => this.onResize());
        
        // Mouse movement
        window.addEventListener('mousemove', (e) => {
            this.mouse.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
            this.mouse.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
        });
        
        // Touch movement for mobile
        window.addEventListener('touchmove', (e) => {
            if (e.touches.length > 0) {
                this.mouse.targetX = (e.touches[0].clientX / window.innerWidth - 0.5) * 2;
                this.mouse.targetY = (e.touches[0].clientY / window.innerHeight - 0.5) * 2;
            }
        });
        
        // Scroll
        window.addEventListener('scroll', () => {
            this.scrollY = window.scrollY;
        });
    }
    
    onResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    }
    
    animate() {
        const elapsedTime = this.clock.getElapsedTime();
        
        // Smooth mouse following
        this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.05;
        this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.05;
        
        // Animate particles
        if (this.particles) {
            this.particles.rotation.y = elapsedTime * 0.02;
            this.particles.rotation.x = elapsedTime * 0.01;
            
            // Mouse influence on particles
            this.particles.rotation.x += this.mouse.y * 0.1;
            this.particles.rotation.y += this.mouse.x * 0.1;
            
            // Scroll influence
            this.particles.position.y = this.scrollY * 0.01;
        }
        
        // Animate geometric shapes
        this.shapes.forEach((shape, index) => {
            const userData = shape.userData;
            
            // Rotation
            shape.rotation.x += userData.rotationSpeed.x;
            shape.rotation.y += userData.rotationSpeed.y;
            shape.rotation.z += userData.rotationSpeed.z;
            
            // Floating animation
            const floatY = Math.sin(elapsedTime * userData.floatSpeed + userData.floatOffset) * 2;
            const floatX = Math.cos(elapsedTime * userData.floatSpeed * 0.5 + userData.floatOffset) * 1;
            
            shape.position.y = userData.originalPosition[1] + floatY;
            shape.position.x = userData.originalPosition[0] + floatX;
            
            // Mouse influence
            shape.position.x += this.mouse.x * 2;
            shape.position.y -= this.mouse.y * 2;
            
            // Scroll parallax
            shape.position.y -= this.scrollY * 0.02 * (index + 1) * 0.3;
        });
        
        // Camera subtle movement
        this.camera.position.x = this.mouse.x * 2;
        this.camera.position.y = -this.mouse.y * 2;
        this.camera.lookAt(this.scene.position);
        
        this.renderer.render(this.scene, this.camera);
        requestAnimationFrame(() => this.animate());
    }
}

// ===================================
// Navigation & UI
// ===================================
class Navigation {
    constructor() {
        this.navToggle = document.querySelector('.nav-toggle');
        this.mobileMenu = document.querySelector('.mobile-menu');
        this.mobileLinks = document.querySelectorAll('.mobile-menu-links a');
        this.navLinks = document.querySelectorAll('.nav-links a');
        
        this.init();
    }
    
    init() {
        // Mobile menu toggle
        this.navToggle?.addEventListener('click', () => this.toggleMenu());
        
        // Close menu on link click
        this.mobileLinks.forEach(link => {
            link.addEventListener('click', () => this.closeMenu());
        });
        
        // Active link on scroll
        this.setupScrollSpy();
    }
    
    toggleMenu() {
        this.navToggle.classList.toggle('active');
        this.mobileMenu.classList.toggle('active');
        document.body.style.overflow = this.mobileMenu.classList.contains('active') ? 'hidden' : '';
    }
    
    closeMenu() {
        this.navToggle.classList.remove('active');
        this.mobileMenu.classList.remove('active');
        document.body.style.overflow = '';
    }
    
    setupScrollSpy() {
        const sections = document.querySelectorAll('.section');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute('id');
                    this.setActiveLink(id);
                }
            });
        }, { threshold: 0.3 });
        
        sections.forEach(section => observer.observe(section));
    }
    
    setActiveLink(id) {
        this.navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${id}`) {
                link.classList.add('active');
            }
        });
    }
}

// ===================================
// Scroll Animations
// ===================================
class ScrollAnimations {
    constructor() {
        this.init();
    }
    
    init() {
        // Intersection Observer for fade-in animations
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.animationPlayState = 'running';
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);
        
        // Observe animatable elements
        const animatableElements = document.querySelectorAll(
            '.section-title, .interest-card, .work-card, .stat-card, .social-link'
        );
        
        animatableElements.forEach(el => {
            el.style.animationPlayState = 'paused';
            observer.observe(el);
        });
    }
}

// ===================================
// Smooth Scroll
// ===================================
class SmoothScroll {
    constructor() {
        this.init();
    }
    
    init() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                
                if (target) {
                    const headerOffset = 80;
                    const elementPosition = target.getBoundingClientRect().top;
                    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                    
                    window.scrollTo({
                        top: offsetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }
}

// ===================================
// Cursor Effects (Desktop Only)
// ===================================
class CursorEffect {
    constructor() {
        if (window.matchMedia('(pointer: fine)').matches) {
            this.init();
        }
    }
    
    init() {
        // Add subtle glow to interactive elements on hover
        const interactiveElements = document.querySelectorAll('a, button, .interest-card, .work-card, .stat-card');
        
        interactiveElements.forEach(el => {
            el.addEventListener('mouseenter', () => {
                el.style.transition = 'all 0.3s ease';
            });
        });
    }
}

// ===================================
// Initialize Everything
// ===================================
document.addEventListener('DOMContentLoaded', () => {
    // Initialize Three.js scene
    new ParticleScene();
    
    // Initialize UI components
    new Navigation();
    new ScrollAnimations();
    new SmoothScroll();
    new CursorEffect();
    
    // Console easter egg
    console.log(
        '%c👋 Hey there, fellow developer!',
        'color: #6366f1; font-size: 16px; font-weight: bold;'
    );
    console.log(
        '%cThis site was crafted with Three.js and vanilla JavaScript.',
        'color: #22d3ee; font-size: 12px;'
    );
});

// ===================================
// Performance: Reduce animations on low-end devices
// ===================================
if (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4) {
    document.documentElement.style.setProperty('--transition-base', '150ms');
}

// Pause animations when tab is not visible
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        document.body.classList.add('reduce-motion');
    } else {
        document.body.classList.remove('reduce-motion');
    }
});
