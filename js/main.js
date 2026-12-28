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

    document.querySelectorAll('[data-solo-whatsapp]').forEach((boton) => {
        boton.hidden = false;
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

const prepararFormulario = () => {
    const formulario = document.querySelector('[data-formulario-contacto]');

    if (!formulario) {
        return;
    }

    const estado = formulario.querySelector('[data-estado-formulario]');
    const boton = formulario.querySelector('[data-boton-enviar]');
    const porWhatsapp = numeroWhatsapp() !== '';

    boton.textContent = porWhatsapp ? 'Enviar por WhatsApp' : 'Enviar por email';

    formulario.addEventListener('submit', (evento) => {
        evento.preventDefault();
        limpiarErrores(formulario);
        estado.textContent = '';

        const nombre = formulario.elements.nombre;
        const profesion = formulario.elements.profesion;
        const mensaje = formulario.elements.mensaje.value.trim();
        const faltantes = [];

        if (nombre.value.trim() === '') {
            mostrarError(nombre, 'Escribí tu nombre.');
            faltantes.push(nombre);
        }

        if (profesion.value.trim() === '') {
            mostrarError(profesion, 'Elegí tu profesión.');
            faltantes.push(profesion);
        }

        if (faltantes.length > 0) {
            faltantes[0].focus();

            return;
        }

        const texto = [
            'Hola, soy ' + nombre.value.trim() + ' (' + profesion.value.trim() + ').',
            mensaje !== '' ? mensaje : 'Quiero conocer ProAtiende.',
        ].join('\n');

        const destino = porWhatsapp
            ? enlaceWhatsapp(texto)
            : enlaceEmail('Quiero conocer ProAtiende', texto);

        window.open(destino, porWhatsapp ? '_blank' : '_self', 'noopener');
        estado.textContent = porWhatsapp
            ? 'Listo. Se abrió WhatsApp con tu mensaje: solo falta enviarlo.'
            : 'Listo. Se abrió tu correo con el mensaje: solo falta enviarlo.';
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
