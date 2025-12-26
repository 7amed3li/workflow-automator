# Workflow Automator - Frontend

The frontend application for Workflow Automator, built with Next.js 14, Tailwind CSS, and Framer Motion.

## 🛠️ Setup & Installation

1.  **Install Dependencies**
    ```bash
    npm install
    ```

2.  **Environment Configuration**
    Create a `.env.local` file if you need to override default API URLs (optional, defaults to localhost:5000).

3.  **Run Development Server**
    ```bash
    npm run dev
    ```

    Open [http://localhost:3000](http://localhost:3000) with your browser.

## 🏗️ Project Structure

-   `src/app`: Next.js App Router pages
    -   `dashboard/`: Protected dashboard routes
    -   `auth/`: Login and Register pages
    -   `editor/`: The visual workflow editor
-   `src/components`: Reusable UI components
    -   `ui/`: Generic UI elements (Buttons, Inputs, Cards)
    -   `dashboard/`: Dashboard-specific widgets
    -   `editor/`: React Flow custom nodes and controls
-   `src/context`: React Context providers (AuthContext)
-   `src/lib`: Utilities and API client (`api.ts`)

## 🎨 Features & Styling

-   **Glassmorphism**: Extensive use of backdrop-blur and semi-transparent backgrounds.
-   **Animations**: Smooth page transitions and micro-interactions using `framer-motion`.
-   **Responsive**: Fully responsive layout for desktop and tablet.

## 📦 Key Libraries

-   `reactflow`: For the visual node-based editor.
-   `framer-motion`: For animations.
-   `lucide-react`: For icons.
-   `axios`: For API requests.
-   `react-hot-toast`: For notifications.








-------------
Routes → Controllers → Services → (Models/Repositories)