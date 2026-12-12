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

function escaparHtml(texto) {
    // La tabla debe mostrar los datos del formulario como texto.
    return texto.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}