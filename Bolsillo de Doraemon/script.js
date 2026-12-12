const claveInventario = "bolsillo_doraemon_inventario";
let productos = cargarProductos();
let productoSeleccionado = -1;

mostrarDatosTabla();

function cargarProductos() {
    // Recuperamos el inventario que ya estaba guardado en este navegador.
    try {
        let datos = localStorage.getItem(claveInventario);
        if (datos) {
            let inventario = JSON.parse(datos);
            if (Array.isArray(inventario)) {
                return inventario;
            }
        }
    } catch (error) {
        alert("No se pudo leer el inventario guardado.");
    }
    return [];
}

function guardarProductos() {
    try {
        localStorage.setItem(claveInventario, JSON.stringify(productos));
        return true;
    } catch (error) {
        alert("No se pudieron guardar los cambios.");
        return false;
    }
}

function mostrarDatosTabla() {
    let cuerpoTabla = document.getElementById("cuerpoTabla");
    let buscar = document.getElementById("buscador").value.trim().toLowerCase();
    let categoria = document.getElementById("filtroCategoria").value;
    let stockBajo = 0;
    let filas = "";

    productos.forEach((producto, posicion) => {
        let clase = "";
        let estado = '<span class="badge estado-normal">En stock</span>';

        if (producto.stock < producto.stockMinimo) {
            stockBajo++;
            clase = "fila-stock-bajo";
            estado = '<span class="badge estado-bajo">Stock bajo</span>';
        }

        let coincideTexto = producto.nombre.toLowerCase().includes(buscar)
            || producto.codigo.toLowerCase().includes(buscar);
        if (coincideTexto && (categoria === "" || producto.categoria === categoria)) {
            filas += `
                <tr class="${clase}">
                    <td class="fw-semibold">${escaparHtml(producto.codigo)}</td>
                    <td>${escaparHtml(producto.nombre)}</td>
                    <td>${escaparHtml(producto.categoria)}</td>
                    <td class="text-end">$${producto.precio.toFixed(2)}</td>
                    <td class="text-center fw-bold">${producto.stock}</td>
                    <td class="text-center">${producto.stockMinimo}</td>
                    <td class="text-center">${estado}</td>
                    <td class="text-center text-nowrap">
                        <button type="button" class="btn btn-sm btn-warning" onclick="seleccionar(${posicion})">Editar</button>
                        <button type="button" class="btn btn-sm btn-danger" onclick="eliminar(${posicion})">Eliminar</button>
                    </td>
                </tr>`;
        }
    });

    if (filas === "") {
        let mensaje = "No se encontraron productos con los filtros aplicados.";
        if (productos.length === 0) {
            mensaje = "No hay productos registrados en el inventario.";
        }
        filas = `<tr><td colspan="8" class="text-center text-muted py-4">${mensaje}</td></tr>`;
    }

    cuerpoTabla.innerHTML = filas;
    document.getElementById("totalProductos").textContent = productos.length;
    document.getElementById("totalStockBajo").textContent = stockBajo;

}

function seleccionar(posicion) {
    let producto = productos[posicion];
    productoSeleccionado = posicion;

    document.getElementById("codigo").value = producto.codigo;
    document.getElementById("nombre").value = producto.nombre;
    document.getElementById("categoria").value = producto.categoria;
    document.getElementById("precio").value = producto.precio;
    document.getElementById("stock").value = producto.stock;
    document.getElementById("stockMinimo").value = producto.stockMinimo;
    document.getElementById("botonGuardar").textContent = "Guardar cambios";
    document.getElementById("botonCancelar").classList.remove("d-none");
    document.getElementById("codigo").focus();
}

function registrarProducto() {
    let codigo = document.getElementById("codigo").value.trim();
    let nombre = document.getElementById("nombre").value.trim();
    let categoria = document.getElementById("categoria").value;
    let precio = Number(document.getElementById("precio").value);
    let stock = Number(document.getElementById("stock").value);
    let stockMinimo = Number(document.getElementById("stockMinimo").value);

    if (codigo === "" || nombre === "") {
        alert("Escribe un código y un nombre para el producto.");
        return;
    }

    for (let i = 0; i < productos.length; i++) {
        if (i !== productoSeleccionado && productos[i].codigo.toLowerCase() === codigo.toLowerCase()) {
            alert("Ya existe un producto con ese código.");
            return;
        }
    }

    let producto = {
        codigo: codigo,
        nombre: nombre,
        categoria: categoria,
        precio: precio,
        stock: stock,
        stockMinimo: stockMinimo
    };

    if (productoSeleccionado === -1) {
        productos.push(producto);
        if (!guardarProductos()) {
            productos.pop();
            return;
        }
    } else {
        let productoAnterior = productos[productoSeleccionado];
        productos[productoSeleccionado] = producto;
        if (!guardarProductos()) {
            productos[productoSeleccionado] = productoAnterior;
            return;
        }
    }

    limpiar();
    mostrarDatosTabla();
    mostrarMensaje("Producto guardado correctamente.");
}

function eliminar(posicion) {
    let producto = productos[posicion];
    if (!confirm("¿Seguro que deseas eliminar " + producto.nombre + "?")) {
        return;
    }

    productos.splice(posicion, 1);
    if (!guardarProductos()) {
        productos.splice(posicion, 0, producto);
        return;
    }

    if (productoSeleccionado === posicion) {
        limpiar();
    } else if (productoSeleccionado > posicion) {
        productoSeleccionado--;
    }
    mostrarDatosTabla();
    mostrarMensaje("Producto eliminado correctamente.");
}

function limpiar() {
    productoSeleccionado = -1;
    document.getElementById("formProducto").reset();
    document.getElementById("botonGuardar").textContent = "Guardar producto";
    document.getElementById("botonCancelar").classList.add("d-none");
}

function escaparHtml(texto) {
    // La tabla debe mostrar los datos del formulario como texto.
    return texto.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function mostrarMensaje(texto) {
    let mensaje = document.getElementById("contenedorMensajes");
    mensaje.textContent = texto;
    mensaje.classList.remove("d-none");
}