import * as THREE from '../../vendor/three.module.min.js';

export function createNodeMeshes(atlas) {
  return {
    group: new THREE.Group(),
    map: new Map(),
    atlas,
  };
}

function buildNodeMesh(node, atlas) {
  const g = new THREE.Group();
  if (node.kind === 'sunglass_vein') {
    const mat = new THREE.MeshStandardMaterial({ color: '#f3b654', emissive: '#a86416', emissiveIntensity: 0.45, roughness: 0.25, flatShading: true });
    for (let i = 0; i < 3; i++) {
      const shard = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.35 + i * 0.25, 5), mat);
      shard.position.set((i - 1) * 0.38, 0.62, (i % 2) * 0.22);
      shard.rotation.z = (i - 1) * 0.28;
      shard.castShadow = true;
      g.add(shard);
    }
  } else if (node.kind === 'copper_rock') {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 0), new THREE.MeshStandardMaterial({ color: '#8f5236', map: atlas?.terracotta || null, flatShading: true }));
    rock.position.y = 0.55;
    rock.castShadow = true;
    const vein = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), new THREE.MeshStandardMaterial({ color: '#d48e48', metalness: 0.5, roughness: 0.35 }));
    vein.position.set(0.32, 0.72, 0.25);
    g.add(rock, vein);
  } else if (node.kind === 'reeds') {
    const mat = new THREE.MeshStandardMaterial({ color: '#5b9c54', map: atlas?.reed || null, flatShading: true });
    for (let i = 0; i < 5; i++) {
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 1.55, 5), mat);
      const a = (i / 5) * Math.PI * 2;
      stalk.position.set(Math.cos(a) * 0.32, 0.75, Math.sin(a) * 0.32);
      stalk.rotation.z = Math.cos(a) * 0.22;
      g.add(stalk);
    }
  } else if (node.kind === 'dates_palm') {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 2.2, 6), new THREE.MeshStandardMaterial({ color: '#7c4128', flatShading: true }));
    trunk.position.y = 1.1;
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.0, 6), new THREE.MeshStandardMaterial({ color: '#4a8c56', flatShading: true }));
    crown.position.y = 2.3;
    g.add(trunk, crown);
  } else if (node.kind === 'obsidian_spire') {
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.9, 5), new THREE.MeshStandardMaterial({ color: '#2b2c3d', emissive: '#1e3545', emissiveIntensity: 0.35, roughness: 0.2, flatShading: true }));
    spire.position.y = 0.92;
    spire.castShadow = true;
    g.add(spire);
  } else if (node.kind === 'salt_crust') {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.45, 1.1), new THREE.MeshStandardMaterial({ color: '#f3ebda', roughness: 0.65, flatShading: true }));
    slab.position.y = 0.22;
    g.add(slab);
  } else {
    const flint = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 0), new THREE.MeshStandardMaterial({ color: '#7a746c', roughness: 0.85, flatShading: true }));
    flint.position.y = 0.48;
    flint.castShadow = true;
    g.add(flint);
  }
  return g;
}

export function syncNodeMeshes(manager, nodes = [], time = 0) {
  if (!manager) return;
  for (const node of nodes) {
    if (!node) continue;
    let mesh = manager.map.get(node.id);
    if (!mesh) {
      mesh = buildNodeMesh(node, manager.atlas);
      mesh.position.set(node.x, node.y || 0, node.z);
      mesh.rotation.y = node.rotation || 0;
      const sc = node.scale || 1;
      mesh.scale.set(sc, sc, sc);
      manager.map.set(node.id, mesh);
      manager.group.add(mesh);
    }
    mesh.visible = !node.depleted;
    if (!node.depleted && node.hp < node.maxHp) {
      mesh.rotation.z = Math.sin(time * 24) * 0.08;
    } else {
      mesh.rotation.z = 0;
    }
  }
}
