const PASOS_ESCENA = [
    { pantalla: 'web', relato: 'Laura llega a tu web desde Instagram' },
    { pantalla: 'modalidad', relato: 'Elige si quiere la sesión presencial u online' },
    { pantalla: 'dia', relato: 'Ve solo los días que tenés libres' },
    { pantalla: 'hora', relato: 'Elige el horario que le queda cómodo' },
    { pantalla: 'datos', relato: 'Deja su nombre y su teléfono', escribir: true },
    { pantalla: 'listo', relato: 'Turno confirmado, sin llamadas ni mensajes' },
];

const RELATO_INICIO = 'Laura busca ayuda y encuentra tu perfil en Instagram';
const RELATO_AVISO = 'A vos te llega el aviso al instante';

const VARIANTES_ESCENA = [
    {
        modalidad: 'presencial',
        detalle: 'Mié 25 · 12:00 · Presencial',
        encuentro: 'Lic. Ana Ruiz recibe a Laura en su consultorio',
        relato: 'Y el miércoles, se encuentran en la consulta',
    },
    {
        modalidad: 'online',
        detalle: 'Mié 25 · 12:00 · Online',
        encuentro: 'Laura hace su sesión desde su casa',
        relato: 'Y el miércoles, se ven por videollamada',
    },
];

const prepararVariante = (escena, variante) => {
    escena.querySelectorAll('[data-opcion]').forEach((opcion) => {
        opcion.toggleAttribute('data-objetivo', opcion.dataset.opcion === variante.modalidad);
    });

    escena.querySelectorAll('[data-texto="detalle"]').forEach((texto) => {
        texto.textContent = variante.detalle;
    });

    escena.querySelectorAll('[data-texto="encuentro"]').forEach((texto) => {
        texto.textContent = variante.encuentro;
    });
};

const mostrarFoto = (escena, modalidad) => {
    escena.querySelectorAll('[data-foto]').forEach((foto) => {
        foto.classList.toggle('escena__imagen--activa', foto.dataset.foto === modalidad);
    });
};

const esperar = (milisegundos) => new Promise((resolver) => {
    const iniciar = () => setTimeout(resolver, milisegundos);

    if (!document.hidden) {
        iniciar();

        return;
    }

    const reanudar = () => {
        if (!document.hidden) {
            document.removeEventListener('visibilitychange', reanudar);
            iniciar();
        }
    };

    document.addEventListener('visibilitychange', reanudar);
});

const contar = async (relato, texto) => {
    if (!relato) {
        return;
    }

    relato.classList.add('escena__relato--cambiando');
    await esperar(300);
    relato.textContent = texto;
    relato.classList.remove('escena__relato--cambiando');
};

const mostrarPantalla = (escena, nombre) => {
    const anterior = escena.querySelector('.pantalla--visible');
    const siguiente = escena.querySelector('[data-pantalla="' + nombre + '"]');

    if (anterior && anterior !== siguiente) {
        anterior.classList.remove('pantalla--visible');
        anterior.classList.add('pantalla--saliendo');
        setTimeout(() => anterior.classList.remove('pantalla--saliendo'), 500);
    }

    siguiente.querySelectorAll('.elegido').forEach((elemento) => elemento.classList.remove('elegido'));
    siguiente.classList.remove('pantalla--saliendo');
    siguiente.classList.add('pantalla--visible');

    return siguiente;
};

const posicionDentro = (elemento, contenedor) => {
    let x = 0;
    let y = 0;
    let actual = elemento;

    while (actual && actual !== contenedor) {
        x += actual.offsetLeft;
        y += actual.offsetTop;
        actual = actual.offsetParent;
    }

    return { x, y };
};

const moverDedo = (telefono, dedo, objetivo) => {
    const posicion = posicionDentro(objetivo, telefono);
    const x = posicion.x + objetivo.offsetWidth / 2 - dedo.offsetWidth / 2;
    const y = posicion.y + objetivo.offsetHeight / 2 - dedo.offsetHeight / 2;

    dedo.style.setProperty('--dedo-x', x + 'px');
    dedo.style.setProperty('--dedo-y', y + 'px');
    dedo.classList.add('escena__dedo--visible');
};

const tocar = async (dedo, objetivo) => {
    dedo.classList.add('escena__dedo--tocando');
    objetivo.classList.add('elegido');
    await esperar(500);
    dedo.classList.remove('escena__dedo--tocando');
};

const escribir = async (campo) => {
    const texto = campo.dataset.escribir;

    campo.classList.add('escribiendo');

    for (let letra = 1; letra <= texto.length; letra++) {
        campo.textContent = texto.slice(0, letra);
        await esperar(65);
    }

    campo.classList.remove('escribiendo');
    await esperar(250);
};

const reproducirEscena = async (escena) => {
    const telefono = escena.querySelector('[data-telefono]');
    const dedo = escena.querySelector('[data-dedo]');
    const relato = document.querySelector('[data-relato]');

    let vuelta = 0;

    while (escena.isConnected) {
        const variante = VARIANTES_ESCENA[vuelta % VARIANTES_ESCENA.length];

        vuelta++;
        escena.dataset.estado = 'inicio';
        mostrarFoto(escena, 'inicio');
        contar(relato, RELATO_INICIO);
        await esperar(600);
        escena.querySelectorAll('[data-escribir]').forEach((campo) => {
            campo.textContent = '';
        });
        prepararVariante(escena, variante);
        mostrarPantalla(escena, 'web');
        await esperar(2800);

        escena.dataset.estado = 'app';
        await esperar(1000);

        for (const paso of PASOS_ESCENA) {
            const pantalla = mostrarPantalla(escena, paso.pantalla);

            contar(relato, paso.relato);
            await esperar(1100);

            if (paso.escribir) {
                for (const campo of pantalla.querySelectorAll('[data-escribir]')) {
                    await escribir(campo);
                }
            }

            const objetivo = pantalla.querySelector('[data-objetivo]');

            if (objetivo) {
                moverDedo(telefono, dedo, objetivo);
                await esperar(800);
                await tocar(dedo, objetivo);
                await esperar(350);
            }
        }

        dedo.classList.remove('escena__dedo--visible');
        await esperar(1600);

        mostrarFoto(escena, variante.modalidad);
        escena.dataset.estado = 'aviso';
        contar(relato, RELATO_AVISO);
        await esperar(3200);

        escena.dataset.estado = 'encuentro';
        contar(relato, variante.relato);
        await esperar(4500);
    }
};

document.addEventListener('DOMContentLoaded', () => {
    const escena = document.querySelector('[data-escena]');

    if (!escena || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }

    reproducirEscena(escena);
});
