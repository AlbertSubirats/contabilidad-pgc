# Parser del modelo normal de balance, a partir del texto del BOE
# (sources/boe/texto.xml). De cada línea del balance saca su nombre, de qué
# epígrafe cuelga y las cuentas que la forman. Lo guarda en data/balance-model.json
import json
import re
from pathlib import Path

from boe_reader import cargar_raiz, filas_de_las_tablas

# Un código de la columna de cuentas, con su paréntesis de apertura si lo
# lleva: "430", "(437)", "( 2818. Grupo 1: el paréntesis, o nada.
# Grupo 2: el código
PATRON_CODIGO_DE_LA_CELDA = r"(\(?)\s*(\d+)"

# Los cuatro tipos de numeración de los epígrafes, del nivel 1 al 4
# En todos, el grupo 1 es la numeración sin puntuación.
PATRON_LETRA = r"([A-Z])\) "                # "A) ACTIVO NO CORRIENTE"
PATRON_LETRA_Y_NUMERO = r"([A-Z]-\d)\) "    # "A-1) Fondos propios."
PATRON_ROMANO = r"([IVX]+)\. "              # "III. Reservas."
PATRON_ARABIGO = r"(\d+)\. "                # "1. Desarrollo."

PLAN = "pgc-general"

def cuentas_de_la_celda(texto):
    # Separa las cuentas de una celda en las que suman y las que restan.
    # No se parte por las comas porque al BOE le faltan algunas
    # ("5524\n5563") y le sobra otra ("(598),"): se buscan los números
    # directamente, y el paréntesis de delante dice que restan.
    suman = []
    restan = []
    for parentesis, codigo in re.findall(PATRON_CODIGO_DE_LA_CELDA, texto):
        if parentesis == "(":
            restan.append(codigo)
        else:
            suman.append(codigo)
    return suman, restan

def nivel_y_numeracion(nombre):
    # "III. Reservas." → (3. "III"). Si el nombre no lleva numeración, como
    # "TOTAL ACTIVO (A + B)", devuelve (None, None): no es un epígrafe.
    resultado = re.match(PATRON_LETRA, nombre)
    if resultado is not None:
        return 1, resultado.group(1)
    resultado = re.match(PATRON_LETRA_Y_NUMERO, nombre)
    if resultado is not None:
        return 2, resultado.group(1)
    resultado = re.match(PATRON_ROMANO, nombre)
    if resultado is not None:
        return 3, resultado.group(1)
    resultado = re.match(PATRON_ARABIGO, nombre)
    if resultado is not None:
        return 4, resultado.group(1)
    return None, None

def montar_epigrafes(filas):
    # Recorre la tabla en orden y devuelve una lista de epígrafes, cada uno
    # con el id de su padre. Para saber el padre se lleva apuntado el último
    # epígrafe visto en cada nivel.
    lado = "activo"
    ultimo_por_nivel = {1: None, 2: None, 3: None, 4: None}
    epigrafes = []

    for fila in filas:
        if len(fila) < 2 or fila[1] == "":
            continue
        nombre = fila[1]
        nivel, numeracion = nivel_y_numeracion(nombre)

        if nivel is None:
            # Una fila de totales. Tras la del activo empieza el pasivo, y
            # los apuntes se vacían: los del activo no son padres de nadie ahí.
            if nombre.startswith("TOTAL ACTIVO"):
                lado = "pasivo"
                ultimo_por_nivel = {1: None, 2: None, 3: None, 4: None}
            continue
        # El padre es el último epígrafe del nivel más cercano por encima.
        # Se sube de nivel en nivel porque no siempre está justo encima: en
        # el pasivo no corriente, "I. " cuelga directamente de "B)".
        padre = None
        nivel_de_arriba = nivel - 1
        while nivel_de_arriba >= 1:
            if ultimo_por_nivel[nivel_de_arriba] is not None:
                padre = ultimo_por_nivel[nivel_de_arriba]
                break
            nivel_de_arriba = nivel_de_arriba - 1

        if padre is None:
            id_del_epigrafe = lado + "." + numeracion
        else:
            id_del_epigrafe = padre + "." + numeracion

        # Se apunta este epígrafe y se borran los niveles de debajo, que eran
        # hijos del anterior y ya no pueden ser padres de nadie.
        ultimo_por_nivel[nivel] = id_del_epigrafe
        nivel_de_abajo = nivel + 1
        while nivel_de_abajo <= 4:
            ultimo_por_nivel[nivel_de_abajo] = None
            nivel_de_abajo = nivel_de_abajo + 1

        suman, restan = cuentas_de_la_celda(fila[0])
        epigrafes.append({
            "plan": PLAN,
            "id": id_del_epigrafe,
            "padre": padre,
            "nombre": nombre,
            "suman": suman,
            "restan": restan,
        })

    return epigrafes


if __name__ == "__main__":
    raiz = cargar_raiz()
    filas = filas_de_las_tablas(raiz, "balance")
    print("Filas de la tabla:", len(filas))
    epigrafes = montar_epigrafes(filas)
    raiz_del_proyecto = Path(__file__).parent.parent
    ruta_del_json = raiz_del_proyecto / "data" / "balance-model.json"
    texto_json = json.dumps(epigrafes, ensure_ascii=False, indent=2)
    ruta_del_json.write_text(texto_json, encoding="utf-8")

    print("Guardado en:", ruta_del_json)
    print("Epígrafes:", len(epigrafes))

    print()
    print("Del activo no corriente cuelgan:")
    for epigrafe in epigrafes:
        if epigrafe["padre"] == "activo.A":
            print("  ", epigrafe["nombre"])

    print()
    for epigrafe in epigrafes:
        if epigrafe["id"] == "activo.B.III.1":
            print(epigrafe["nombre"])
            print("  suman: ", epigrafe["suman"])
            print("  restan: ", epigrafe["restan"])


