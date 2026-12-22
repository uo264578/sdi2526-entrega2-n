import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from '../../../../../../../../../Downloads/sdi2526-entrega2-ext-n/sdi2526-entrega2-ext-n/react-client/src/components/Navbar.jsx';
import RutaPrivada from '../../../../../../../../../Downloads/sdi2526-entrega2-ext-n/sdi2526-entrega2-ext-n/react-client/src/components/RutaPrivada.jsx';
import Login from '../../../../../../../../../Downloads/sdi2526-entrega2-ext-n/sdi2526-entrega2-ext-n/react-client/src/pages/Login.jsx';
import Reservas from '../../../../../../../../../Downloads/sdi2526-entrega2-ext-n/sdi2526-entrega2-ext-n/react-client/src/pages/Reservas.jsx';
import CrearReserva from '../../../../../../../../../Downloads/sdi2526-entrega2-ext-n/sdi2526-entrega2-ext-n/react-client/src/pages/CrearReserva.jsx';
import EditarReserva from '../../../../../../../../../Downloads/sdi2526-entrega2-ext-n/sdi2526-entrega2-ext-n/react-client/src/pages/EditarReserva.jsx';
import ReservaRecurrente from '../../../../../../../../../Downloads/sdi2526-entrega2-ext-n/sdi2526-entrega2-ext-n/react-client/src/pages/ReservaRecurrente.jsx';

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
