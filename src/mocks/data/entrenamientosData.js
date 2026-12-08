export const categoriasEntrenamiento = ['Cardio', 'Fuerza', 'Flexibilidad', 'HIIT'];

export const entrenamientosBase = [
  {
    id: 1,
    titulo: 'Cardio Quemagrasas Express',
    duracion: 30,
    categoria: 'Cardio',
    caloriasQuemadas: 320,
    nivel: 'Intermedio',
    completado: false,
    ejercicios: [
      { nombre: 'Jumping Jacks', series: 4, repeticiones: '45 seg' },
      { nombre: 'Burpees', series: 3, repeticiones: '12 reps' },
      { nombre: 'Mountain Climbers', series: 4, repeticiones: '30 seg' },
    ],
  },
  {
    id: 2,
    titulo: 'Fuerza Tren Superior',
    duracion: 45,
    categoria: 'Fuerza',
    caloriasQuemadas: 410,
    nivel: 'Avanzado',
    completado: false,
    ejercicios: [
      { nombre: 'Flexiones de pecho', series: 4, repeticiones: '15 reps' },
      { nombre: 'Remo con mancuernas', series: 4, repeticiones: '12 reps' },
      { nombre: 'Press militar', series: 3, repeticiones: '10 reps' },
    ],
  },
  {
    id: 3,
    titulo: 'Movilidad y Estiramiento Activo',
    duracion: 25,
    categoria: 'Flexibilidad',
    caloriasQuemadas: 140,
    nivel: 'Principiante',
    completado: true,
    ejercicios: [
      { nombre: 'Postura del gato-vaca', series: 3, repeticiones: '60 seg' },
      { nombre: 'Estiramiento de isquiotibiales', series: 3, repeticiones: '45 seg por pierna' },
      { nombre: 'Rotación torácica', series: 3, repeticiones: '10 reps por lado' },
    ],
  },
  {
    id: 4,
    titulo: 'Circuito HIIT Tabata',
    duracion: 20,
    categoria: 'HIIT',
    caloriasQuemadas: 290,
    nivel: 'Avanzado',
    completado: false,
    ejercicios: [
      { nombre: 'Sentadillas con salto', series: 4, repeticiones: '20 seg trabajo / 10 seg descanso' },
      { nombre: 'Sprints en el lugar', series: 4, repeticiones: '20 seg trabajo / 10 seg descanso' },
      { nombre: 'Plancha con toque de hombros', series: 4, repeticiones: '20 seg trabajo / 10 seg descanso' },
    ],
  },
];

export let entrenamientosMock = structuredClone(entrenamientosBase);

export const resetEntrenamientosMock = () => {
  entrenamientosMock = structuredClone(entrenamientosBase);
};

export const generarSiguienteId = () =>
  entrenamientosMock.reduce((max, item) => Math.max(max, item.id), 0) + 1;

export const setEntrenamientosMock = (nuevaLista) => {
  entrenamientosMock = nuevaLista;
};