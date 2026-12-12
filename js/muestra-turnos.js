const DIAS = ['Lunes 23', 'Martes 24', 'Miércoles 25', 'Jueves 26', 'Viernes 27'];

const PRESENCIAL_INICIAL = {
    0: [],
    1: ['09:00', '10:00', '11:00'],
    2: ['11:00', '12:00'],
    3: ['09:00', '10:00', '15:00'],
    4: ['10:00', '11:00'],
};

const iniciarMuestraTurnos = () => {
    const raiz = document.querySelector('[data-muestra-turnos]');

    if (!raiz) {
        return;
    }

    const celdas = Array.from(raiz.querySelectorAll('.celda[data-dia]'));
    const pestanas = Array.from(raiz.querySelectorAll('[data-pestana]'));
    const botonesModalidad = Array.from(raiz.querySelectorAll('[data-modalidad]'));
    const botonesDia = Array.from(raiz.querySelectorAll('.reserva__dia[data-dia]'));
    const contenedorHoras = raiz.querySelector('[data-horas]');
    const avisoSinHoras = raiz.querySelector('[data-sin-horas]');
    const botonConfirmar = raiz.querySelector('[data-confirmar]');
    const vistaReserva = raiz.querySelector('[data-vista-reserva]');
    const vistaConfirmada = raiz.querySelector('[data-vista-confirmada]');
    const detalle = raiz.querySelector('[data-detalle]');
    const botonOtro = raiz.querySelector('[data-otro-turno]');
    const botonVacaciones = raiz.querySelector('[data-vacaciones]');
    const avisoVacaciones = raiz.querySelector('[data-en-vacaciones]');
    const avisoEmail = raiz.querySelector('[data-aviso-email]');
    const avisoEmailDetalle = raiz.querySelector('[data-aviso-detalle]');

    const disponibilidad = { online: {}, presencial: {} };

    for (let dia = 0; dia < DIAS.length; dia += 1) {
        disponibilidad.online[dia] = new Set();
        disponibilidad.presencial[dia] = new Set(PRESENCIAL_INICIAL[dia]);
    }

    celdas.forEach((celda) => {
        if (celda.classList.contains('celda--si')) {
            disponibilidad.online[celda.dataset.dia].add(celda.dataset.hora);
        }
    });

    const reservados = new Set();

    const estado = {
        pestana: 'online',
        modalidad: 'presencial',
        dia: 2,
        hora: '',
        vacaciones: false,
    };

    const clave = (dia, hora) => dia + '|' + hora;

    const horasLibres = (modalidad, dia) => (estado.vacaciones ? [] : Array.from(disponibilidad[modalidad][dia])
        .filter((hora) => !reservados.has(clave(dia, hora)))
        .sort());

    const pintarRejilla = () => {
        pestanas.forEach((pestana) => {
            const activa = pestana.dataset.pestana === estado.pestana;

            pestana.classList.toggle('horario__pestana--activa', activa);
            pestana.setAttribute('aria-pressed', activa ? 'true' : 'false');
        });

        celdas.forEach((celda) => {
            const { dia, hora } = celda.dataset;
            const reservada = reservados.has(clave(dia, hora));
            const marcada = disponibilidad[estado.pestana][dia].has(hora);

            celda.classList.toggle('celda--si', marcada && !reservada);
            celda.classList.toggle('celda--reservada', reservada);
            celda.disabled = reservada;
            celda.setAttribute('aria-pressed', marcada ? 'true' : 'false');
            celda.title = reservada ? 'Turno reservado' : '';
        });
    };

    const pintarTelefono = () => {
        botonesModalidad.forEach((boton) => {
            const elegida = boton.dataset.modalidad === estado.modalidad;

            boton.classList.toggle('reserva__modalidad--elegida', elegida);
            boton.setAttribute('aria-pressed', elegida ? 'true' : 'false');
        });

        botonesDia.forEach((boton) => {
            const dia = Number(boton.dataset.dia);
            const cerrado = horasLibres(estado.modalidad, dia).length === 0;

            boton.classList.toggle('reserva__dia--cerrado', cerrado);
            boton.classList.toggle('reserva__dia--elegido', dia === estado.dia);
            boton.setAttribute('aria-pressed', dia === estado.dia ? 'true' : 'false');
        });

        const libres = horasLibres(estado.modalidad, estado.dia);

        if (!libres.includes(estado.hora)) {
            estado.hora = libres[0] || '';
        }

        contenedorHoras.replaceChildren();

        libres.forEach((hora) => {
            const boton = document.createElement('button');

            boton.type = 'button';
            boton.className = 'reserva__hora';
            boton.textContent = hora;
            boton.classList.toggle('reserva__hora--elegida', hora === estado.hora);
            boton.setAttribute('aria-pressed', hora === estado.hora ? 'true' : 'false');

            boton.addEventListener('click', (evento) => {
                evento.preventDefault();
                estado.hora = hora;
                pintarTelefono();
            });

            contenedorHoras.appendChild(boton);
        });

        avisoSinHoras.hidden = libres.length > 0 || estado.vacaciones;
        avisoVacaciones.hidden = !estado.vacaciones;
        botonConfirmar.disabled = estado.hora === '';
    };

    const pintar = () => {
        pintarRejilla();
        pintarTelefono();
    };

    botonVacaciones.addEventListener('click', (evento) => {
        evento.preventDefault();
        estado.vacaciones = !estado.vacaciones;
        botonVacaciones.setAttribute('aria-pressed', estado.vacaciones ? 'true' : 'false');
        raiz.classList.toggle('muestra--vacaciones', estado.vacaciones);
        estado.hora = '';
        vistaConfirmada.hidden = true;
        vistaReserva.hidden = false;
        pintarTelefono();
    });

    pestanas.forEach((pestana) => {
        pestana.addEventListener('click', (evento) => {
            evento.preventDefault();
            estado.pestana = pestana.dataset.pestana;
            pintarRejilla();
        });
    });

    celdas.forEach((celda) => {
        celda.addEventListener('click', (evento) => {
            evento.preventDefault();

            const horas = disponibilidad[estado.pestana][celda.dataset.dia];

            if (horas.has(celda.dataset.hora)) {
                horas.delete(celda.dataset.hora);
            } else {
                horas.add(celda.dataset.hora);
            }

            pintar();
        });
    });

    botonesModalidad.forEach((boton) => {
        boton.addEventListener('click', (evento) => {
            evento.preventDefault();
            estado.modalidad = boton.dataset.modalidad;
            estado.hora = '';
            pintarTelefono();
        });
    });

    botonesDia.forEach((boton) => {
        boton.addEventListener('click', (evento) => {
            evento.preventDefault();
            estado.dia = Number(boton.dataset.dia);
            estado.hora = '';
            pintarTelefono();
        });
    });

    botonConfirmar.addEventListener('click', (evento) => {
        evento.preventDefault();

        if (estado.hora === '') {
            return;
        }

        reservados.add(clave(estado.dia, estado.hora));

        const modalidad = estado.modalidad === 'online' ? 'Online' : 'Presencial';

        detalle.textContent = DIAS[estado.dia] + ' · ' + estado.hora + ' · ' + modalidad;
        vistaReserva.hidden = true;
        vistaConfirmada.hidden = false;
        pintarRejilla();

        avisoEmailDetalle.textContent = detalle.textContent;
        avisoEmail.hidden = false;
        avisoEmail.classList.remove('aviso-email--entra');
        void avisoEmail.offsetWidth;
        avisoEmail.classList.add('aviso-email--entra');
    });

    botonOtro.addEventListener('click', (evento) => {
        evento.preventDefault();
        estado.hora = '';
        vistaConfirmada.hidden = true;
        vistaReserva.hidden = false;
        pintarTelefono();
    });

    pintar();
};

document.addEventListener('DOMContentLoaded', iniciarMuestraTurnos);
