const cuerpo = document.body;

const numeroWhatsapp = () => (cuerpo.dataset.whatsapp || '').replace(/\D/g, '');

const enlaceWhatsapp = (mensaje) => 'https://wa.me/' + numeroWhatsapp() + '?text=' + encodeURIComponent(mensaje);

const enlaceEmail = (asunto, mensaje) => 'mailto:' + cuerpo.dataset.email
    + '?subject=' + encodeURIComponent(asunto)
    + '&body=' + encodeURIComponent(mensaje);

const prepararEnlacesWhatsapp = () => {
    if (numeroWhatsapp() === '') {
        return;
    }

    document.querySelectorAll('[data-solo-whatsapp]').forEach((enlace) => {
        enlace.hidden = false;
    });

    document.querySelectorAll('[data-whatsapp-enlace]').forEach((enlace) => {
        enlace.href = enlaceWhatsapp(enlace.dataset.mensaje || 'Hola, quiero conocer ProAtiende.');
        enlace.target = '_blank';
        enlace.rel = 'noopener';
    });
};

const prepararMenu = () => {
    const boton = document.querySelector('[data-abrir-menu]');
    const navegacion = document.querySelector('[data-navegacion]');

    if (!boton || !navegacion) {
        return;
    }

    const cerrar = () => {
        boton.setAttribute('aria-expanded', 'false');
        navegacion.classList.remove('cabecera__nav--abierta');
    };

    boton.addEventListener('click', (evento) => {
        evento.preventDefault();

        const abierto = boton.getAttribute('aria-expanded') === 'true';

        boton.setAttribute('aria-expanded', abierto ? 'false' : 'true');
        navegacion.classList.toggle('cabecera__nav--abierta', !abierto);
    });

    navegacion.querySelectorAll('a').forEach((enlace) => enlace.addEventListener('click', cerrar));

    document.addEventListener('keydown', (evento) => {
        if (evento.key === 'Escape') {
            cerrar();
        }
    });
};

const prepararCabecera = () => {
    const cabecera = document.querySelector('[data-cabecera]');

    if (!cabecera) {
        return;
    }

    const actualizar = () => cabecera.classList.toggle('cabecera--desplazada', window.scrollY > 8);

    actualizar();
    window.addEventListener('scroll', actualizar, { passive: true });
};

const mostrarError = (campo, texto) => {
    const contenedor = campo.closest('.campo');
    const error = document.createElement('p');

    contenedor.classList.add('campo--error');
    campo.setAttribute('aria-invalid', 'true');
    error.className = 'campo__error';
    error.id = campo.id + '-error';
    error.appendChild(document.createTextNode(texto));
    campo.setAttribute('aria-describedby', error.id);
    contenedor.appendChild(error);
};

const limpiarErrores = (formulario) => {
    formulario.querySelectorAll('.campo__error').forEach((error) => error.remove());
    formulario.querySelectorAll('.campo--error').forEach((campo) => campo.classList.remove('campo--error'));
    formulario.querySelectorAll('[aria-invalid]').forEach((campo) => {
        campo.removeAttribute('aria-invalid');
        campo.removeAttribute('aria-describedby');
    });
};

const enviarConsulta = (datos) => fetch('/api/v1/consultas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
});

const mostrarAlternativas = (estado, texto) => {
    const enlace = document.createElement('a');

    if (numeroWhatsapp() !== '') {
        enlace.href = enlaceWhatsapp(texto);
        enlace.target = '_blank';
        enlace.rel = 'noopener';
        enlace.textContent = 'escribinos por WhatsApp';
    } else {
        enlace.href = enlaceEmail('Quiero conocer ProAtiende', texto);
        enlace.textContent = 'escribinos por email';
    }

    estado.classList.add('formulario__estado--error');
    estado.replaceChildren('No pudimos enviar tu consulta. Probá de nuevo o ', enlace, '.');
};

const prepararFormulario = () => {
    const formulario = document.querySelector('[data-formulario-contacto]');

    if (!formulario) {
        return;
    }

    const estado = formulario.querySelector('[data-estado-formulario]');
    const boton = formulario.querySelector('[data-boton-enviar]');
    const campos = formulario.elements;

    formulario.addEventListener('submit', async (evento) => {
        evento.preventDefault();

        if (boton.disabled) {
            return;
        }

        limpiarErrores(formulario);
        estado.classList.remove('formulario__estado--error');
        estado.textContent = '';

        const errores = [];
        const marcar = (campo, texto) => {
            mostrarError(campo, texto);
            errores.push(campo);
        };

        if (campos.nombre.value.trim() === '') {
            marcar(campos.nombre, 'Escribí tu nombre.');
        }

        if (campos.telefono.value.replace(/\D/g, '').length < 10) {
            marcar(campos.telefono, 'Escribí tu WhatsApp con el código de área.');
        }

        if (campos.profesion.value.trim() === '') {
            marcar(campos.profesion, 'Elegí tu profesión.');
        }

        if (errores.length > 0) {
            errores[0].focus();

            return;
        }

        const datos = {
            nombre: campos.nombre.value.trim(),
            telefono: campos.telefono.value.trim(),
            profesion: campos.profesion.value.trim(),
            mensaje: campos.mensaje.value.trim(),
            sitio: campos.sitio.value,
        };
        const texto = 'Hola, soy ' + datos.nombre + ' (' + datos.profesion + ').\n'
            + (datos.mensaje || 'Quiero conocer ProAtiende.');

        boton.disabled = true;
        boton.textContent = 'Enviando…';

        try {
            const respuesta = await enviarConsulta(datos);

            if (respuesta.status === 422) {
                const cuerpo = await respuesta.json();

                Object.entries(cuerpo.error.fields).forEach(([nombre, detalle]) => {
                    if (campos[nombre]) {
                        marcar(campos[nombre], detalle + '.');
                    }
                });
            }

            if (errores.length > 0) {
                errores[0].focus();
            } else if (respuesta.ok) {
                formulario.reset();
                estado.textContent = 'Listo, recibimos tu consulta. Te escribimos pronto por WhatsApp.';
            } else {
                mostrarAlternativas(estado, texto);
            }
        } catch {
            mostrarAlternativas(estado, texto);
        } finally {
            boton.disabled = false;
            boton.textContent = 'Enviar';
        }
    });
};

const prepararAparicion = () => {
    const elementos = document.querySelectorAll('[data-revelar]');
    const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (elementos.length === 0 || reducirMovimiento || !('IntersectionObserver' in window)) {
        return;
    }

    const observador = new IntersectionObserver((entradas) => {
        entradas.forEach((entrada) => {
            if (entrada.isIntersecting) {
                entrada.target.classList.add('revelado');
                observador.unobserve(entrada.target);
            }
        });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    document.documentElement.classList.add('con-animaciones');
    elementos.forEach((elemento) => observador.observe(elemento));
};

const prepararAnio = () => {
    const anio = document.querySelector('[data-anio]');

    if (anio) {
        anio.textContent = String(new Date().getFullYear());
    }
};

document.addEventListener('DOMContentLoaded', () => {
    prepararEnlacesWhatsapp();
    prepararMenu();
    prepararCabecera();
    prepararFormulario();
    prepararAparicion();
    prepararAnio();
});
