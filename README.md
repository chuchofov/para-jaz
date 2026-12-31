# Para mi jazitaaa <3

Historia romántica animada de 60 segundos, hecha con HTML, CSS y JavaScript para GitHub Pages y pantallas verticales.

## Música
Coloca el archivo de audio en la raíz del repositorio con el nombre exacto **cancion.mp3** (al mismo nivel que `index.html`). El sitio lo reproduce al tocar el botón de inicio y baja el volumen durante los últimos 3 segundos. GitHub Pages no permite iniciar audio antes de una interacción del usuario.

## Publicar en GitHub Pages
1. Abre **Settings → Pages**.
2. En **Build and deployment**, elige **Deploy from a branch**.
3. Selecciona **main** y la carpeta **/(root)**.
4. Guarda y espera a que GitHub publique el sitio.
5. Abre: https://chuchofov.github.io/para-jaz/

## Sincronizar letras
Abre el sitio con `?sync` al final de la dirección. Pulsa **Iniciar reloj**, después toca la pantalla en cada entrada de letra y finalmente **Descargar lyrics.js**. Sustituye el archivo `lyrics.js` de la raíz por el descargado y escribe tus letras en los objetos generados. El formato normal es:

```js
window.LETRAS = [
  { tiempo: 4.25, texto: "Tu letra aquí", efecto: "fade" }
];
```

Efectos: `fade`, `pop` y `float`. La lista inicial está vacía.

## Personalizar el personaje
El chico está dibujado como un avatar sencillo de cabello oscuro y sudadera azul. Puedes editar sus trazos y colores en el SVG dentro de `index.html` para que se parezca más a ti.
