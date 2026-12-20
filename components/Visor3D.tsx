"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

/** Visor 3D de un STL guardado como archivo de la app. Se gira con el dedo o el mouse; con dos dedos / rueda se acerca. */
export default function Visor3D({ archivoId }: { archivoId: string }) {
  const caja = useRef<HTMLDivElement>(null);
  const [estado, setEstado] = useState<"cargando" | "listo" | "error">("cargando");

  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    const render = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    render.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.appendChild(render.domElement);
    const escena = new THREE.Scene();
    const camara = new THREE.PerspectiveCamera(40, 1, 0.1, 10000);
    escena.add(new THREE.HemisphereLight(0xffffff, 0x556070, 1.6));
    const luz = new THREE.DirectionalLight(0xffffff, 1.6);
    luz.position.set(1, 2, 3);
    camara.add(luz);
    escena.add(camara);
    const controles = new OrbitControls(camara, render.domElement);
    controles.enableDamping = true;

    const ajustar = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      render.setSize(w, h);
      camara.aspect = w / h;
      camara.updateProjectionMatrix();
    };
    ajustar();
    const observador = new ResizeObserver(ajustar);
    observador.observe(el);

    let vivo = true;
    let marco = 0;
    new STLLoader().load(
      `/archivos/${archivoId}`,
      (geometria) => {
        if (!vivo) return;
        geometria.computeVertexNormals();
        geometria.center();
        geometria.computeBoundingSphere();
        const radio = geometria.boundingSphere?.radius || 1;
        const malla = new THREE.Mesh(geometria, new THREE.MeshStandardMaterial({ color: 0x9aa7b4, metalness: 0.5, roughness: 0.45 }));
        malla.rotation.x = -Math.PI / 2; // los STL de CAD suelen venir con Z hacia arriba
        escena.add(malla);
        camara.position.set(radio * 2.2, radio * 1.6, radio * 2.6);
        controles.update();
        setEstado("listo");
      },
      undefined,
      () => vivo && setEstado("error"),
    );

    const animar = () => {
      marco = requestAnimationFrame(animar);
      controles.update();
      render.render(escena, camara);
    };
    animar();

    return () => {
      vivo = false;
      cancelAnimationFrame(marco);
      observador.disconnect();
      controles.dispose();
      escena.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          (o.material as THREE.Material).dispose();
        }
      });
      render.dispose();
      render.domElement.remove();
    };
  }, [archivoId]);

  return (
    <div className="relative">
      <div ref={caja} className="w-full h-72 sm:h-96 rounded-lg border border-borde bg-superficie-2 touch-none" role="img" aria-label="Modelo 3D: girá con el dedo o el mouse" />
      {estado === "cargando" && <p className="absolute inset-0 grid place-items-center text-sm text-tenue pointer-events-none">Cargando el 3D…</p>}
      {estado === "error" && <p className="absolute inset-0 grid place-items-center text-sm text-falta font-semibold p-4 text-center">✕ No se pudo abrir este 3D. Probá descargarlo.</p>}
    </div>
  );
}
