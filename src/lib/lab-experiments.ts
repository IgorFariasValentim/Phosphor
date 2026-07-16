export interface LabExperiment {
  slug: string;
  title: string;
  description: string;
  tags: string[];
  writeup: string;
}

// Adding an experiment = one entry here + one component in src/components/islands/,
// referenced by slug in src/pages/lab/[slug].astro.
export const labExperiments: LabExperiment[] = [
  {
    slug: "phosphor-orb",
    title: "Phosphor Orb",
    description: "Uma nuvem de pontos e um núcleo pulsante, com bloom sintonizado no verde-fósforo.",
    tags: ["r3f", "three.js", "bloom", "shaders"],
    writeup: `Um núcleo esférico e ~2200 partículas distribuídas numa casca esférica, girando devagar em
torno do centro. O brilho vem inteiramente de post-processing — um passe de Bloom do
@react-three/postprocessing sintonizado no mesmo verde-fósforo do resto do site (#6EF7A5), com
threshold de luminância baixo o suficiente pra só o núcleo e as partículas mais próximas da câmera
acenderem.

Sem OrbitControls: a rotação é automática e propositalmente lenta (0.08 rad/s no eixo Y), pra ficar
mais wallpaper do que brinquedo. Com \`prefers-reduced-motion: reduce\`, a rotação para
completamente e a cena renderiza como still — nenhum frame extra é agendado.`,
  },
];
