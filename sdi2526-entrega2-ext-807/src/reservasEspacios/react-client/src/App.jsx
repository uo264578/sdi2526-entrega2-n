import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import RutaPrivada from './components/RutaPrivada.jsx';
import Login from './pages/Login.jsx';
import Reservas from './pages/Reservas.jsx';
import CrearReserva from './pages/CrearReserva.jsx';
import EditarReserva from './pages/EditarReserva.jsx';
import ReservaRecurrente from './pages/ReservaRecurrente.jsx';

function App() {
    return (
        <>
            <Navbar />
            <main className="container my-4">
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route element={<RutaPrivada />}>
                        <Route path="/reservas" element={<Reservas />} />
                        <Route path="/reservas/crear" element={<CrearReserva />} />
                        <Route path="/reservas/editar/:id" element={<EditarReserva />} />
                        <Route path="/reservas/recurrente/:id" element={<ReservaRecurrente />} />
                    </Route>
                    <Route path="*" element={<Navigate to="/reservas" replace />} />
                </Routes>
            </main>
        </>
    );
}

export default App;
