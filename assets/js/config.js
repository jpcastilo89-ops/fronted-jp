/* Datos del negocio en un solo sitio. Lo vacío se oculta o muestra «Información próximamente». */
window.PGS = {
  nombre: 'PGS Consulting',
  email: 'pgs@pgs-consulting.com',
  // [PROVISIONAL] número con código de país, sin + ni espacios (ej.: 584141234567)
  whatsapp: '',
  instagram: '', // [PROVISIONAL]
  linkedin: '',  // [PROVISIONAL]
  podcast: '',   // [PROVISIONAL] Apple Podcasts «No Comas Mitos»
  agendar: '/agendar/',
  // [PROVISIONAL] horario de citas: confirmar con PGS. Días 1=lunes … 5=viernes
  agenda: { dias: [1, 2, 3, 4, 5], horas: ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'], zona: 'Hora de Venezuela (UTC−4)', semanas: 8 },
  desde: 1988,
  cifras: { agentes: 280, casos: 1500, renovacion: 96 },
  aseguradoras: ['BMI', 'Best Doctors', 'VUMI', 'BUPA', 'Redbridge', 'GBG'],
  seguros: [
    { id: 'salud', nombre: 'Salud' },
    { id: 'vida', nombre: 'Vida' },
    { id: 'viajeros', nombre: 'Viajeros' },
    { id: 'ahorro', nombre: 'Ahorro' }
  ],
  // Lista real del cotizador (78 entradas) de pgs-consulting.com/salud. [lon, lat] aproximados para el globo.
  paises: [
    ['Albania',[19.8,41.3]],['Alemania',[10.4,51.2]],['Andorra',[1.5,42.5]],['Argentina',[-64,-34]],
    ['Armenia',[44.5,40.2]],['Aruba',[-70,12.5]],['Austria',[14.5,47.5]],['Azerbaiyán',[47.6,40.1]],
    ['Belice',[-88.5,17.2]],['Bielorrusia',[28,53.7]],['Bolivia',[-64.7,-16.3]],['Bosnia y Herzegovina',[17.7,44]],
    ['Brasil',[-51.9,-14.2]],['Bulgaria',[25.5,42.7]],['Bélgica',[4.5,50.5]],['Canadá',[-106,56]],
    ['Chile',[-71,-35.7]],['China',[104,35.9]],['Chipre',[33.4,35.1]],['Colombia',[-74.3,4.6]],
    ['Costa Rica',[-84,9.7]],['Croacia',[15.2,45.1]],['Cuba',[-77.8,21.5]],['Dinamarca',[9.5,56.3]],
    ['Ecuador',[-78.2,-1.8]],['Ecuador (Guayas)',[-79.9,-2.2]],['Ecuador (Pichincha)',[-78.5,-0.2]],['Ecuador (Santa Elena)',[-80.7,-2.2]],
    ['El Salvador',[-88.9,13.8]],['Eslovenia',[14.9,46.2]],['España',[-3.7,40.4]],['Estados Unidos',[-98,39]],
    ['Estonia',[25,58.6]],['Finlandia',[25.7,61.9]],['Francia',[2.2,46.2]],['Georgia',[43.4,42.3]],
    ['Grecia',[21.8,39.1]],['Guatemala',[-90.2,15.8]],['Guayana',[-58.9,4.9]],['Guayana Francesa',[-53.1,3.9]],
    ['Haití',[-72.3,18.9]],['Honduras',[-86.2,15.2]],['Hungría',[19.5,47.2]],['Internacional (VEN)',[-66.6,6.4]],
    ['Irlanda',[-8.2,53.4]],['Islandia',[-19,64.9]],['Israel',[34.9,31]],['Italia',[12.6,41.9]],
    ['Jamaica',[-77.3,18.1]],['Letonia',[24.6,56.9]],['Liechtenstein',[9.6,47.2]],['Lituania',[23.9,55.2]],
    ['Luxemburgo',[6.1,49.8]],['Malta',[14.4,35.9]],['Moldavia',[28.4,47.4]],['México',[-102.5,23.6]],
    ['Mónaco',[7.4,43.7]],['Nicaragua',[-85.2,12.9]],['Noruega',[8.5,60.5]],['Panamá',[-80.8,8.5]],
    ['Paraguay',[-58.4,-23.4]],['Países Bajos',[5.3,52.1]],['Perú',[-75,-9.2]],['Polonia',[19.1,51.9]],
    ['Portugal',[-8.2,39.4]],['Puerto Rico',[-66.6,18.2]],['Reino Unido',[-3.4,55.4]],['República Checa',[15.5,49.8]],
    ['República Dominicana',[-70.2,18.7]],['Rumania',[25,45.9]],['San Marino',[12.5,43.9]],['Suecia',[18.6,60.1]],
    ['Suiza',[8.2,46.8]],['Suriname',[-56,3.9]],['Trinidad y Tobago',[-61.2,10.7]],['Ucrania',[31.2,48.4]],
    ['Uruguay',[-55.8,-32.5]],['Venezuela',[-66.6,6.4]]
  ]
};
