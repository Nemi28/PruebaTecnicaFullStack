\# Rick and Morty 



Aplicación web que muestra personajes de Rick and Morty con sistema de favoritos.



\## Descripción



Esta aplicación consume la API pública de Rick and Morty para mostrar personajes en una interfaz moderna. Los usuarios pueden buscar personajes, ver información detallada y guardar sus favoritos.



\## Tecnologías utilizadas



\*\*Backend:\*\*

\- Node.js

\- Express.js

\- CORS



\*\*Frontend:\*\*

\- Next.js 14

\- React 18

\- TypeScript

\- Tailwind CSS

\- Zustand (estado global)



\## Funcionalidades



\- Grid de 9 personajes con diseño responsive

\- Búsqueda por nombre de personaje

\- Filtros por especie y estado

\- Modal con información detallada

\- Sistema de favoritos persistente

\- API propia para manejo de favoritos



\## Instalación y uso



\### Prerequisitos

\- Node.js 18+

\- npm



\### Paso 1: Clonar el repositorio



git clone https://github.com/Nemi28/PruebaTecnicaFullStack

cd \[tu carpeta]





\### Paso 2: Configurar el backend



cd backend

npm install

npm run dev



El backend estará en: http://localhost:5000



\### Paso 3: Configurar el frontend

En una nueva terminal:



cd frontend

npm install

npm run dev



El frontend estará en: http://localhost:3000



\## Uso de la aplicación



1\. Abre http://localhost:3000 en tu navegador

2\. Explora la galería de personajes

3\. Usa el buscador para encontrar personajes específicos

4\. Aplica filtros por especie o estado

5\. Haz clic en "Ver información" para detalles

6\. Agrega personajes a favoritos desde el modal



\## API Endpoints



\- GET /characters - Obtener personajes

\- GET /favorites - Obtener favoritos

\- POST /favorites - Agregar favorito

\- DELETE /favorites/:id - Eliminar favorito

