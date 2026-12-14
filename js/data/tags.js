// Emociones: cada una tiene su emblema y una frase para recomendar libros que la provocan.
export const EMOTIONS = [
  { id: 'alegria', name: 'Alegría', motif: 'sol', para: 'Para cerrar el libro con una sonrisa' },
  { id: 'tristeza', name: 'Tristeza', motif: 'lagrima', para: 'Para llorar a gusto' },
  { id: 'amor', name: 'Amor', motif: 'corazon', para: 'Para enamorarse, o acordarse' },
  { id: 'ternura', name: 'Ternura', motif: 'pajaro', para: 'Para ablandarse un poco' },
  { id: 'risa', name: 'Risa', motif: 'boca', para: 'Para reírse en el metro' },
  { id: 'asombro', name: 'Asombro', motif: 'estrella', para: 'Para abrir mucho los ojos' },
  { id: 'nostalgia', name: 'Nostalgia', motif: 'luna', para: 'Para echar de menos lo que no viviste' },
  { id: 'esperanza', name: 'Esperanza', motif: 'flor', para: 'Para levantarse mañana' },
  { id: 'paz', name: 'Paz', motif: 'arbol', para: 'Para bajar pulsaciones' },
  { id: 'tension', name: 'Tensión', motif: 'reloj', para: 'Para leer un capítulo más, y otro' },
  { id: 'miedo', name: 'Miedo', motif: 'ojo', para: 'Para dormir con la luz encendida' },
  { id: 'rabia', name: 'Rabia', motif: 'llama', para: 'Para cabrearse con razón' },
  { id: 'extraneza', name: 'Extrañeza', motif: 'gato', para: 'Para no entender nada y disfrutarlo' },
  { id: 'soledad', name: 'Soledad', motif: 'barco', para: 'Para estar a solas en buena compañía' },
  { id: 'vacio', name: 'Vacío', motif: 'aro', para: 'Para quedarse mirando la pared' },
  { id: 'aburrimiento', name: 'Aburrimiento', motif: 'caracol', para: 'Para aburrirte no tenemos nada' },
];
export const EMOTION = Object.fromEntries(EMOTIONS.map((e) => [e.id, e]));

// En líneas generales.
export const VERDICTS = [
  { id: 'maestra', name: 'Obra maestra' },
  { id: 'soltar', name: 'Imposible de soltar' },
  { id: 'esperaba', name: 'Mejor de lo que esperaba' },
  { id: 'cabeza', name: 'Me cambió la cabeza' },
  { id: 'escrito', name: 'Qué bien escrito' },
  { id: 'personajes', name: 'Personajes inolvidables' },
  { id: 'final', name: 'Final redondo' },
  { id: 'releer', name: 'Para releer' },
  { id: 'regalar', name: 'Para regalar' },
  { id: 'aprendi', name: 'Aprendí un montón' },
  { id: 'corto', name: 'Corto pero intenso' },
  { id: 'denso', name: 'Denso, pero compensa' },
  { id: 'entretenido', name: 'Entretenido y ya' },
  { id: 'momento', name: 'No era el momento' },
  { id: 'flojo', name: 'Final flojo' },
  { id: 'bola', name: 'Se me hizo bola' },
  { id: 'sobrevalorado', name: 'Sobrevalorado' },
  { id: 'nopara', name: 'No es para mí' },
];
export const VERDICT = Object.fromEntries(VERDICTS.map((v) => [v.id, v]));

export const FORMATS = [
  { id: 'papel', name: 'En papel' },
  { id: 'ebook', name: 'En ebook' },
  { id: 'audio', name: 'En audiolibro' },
];
