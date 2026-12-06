/**
 * CONFIGURACIÓN DEL UNIVERSO (archivo final)
 * ---------------------------------------------------------------------------
 * FOTOS: copia tus 8 fotos en la carpeta  public/images/  con estos nombres:
 *   galaxy-1.jpg  galaxy-2.jpg  ...  galaxy-8.jpg
 * (galaxy-1 = Galaxia del destino ... galaxy-8 = Galaxia del infinito).
 * Cada foto aparece en el CENTRO de su galaxia y también en el panel del recuerdo.
 * Si una foto no existe, se muestra un arte de respaldo.
 *
 * MÚSICA: public/audio/romantic-piano.mp3 (si no existe, suena un piano sintetizado).
 */
import { createRomanticArtDataURI } from '../lib/romanticArt.js';

export const INITIAL_UNIVERSE_CONFIG = {
  coupleNames: 'Alexandra & Yo',
mainTitle: 'NUESTRO UNIVERSO',
  welcomeSubtitle: 'He creado un cosmos infinito de galaxias para nosotros',
  mainQuote: '«En un universo infinito, mi lugar favorito siempre será contigo».',
  recipientName: 'ALEXANDRA',
  introLines: ['En esta inmensa galaxia,', 'entre millones', 'de estrellas,', 'te encontré a ti,'],
  // Si existe public/audio/romantic-piano.mp3 se usa; si no, piano sintetizado.
  audioFile: 'audio/romantic-piano.mp3',
  audioName: 'Nocturno Estelar (Piano)',
  galaxies: [
    {
      id: 'andromeda',
      galaxyType: 'spiral',
      arms: 2,
      name: 'Galaxia del destino',
      subtitle: 'El comienzo de nuestra historia',
      date: 'Galaxia 01 / 08',
      radius: 1.55,
      orbitRadius: 5.4,
      orbitSpeed: 0.22,
      rotationSpeed: 0.28,
      initialAngle: 0.3,
      orbitTilt: 0.08,
      axialTilt: 0.52,
      primaryColor: '#c084fc',
      secondaryColor: '#4c1d95',
      atmosphereColor: '#f3e8ff',
      message:
        'Entre millones de caminos, miles de estrellas y un universo infinito, la vida encontró la manera de cruzar nuestros caminos.',
      imageUrl: 'images/galaxy-1.jpg', // <-- TU FOTO: public/images/galaxy-1.jpg
      fallbackUrl: createRomanticArtDataURI({
        bg1: '#1e1b4b',
        bg2: '#581c87',
        accent: '#d8b4fe',
        glow: '#faf5ff',
        title: 'Galaxia del destino',
        motif: 'stars'
      })
    },
    {
      id: 'via-lactea',
      galaxyType: 'barred',
      arms: 4,
      name: 'Galaxia de tu sonrisa',
      subtitle: 'Tus sonrisas y momentos felices',
      date: 'Galaxia 02 / 08',
      radius: 1.75,
      orbitRadius: 8.6,
      orbitSpeed: 0.17,
      rotationSpeed: -0.24,
      initialAngle: 1.9,
      orbitTilt: -0.06,
      axialTilt: -0.44,
      primaryColor: '#38bdf8',
      secondaryColor: '#0c4a6e',
      atmosphereColor: '#e0f2fe',
      message:
        'Hay estrellas que iluminan el universo, pero ninguna tiene el brillo de tu sonrisa.',
      imageUrl: 'images/galaxy-2.jpg', // <-- TU FOTO: public/images/galaxy-2.jpg
      fallbackUrl: createRomanticArtDataURI({
        bg1: '#082f49',
        bg2: '#075985',
        accent: '#7dd3fc',
        glow: '#f0f9ff',
        title: 'Galaxia de tu sonrisa',
        motif: 'ocean'
      })
    },
    {
      id: 'sombrero',
      galaxyType: 'ring',
      arms: 2,
      name: 'Galaxia de los recuerdos',
      subtitle: 'Fotografías y aventuras juntos',
      date: 'Galaxia 03 / 08',
      radius: 1.65,
      orbitRadius: 11.8,
      orbitSpeed: 0.135,
      rotationSpeed: 0.22,
      initialAngle: 3.5,
      orbitTilt: 0.05,
      axialTilt: 0.62,
      primaryColor: '#fbbf24',
      secondaryColor: '#78350f',
      atmosphereColor: '#fef3c7',
      message:
        'Si cada recuerdo contigo fuera una estrella, tendría el universo más hermoso que jamás haya existido.',
      imageUrl: 'images/galaxy-3.jpg', // <-- TU FOTO: public/images/galaxy-3.jpg
      fallbackUrl: createRomanticArtDataURI({
        bg1: '#451a03',
        bg2: '#92400e',
        accent: '#fcd34d',
        glow: '#fffbeb',
        title: 'Galaxia de los recuerdos',
        motif: 'mountains'
      })
    },
    {
      id: 'remolino',
      galaxyType: 'spiral',
      arms: 3,
      name: 'Galaxia de la felicidad',
      subtitle: 'Los momentos divertidos y espontáneos',
      date: 'Galaxia 04 / 08',
      radius: 1.85,
      orbitRadius: 15.2,
      orbitSpeed: 0.11,
      rotationSpeed: 0.3,
      initialAngle: 5.1,
      orbitTilt: -0.07,
      axialTilt: -0.38,
      primaryColor: '#f43f5e',
      secondaryColor: '#881337',
      atmosphereColor: '#ffe4e6',
      message:
        'No necesito que todos mis días sean perfectos, solamente necesito encontrar un motivo para sonreír contigo.',
      imageUrl: 'images/galaxy-4.jpg', // <-- TU FOTO: public/images/galaxy-4.jpg
      fallbackUrl: createRomanticArtDataURI({
        bg1: '#4c0519',
        bg2: '#9f1239',
        accent: '#fda4af',
        glow: '#fff1f2',
        title: 'Galaxia de la felicidad',
        motif: 'mountains'
      })
    },
    {
      id: 'triangulo',
      galaxyType: 'spiral',
      arms: 4,
      name: 'Galaxia de los abrazos',
      subtitle: 'Abrazos, cariño y complicidad',
      date: 'Galaxia 05 / 08',
      radius: 1.5,
      orbitRadius: 18.4,
      orbitSpeed: 0.09,
      rotationSpeed: -0.26,
      initialAngle: 0.9,
      orbitTilt: 0.04,
      axialTilt: 0.48,
      primaryColor: '#2dd4bf',
      secondaryColor: '#115e59',
      atmosphereColor: '#ccfbf1',
      message:
        'Entre tantos lugares en el universo, tus brazos siempre serán mi lugar favorito.',
      imageUrl: 'images/galaxy-5.jpg', // <-- TU FOTO: public/images/galaxy-5.jpg
      fallbackUrl: createRomanticArtDataURI({
        bg1: '#042f2e',
        bg2: '#134e4a',
        accent: '#5eead4',
        glow: '#f0fdfa',
        title: 'Galaxia de los abrazos',
        motif: 'ocean'
      })
    },
    {
      id: 'centaurus',
      galaxyType: 'elliptical',
      arms: 2,
      name: 'Galaxia de mi corazón',
      subtitle: 'El amor que siento por ti',
      date: 'Galaxia 06 / 08',
      radius: 1.95,
      orbitRadius: 21.8,
      orbitSpeed: 0.072,
      rotationSpeed: 0.19,
      initialAngle: 2.7,
      orbitTilt: -0.05,
      axialTilt: 0.35,
      primaryColor: '#fb923c',
      secondaryColor: '#7c2d12',
      atmosphereColor: '#ffedd5',
      message:
        'No sé cómo explicarlo, pero desde que llegaste, hay una parte de mí que siempre te pertenece.',
      imageUrl: 'images/galaxy-6.jpg', // <-- TU FOTO: public/images/galaxy-6.jpg
      fallbackUrl: createRomanticArtDataURI({
        bg1: '#431407',
        bg2: '#9a3412',
        accent: '#fdba74',
        glow: '#fff7ed',
        title: 'Galaxia de mi corazón',
        motif: 'stars'
      })
    },
    {
      id: 'ojo-negro',
      galaxyType: 'ring',
      arms: 2,
      name: 'Galaxia de nuestros sueños',
      subtitle: 'Sueños, viajes y planes juntos',
      date: 'Galaxia 07 / 08',
      radius: 1.6,
      orbitRadius: 25.0,
      orbitSpeed: 0.058,
      rotationSpeed: -0.21,
      initialAngle: 4.3,
      orbitTilt: 0.06,
      axialTilt: -0.55,
      primaryColor: '#e879f9',
      secondaryColor: '#701a75',
      atmosphereColor: '#fae8ff',
      message:
        'Todavía existen miles de lugares que no conocemos y millones de recuerdos que nos esperan. Quiero descubrirlos contigo.',
      imageUrl: 'images/galaxy-7.jpg', // <-- TU FOTO: public/images/galaxy-7.jpg
      fallbackUrl: createRomanticArtDataURI({
        bg1: '#4a044e',
        bg2: '#86198f',
        accent: '#f0abfc',
        glow: '#fdf4ff',
        title: 'Galaxia de nuestros sueños',
        motif: 'stars'
      })
    },
    {
      id: 'molinete',
      galaxyType: 'spiral',
      arms: 5,
      name: 'Galaxia del infinito',
      subtitle: 'El recuerdo final',
      date: 'Galaxia 08 / 08',
      radius: 1.8,
      orbitRadius: 28.4,
      orbitSpeed: 0.046,
      rotationSpeed: 0.25,
      initialAngle: 5.8,
      orbitTilt: -0.04,
      axialTilt: 0.42,
      primaryColor: '#818cf8',
      secondaryColor: '#1e1b4b',
      atmosphereColor: '#e0e7ff',
      message:
        'Si tuviera que elegirte entre todos los universos posibles, volvería a encontrarte y volvería a elegirte, una y mil veces.',
      imageUrl: 'images/galaxy-8.jpg', // <-- TU FOTO: public/images/galaxy-8.jpg
      fallbackUrl: createRomanticArtDataURI({
        bg1: '#1e1b4b',
        bg2: '#312e81',
        accent: '#a5b4fc',
        glow: '#eef2ff',
        title: 'Galaxia del infinito',
        motif: 'ocean'
      })
    }
  ]
};

export default INITIAL_UNIVERSE_CONFIG;
