import { Navigate, Route, Routes } from "react-router-dom";
import { MainLayout } from "./components/layout/MainLayout";
import { RequireAuth } from "./components/RequireAuth";
import { AlbumDetailPage } from "./pages/AlbumDetail";
import { AlbumsPage } from "./pages/Albums";
import { HomePage } from "./pages/Home";
import { NoteDetailPage } from "./pages/NoteDetail";
import { NotesPage } from "./pages/Notes";
import { TodosPage } from "./pages/Todos";
import { AdminAlbumsPage } from "./pages/admin/AlbumsManager";
import { AdminDashboardPage } from "./pages/admin/Dashboard";
import { LoginPage } from "./pages/admin/Login";
import { AdminNotesPage } from "./pages/admin/NotesManager";
import { ShowcaseManagerPage } from "./pages/admin/ShowcaseManager";
import { AdminTodosPage } from "./pages/admin/TodosManager";

export default function App() {
  return (
    <MainLayout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/notes" element={<NotesPage />} />
        <Route path="/notes/:id" element={<NoteDetailPage />} />
        <Route path="/albums" element={<AlbumsPage />} />
        <Route path="/albums/:id" element={<AlbumDetailPage />} />
        <Route path="/todos" element={<TodosPage />} />

        <Route path="/admin/login" element={<LoginPage />} />
        <Route path="/admin" element={<RequireAuth><AdminDashboardPage /></RequireAuth>} />
        <Route path="/admin/notes" element={<RequireAuth><AdminNotesPage /></RequireAuth>} />
        <Route path="/admin/albums" element={<RequireAuth><AdminAlbumsPage /></RequireAuth>} />
        <Route path="/admin/todos" element={<RequireAuth><AdminTodosPage /></RequireAuth>} />
        <Route path="/admin/showcase" element={<RequireAuth><ShowcaseManagerPage /></RequireAuth>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </MainLayout>
  );
}
