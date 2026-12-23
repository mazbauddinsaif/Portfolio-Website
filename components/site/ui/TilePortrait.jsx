'use client';
import { useEffect, useRef } from 'react';
import { preload } from 'react-dom';
import { buildTiles, FLOATS_PER_TILE } from './tileMosaic';
import { FRAGMENT, VERTEX } from './tileShaders';

const PHOTO = '/hero/portrait.webp';
const TILES = '/hero/project-tiles.webp';

function loadImage(src) {
  const image = new Image();
  image.src = src;
  return image.decode().then(() => image);
}

function createProgram(gl) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) || 'Portrait shader did not link');
  }
  return program;
}

/* Draws the portrait into `canvas`, which covers the whole hero so tiles can scatter past
   the photo box. Returns a clean-up function. */
function startPortrait({ canvas, box, photo, tiles, still }) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) throw new Error('WebGL2 is not available');

  const program = createProgram(gl);
  gl.useProgram(program);
  const uniform = Object.fromEntries(
    ['uView', 'uBox', 'uDpr', 'uTime', 'uScroll', 'uDark', 'uPush', 'uMouse'].map((name) => [
      name,
      gl.getUniformLocation(program, name),
    ])
  );

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  let offset = 0;
  [3, 3, 4, 2].forEach((length, index) => {
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index, length, gl.FLOAT, false, FLOATS_PER_TILE * 4, offset * 4);
    offset += length;
  });

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tiles);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const root = document.documentElement;
  const mouse = { x: -999, y: -999, tx: -999, ty: -999, push: 0, on: false };
  let count = 0;
  let builtFor = 0;
  let dark = root.classList.contains('dark') ? 1 : 0;
  let frame = 0;
  let visible = true;
  let last = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const area = canvas.getBoundingClientRect();
    const photoBox = box.getBoundingClientRect();
    if (!area.width || !photoBox.width) return;
    canvas.width = Math.round(area.width * dpr);
    canvas.height = Math.round(area.height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uniform.uView, area.width, area.height);
    gl.uniform4f(uniform.uBox, photoBox.left - area.left, photoBox.top - area.top, photoBox.width, photoBox.height);
    gl.uniform1f(uniform.uDpr, dpr);
    if (Math.abs(photoBox.width - builtFor) > 40) {
      const data = buildTiles(photo, photoBox.width, photoBox.width < 420 ? 2 : 2.5);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      count = data.length / FLOATS_PER_TILE;
      builtFor = photoBox.width;
    }
  };

  const draw = (now) => {
    frame = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0);
    last = now;
    const ease = 1 - Math.exp(-dt * 9);
    mouse.x += (mouse.tx - mouse.x) * ease;
    mouse.y += (mouse.ty - mouse.y) * ease;
    mouse.push += ((mouse.on ? 1 : 0) - mouse.push) * ease;
    const target = root.classList.contains('dark') ? 1 : 0;
    dark = still ? target : dark + (target - dark) * ease;

    gl.uniform1f(uniform.uTime, still ? 0 : now / 1000);
    gl.uniform1f(uniform.uScroll, still ? 0 : Math.min(1, window.scrollY / (canvas.clientHeight || 1)));
    gl.uniform1f(uniform.uDark, dark);
    gl.uniform1f(uniform.uPush, still ? 0 : mouse.push);
    gl.uniform2f(uniform.uMouse, mouse.x, mouse.y);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, count);
    if (!still) request();
  };
  const request = () => {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
  };

  const onMove = (e) => {
    if (e.pointerType === 'touch') return;
    const area = canvas.getBoundingClientRect();
    mouse.tx = e.clientX - area.left;
    mouse.ty = e.clientY - area.top;
    if (!mouse.on) {
      mouse.x = mouse.tx;
      mouse.y = mouse.ty;
    }
    mouse.on = true;
  };
  const onLeave = () => {
    mouse.on = false;
  };
  const onVisibility = () => {
    last = 0;
    request();
  };

  const sizes = new ResizeObserver(() => {
    resize();
    request();
  });
  sizes.observe(canvas);
  sizes.observe(box);
  const inView = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    onVisibility();
  });
  inView.observe(canvas);
  const theme = new MutationObserver(request);
  theme.observe(root, { attributes: true, attributeFilter: ['class'] });
  const hero = canvas.parentElement;
  hero.addEventListener('pointermove', onMove);
  hero.addEventListener('pointerleave', onLeave);
  document.addEventListener('visibilitychange', onVisibility);

  resize();
  request();

  return () => {
    cancelAnimationFrame(frame);
    visible = false;
    sizes.disconnect();
    inView.disconnect();
    theme.disconnect();
    hero.removeEventListener('pointermove', onMove);
    hero.removeEventListener('pointerleave', onLeave);
    document.removeEventListener('visibilitychange', onVisibility);
    gl.deleteBuffer(buffer);
    gl.deleteTexture(texture);
    gl.deleteProgram(program);
  };
}

/* The portrait, assembled from tiles cut out of project screenshots. `boxRef` marks where
   the finished photo sits. Reduced motion gets the finished mosaic straight away, and a
   browser without WebGL2 gets the plain photo. */
export default function TilePortrait({ boxRef, still, onFallback }) {
  const canvasRef = useRef(null);
  // Fetched with the page itself, so the portrait is there as early as possible.
  preload(PHOTO, { as: 'image' });
  preload(TILES, { as: 'image' });

  useEffect(() => {
    let stop;
    let cancelled = false;
    const canvas = canvasRef.current;
    const lost = (e) => {
      e.preventDefault();
      onFallback();
    };
    canvas.addEventListener('webglcontextlost', lost);
    Promise.all([loadImage(PHOTO), loadImage(TILES)])
      .then(([photo, tiles]) => {
        if (!cancelled) stop = startPortrait({ canvas, box: boxRef.current, photo, tiles, still });
      })
      .catch(() => {
        if (!cancelled) onFallback();
      });
    return () => {
      cancelled = true;
      canvas.removeEventListener('webglcontextlost', lost);
      stop?.();
    };
  }, [boxRef, still, onFallback]);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />;
}
