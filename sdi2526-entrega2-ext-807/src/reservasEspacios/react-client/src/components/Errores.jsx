/** Lista de mensajes de error. No pinta nada si está vacía. */
function Errores({ errores }) {
    if (errores.length === 0) {
        return null;
    }
    return (
        <div className="alert alert-danger" role="alert" id="errores">
            <ul className="mb-0">
                {errores.map((error) => <li key={error}>{error}</li>)}
            </ul>
        </div>
    );
}

export default Errores;
