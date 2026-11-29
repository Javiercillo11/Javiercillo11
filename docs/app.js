import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// Interactive 3D bat-shaped emblem. If WebGL is unavailable, the rest of the portfolio still works.
const canvas = document.querySelector('#bat-scene');
if (canvas) {
  try {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0, 7);
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    const group = new THREE.Group();
    scene.add(group);

    const shape = new THREE.Shape();
    shape.moveTo(0, 1.15);
    shape.bezierCurveTo(-.45, .55, -1.55, 1.05, -2.35, .55);
    shape.bezierCurveTo(-1.85, .15, -1.8, -.35, -1.25, -.78);
    shape.lineTo(-.72, -.35); shape.lineTo(-.48, -1.05);
    shape.lineTo(0, -.62); shape.lineTo(.48, -1.05);
    shape.lineTo(.72, -.35); shape.lineTo(1.25, -.78);
    shape.bezierCurveTo(1.8, -.35, 1.85, .15, 2.35, .55);
    shape.bezierCurveTo(1.55, 1.05, .45, .55, 0, 1.15);
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: .22, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: .07, bevelThickness: .06 });
    geometry.center();
    const emblem = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: 0xb9c2ce, metalness: .82, roughness: .24 }));
    group.add(emblem);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.65, .012, 8, 120), new THREE.MeshBasicMaterial({ color: 0x778392, transparent: true, opacity: .6 }));
    ring.rotation.x = .18; group.add(ring);
    scene.add(new THREE.AmbientLight(0xffffff, 1.25));
    const key = new THREE.DirectionalLight(0xffffff, 3.2); key.position.set(3, 4, 6); scene.add(key);
    const rim = new THREE.PointLight(0x8294aa, 18, 12); rim.position.set(-3, -1, 3); scene.add(rim);

    let targetX = 0, targetY = 0, dragging = false, lastX = 0, lastY = 0;
    canvas.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; lastY = e.clientY; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointerup', () => dragging = false);
    canvas.addEventListener('pointercancel', () => dragging = false);
    canvas.addEventListener('pointermove', e => {
      if (!dragging) return;
      targetY += (e.clientX - lastX) * .008; targetX += (e.clientY - lastY) * .008;
      lastX = e.clientX; lastY = e.clientY;
    });
    const resize = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    };
    new ResizeObserver(resize).observe(canvas); resize();
    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      if (!dragging) targetY += .0025;
      group.rotation.y += (targetY - group.rotation.y) * .045;
      group.rotation.x += (targetX + Math.sin(t * .5) * .08 - group.rotation.x) * .045;
      ring.rotation.z = t * .08;
      renderer.render(scene, camera);
    }
    animate();
  } catch (error) {
    console.warn('3D scene could not start; portfolio content remains available.', error);
  }
}

// Small simulated terminal: commands are local and do not execute system commands.
const output = document.querySelector('#terminal-output');
const form = document.querySelector('#terminal-form');
const input = document.querySelector('#command');
const commands = {
  help: 'AVAILABLE COMMANDS\n  about      Identity file\n  projects   Open case files\n  skills     Technical arsenal\n  contact    Communication channel\n  clear      Clear terminal',
  about: 'CODENAME: JAVIERCILLO11\nROLE: SOFTWARE DEVELOPER\nDIRECTIVE: LEARN / BUILD / REPEAT',
  projects: 'CASE FILES\n  ARCADESIMULATOR3D  — github.com/Javiercillo11/ArcadeSimulator3D\n  GESTION-USUARIOS   — github.com/Javiercillo11/Gestion-Usuarios-Java-Angular\n  POKEDEX-JAVASCRIPT — github.com/Javiercillo11/Pokedex-JavaScript',
  skills: 'ARSENAL: Angular / TypeScript / JavaScript / PHP / Python / Node.js / Symfony / MySQL / MongoDB / Firebase / Git / Linux',
  contact: 'SIGNAL: fjsanchezv2001@gmail.com\nGITHUB: github.com/Javiercillo11',
};
form?.addEventListener('submit', event => {
  event.preventDefault();
  const command = input.value.trim().toLowerCase();
  if (!command) return;
  if (command === 'clear') { output.innerHTML = ''; input.value = ''; return; }
  const response = commands[command] || `Command not found: ${command}. Type "help" to see available commands.`;
  const line = document.createElement('p'); line.textContent = `visitor@gotham:~$ ${command}`;
  const result = document.createElement('p'); result.textContent = response; result.style.whiteSpace = 'pre-line'; result.style.color = '#aeb8c5';
  output.append(line, result);
  output.scrollTop = output.scrollHeight;
  input.value = '';
});
document.querySelector('#year').textContent = new Date().getFullYear();
