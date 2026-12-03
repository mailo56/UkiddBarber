const formulario = document.querySelector("#modificar-reserva");
const { id_barbero: barbero, fecha, hora } = formulario.elements;
const boton = formulario.querySelector("button");
const estado = document.querySelector("#estado-horarios");
let consulta;

async function mostrarHorarios() {
    consulta?.abort();
    const solicitud = new AbortController();
    consulta = solicitud;
    boton.disabled = true;
    hora.replaceChildren(new Option("Selecciona un horario", ""));
    estado.textContent = "";
    if (!fecha.value) return;

    const parametros = new URLSearchParams({ id_barbero: barbero.value, fecha: fecha.value });
    const mismoDia = barbero.value === formulario.dataset.barbero && fecha.value === formulario.dataset.fecha;
    try {
        const respuesta = await fetch(formulario.dataset.horarios + "?" + parametros, { signal: solicitud.signal });
        if (!respuesta.ok) throw new Error("Fallo al consultar horarios");
        const horarios = (await respuesta.json()).map(turno => turno.hora);
        if (solicitud.signal.aborted) return;
        if (mismoDia) horarios.push(formulario.dataset.hora);
        for (const turno of [...new Set(horarios)].sort()) {
            hora.add(new Option(turno, turno, false, mismoDia && turno === formulario.dataset.hora));
        }
        boton.disabled = horarios.length === 0;
        if (boton.disabled) estado.textContent = "No hay horarios disponibles para esta fecha.";
    } catch {
        if (!solicitud.signal.aborted) estado.textContent = "No se pudieron cargar los horarios. Cambia la fecha o recarga la página.";
    }
}

barbero.addEventListener("change", mostrarHorarios);
fecha.addEventListener("change", mostrarHorarios);
mostrarHorarios();
