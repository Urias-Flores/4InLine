# 4 en Línea

Juego **4 en Línea** (Connect Four) pensado para dinámicas en iglesia, donde equipos compiten respondiendo preguntas y deciden en qué columna colocar su ficha.

## Características

- **Varones vs Mujeres**: equipos identificados por colores azul (varones) y rosa (mujeres)
- **Selector de turno manual**: el moderador elige qué equipo juega en cada turno (no hay alternancia automática)
- **Columnas numeradas (1–7)**: los participantes pueden indicar verbalmente la columna deseada
- **Marcador en vivo**: puntuación por fichas colocadas para cada equipo
- **Deshacer movimiento**: corrección si se selecciona el equipo equivocado
- **Nueva partida con confirmación**: modal de confirmación para evitar reinicios accidentales
- **Persistencia en localStorage**: el juego se guarda automáticamente; al recargar la página se recupera la partida
- **Diseño adaptable**: layout responsive para pantallas pequeñas

## Tecnologías utilizadas

- **React 19** – interfaz de usuario
- **TypeScript** – tipado estático
- **Vite 7** – herramienta de build y desarrollo
- **CSS** – estilos personalizados (sin frameworks)

## Estructura del proyecto

```
4line/
├── src/
│   ├── components/
│   │   ├── ConnectFour.tsx    # Componente principal del juego
│   │   └── ConnectFour.css   # Estilos del juego
│   ├── App.tsx
│   ├── App.css
│   ├── index.css             # Estilos globales
│   └── main.tsx              # Punto de entrada
├── index.html
├── package.json
└── README.md
```

## Instalación

```bash
npm install
```

## Ejecución

**Desarrollo:**
```bash
npm run dev
```
Abre [http://localhost:5173](http://localhost:5173)

**Producción:**
```bash
npm run build
npm run preview
```

**Linting:**
```bash
npm run lint
```

## Cómo jugar

1. El moderador elige el equipo que jugará (Varones o Mujeres) con los botones de la barra lateral.
2. Se hace clic en el número de columna (1–7) donde se desea colocar la ficha, o el participante indica el número verbalmente.
3. La ficha se coloca en la fila inferior disponible de esa columna.
4. Se repite el paso 1 para el siguiente turno (puede repetirse el mismo equipo).
5. Gana el equipo que consiga 4 fichas en línea (horizontal, vertical o diagonal).
6. Si el tablero se llena sin ganador, la partida queda en empate.

## Controles

| Acción | Descripción |
|--------|-------------|
| Botones 1–7 | Colocar ficha en la columna correspondiente |
| Varones / Mujeres | Seleccionar equipo que juega el turno |
| Deshacer | Revertir el último movimiento |
| Nueva Partida | Reiniciar juego (con confirmación) |

## Almacenamiento local

El estado del juego se guarda en `localStorage` con la clave `4line-game`. Se incluye:

- Tablero actual
- Turno del jugador
- Ganador o empate
- Historial para deshacer

El guardado es automático en cada cambio y solo se reinicia al confirmar "Nueva partida".

## Licencia

Proyecto privado. Uso interno.
