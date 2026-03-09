// --- 1. CONFIGURAÇÃO CUSTOM CURSOR E PROGRESS BAR ---
const cursorDot = document.querySelector('.cursor-dot');
const cursorOutline = document.querySelector('.cursor-outline');
const progressBar = document.getElementById("myBar");
const fullpage = document.getElementById('fullpage');
const navDots = document.querySelectorAll('.nav-dot');

let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;

window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // Position dot perfectly on cursor
    cursorDot.style.left = `${mouseX}px`;
    cursorDot.style.top = `${mouseY}px`;
    
    // Delay outline slightly using request animation for smoothness
    cursorOutline.animate({
        left: `${mouseX}px`,
        top: `${mouseY}px`
    }, { duration: 500, fill: "forwards" });
});

// Cursor Hover Effects
const interactives = document.querySelectorAll('a, button, .hover-lift, .interactive-card, .zoom-effect');
interactives.forEach(el => {
    el.addEventListener('mouseenter', () => {
        cursorOutline.style.transform = 'translate(-50%, -50%) scale(1.5)';
        cursorOutline.style.backgroundColor = 'rgba(227, 6, 19, 0.1)';
        cursorOutline.style.border = '2px solid transparent';
    });
    el.addEventListener('mouseleave', () => {
        cursorOutline.style.transform = 'translate(-50%, -50%) scale(1)';
        cursorOutline.style.backgroundColor = 'transparent';
        cursorOutline.style.border = '2px solid rgba(227, 6, 19, 0.5)';
    });
});

// Scroll Events: Progress Bar & UI update
fullpage.addEventListener('scroll', () => {
    let scrollLeft = fullpage.scrollLeft;
    let maxScroll = fullpage.scrollWidth - fullpage.clientWidth;
    let scrolled = (scrollLeft / maxScroll) * 100;
    progressBar.style.width = scrolled + "%";

    let index = Math.round(scrollLeft / window.innerWidth);
    navDots.forEach(dot => dot.classList.remove('active'));
    if(navDots[index]) navDots[index].classList.add('active');
});

// Horizontal Scroll via Wheel
fullpage.addEventListener('wheel', (e) => {
    if (e.deltaY !== 0 && window.innerWidth > 1024) {
        if (Math.abs(e.deltaX) === 0) {
            e.preventDefault();
            fullpage.scrollBy({
                left: e.deltaY > 0 ? window.innerWidth : -window.innerWidth,
                behavior: 'smooth'
            });
        }
    }
}, {passive: false});

// Click on Nav Dots jumps to section
navDots.forEach((dot, idx) => {
    dot.addEventListener('click', (e) => {
        e.preventDefault();
        fullpage.scrollTo({
            left: idx * window.innerWidth,
            behavior: 'smooth'
        });
    });
});


// --- 2. CONFIGURAÇÃO THREE.JS (Restaurando as Cruzadas Suiças + Partículas) ---
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xfafafa, 0.015);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 20;

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
container.appendChild(renderer.domElement);

// ILUMINAÇÃO
const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5);
directionalLight.position.set(5, 10, 7);
scene.add(directionalLight);

const redAccentLight = new THREE.PointLight(0xE30613, 2, 50);
redAccentLight.position.set(-10, 0, 10);
scene.add(redAccentLight);

const elementsGroup = new THREE.Group();
scene.add(elementsGroup);

// --- 2A. ANÉIS ESTRUTURAIS ---
function createRing(radius, tube, color, opacity, rotationSpeedX, rotationSpeedY) {
    const geometry = new THREE.TorusGeometry(radius, tube, 16, 100);
    const material = new THREE.MeshPhongMaterial({ 
        color: color, transparent: true, opacity: opacity, shininess: 100
    });
    const ring = new THREE.Mesh(geometry, material);
    ring.userData = { rsX: rotationSpeedX, rsY: rotationSpeedY };
    elementsGroup.add(ring);
    return ring;
}

const rings = [
    createRing(8, 0.05, 0xE30613, 0.6, 0.005, 0.002),
    createRing(10, 0.02, 0x4a5568, 0.3, -0.002, 0.004)
];

// --- 2B. CRUZES SUÍÇAS FLUTUANTES (RESTORED) ---
const crossGroup = new THREE.Group();
// Create cross geometry shapes using boxes
const box1 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.25, 0.1), new THREE.MeshLambertMaterial({color: 0xffffff}));
const box2 = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.8, 0.1), new THREE.MeshLambertMaterial({color: 0xffffff}));
crossGroup.add(box1);
crossGroup.add(box2);

// Add a glowing red background slightly behind the cross
const bgBox = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, 0.05), new THREE.MeshBasicMaterial({color: 0xE30613, transparent: true, opacity: 0.8}));
bgBox.position.z = -0.06;
crossGroup.add(bgBox);

const crosses = [];
const crossesCount = 35; // Number of floating crosses

for(let i = 0; i < crossesCount; i++) {
    const crossInstance = crossGroup.clone();
    
    // Distribute them spherically
    const r = 5 + Math.random() * 12; // Between radius 5 and 17
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos((Math.random() * 2) - 1);
    
    crossInstance.position.x = r * Math.sin(phi) * Math.cos(theta);
    crossInstance.position.y = r * Math.sin(phi) * Math.sin(theta);
    crossInstance.position.z = r * Math.cos(phi);
    
    // Random initial rotation
    crossInstance.rotation.x = Math.random() * Math.PI;
    crossInstance.rotation.y = Math.random() * Math.PI;
    
    // Store rotation speed
    crossInstance.userData = {
        rx: (Math.random() - 0.5) * 0.02,
        ry: (Math.random() - 0.5) * 0.02,
        rz: (Math.random() - 0.5) * 0.02
    };

    elementsGroup.add(crossInstance);
    crosses.push(crossInstance);
}


// --- 2C. SISTEMA DE PARTÍCULAS SHADER (Fundo sutil) ---
const particleCount = 600;
const geometry = new THREE.BufferGeometry();
const positions = new Float32Array(particleCount * 3);
const scales = new Float32Array(particleCount);

for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 80;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 80;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 80;
    scales[i] = Math.random();
}

geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
geometry.setAttribute('scale', new THREE.BufferAttribute(scales, 1));

const material = new THREE.ShaderMaterial({
    uniforms: {
        color: { value: new THREE.Color(0xE30613) },
        time: { value: 0 },
        mouse: { value: new THREE.Vector3(0,0,0) }
    },
    vertexShader: `
        uniform float time;
        uniform vec3 mouse;
        attribute float scale;
        varying vec3 vPosition;
        void main() {
            vec3 pos = position;
            float dist = distance(pos.xy, mouse.xy);
            float influence = max(0.0, 15.0 - dist) / 15.0; 
            
            vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
            gl_PointSize = scale * (15.0 + influence * 30.0) * (10.0 / -mvPosition.z);
            gl_Position = projectionMatrix * mvPosition;
            vPosition = pos;
        }
    `,
    fragmentShader: `
        uniform vec3 color;
        varying vec3 vPosition;
        void main() {
            float dist = length(gl_PointCoord - vec2(0.5));
            if (dist > 0.5) discard;
            float alpha = 1.0 - (dist * 2.0);
            vec3 finalColor = mix(color, vec3(0.5), (vPosition.z + 40.0) / 80.0);
            gl_FragColor = vec4(finalColor, alpha * 0.4);
        }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
});

const particles = new THREE.Points(geometry, material);
scene.add(particles);

// Posicionamento base do grupo
elementsGroup.position.x = 8;
elementsGroup.position.y = 0;

// Responsividade
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    if(window.innerWidth < 1024) {
        elementsGroup.position.x = 0;
        elementsGroup.position.y = 5;
    } else {
        elementsGroup.position.x = 8;
        elementsGroup.position.y = 0;
    }
});
window.dispatchEvent(new Event('resize'));

const raycasterVector = new THREE.Vector3();
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    const elapsedTime = clock.getElapsedTime();

    // Rotação anéis
    rings.forEach(ring => {
        ring.rotation.x += ring.userData.rsX;
        ring.rotation.y += ring.userData.rsY;
    });

    // Rotação das cruzes flutuantes e levitação senoidal
    crosses.forEach((cross, i) => {
        cross.rotation.x += cross.userData.rx;
        cross.rotation.y += cross.userData.ry;
        cross.rotation.z += cross.userData.rz;
        
        // Gentle bobble up and down
        cross.position.y += Math.sin(elapsedTime + i) * 0.005;
    });

    // Atualiza Shaders 
    material.uniforms.time.value = elapsedTime;
    raycasterVector.x = (mouseX / window.innerWidth) * 40 - 20;
    raycasterVector.y = -(mouseY / window.innerHeight) * 40 + 20;
    material.uniforms.mouse.value.lerp(raycasterVector, 0.1);

    // Parallax & Mouse follow
    camera.position.x = (fullpage.scrollLeft * 0.005);
    camera.position.y += (-((mouseY / window.innerHeight) - 0.5) * 2 - camera.position.y) * 0.05;
    elementsGroup.rotation.y = elapsedTime * 0.05;

    particles.rotation.y = elapsedTime * 0.02;

    renderer.render(scene, camera);
}
animate();


// --- 3. INTERSECTION OBSERVER E GSAP APARIÇÕES ---
const observerOptions = {
    root: fullpage,
    rootMargin: '0px',
    threshold: 0.2
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const animatedElements = entry.target.querySelectorAll('.fade-in, .slide-in');
            if(window.gsap) {
                gsap.to(animatedElements, {
                    y: 0, x: 0, opacity: 1, duration: 1, stagger: 0.15,
                    ease: "power3.out", overwrite: "auto"
                });
            } else {
                animatedElements.forEach(el => el.classList.add('visible'));
            }
        }
    });
}, observerOptions);

document.querySelectorAll('.section').forEach(section => {
    observer.observe(section);
});

// Init load
setTimeout(() => {
    if(window.gsap) {
        gsap.to(document.querySelector('#home').querySelectorAll('.fade-in, .slide-in'), {
            y: 0, opacity: 1, duration: 1.5, stagger: 0.2, ease: "power4.out"
        });
    } else {
        document.querySelector('#home').querySelectorAll('.fade-in, .slide-in').forEach(el => el.classList.add('visible'));
    }
}, 300);
