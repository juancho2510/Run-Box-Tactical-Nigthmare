from js import localStorage, JSON, window
from pyodide.ffi import create_proxy

def save_game(slot, time, kills):
    data = {
        "time": time,
        "kills": kills
    }

    key = f"ultra_slot_{slot}"
    localStorage.setItem(key, JSON.stringify(data))


def load_game(slot):
    key = f"ultra_slot_{slot}"
    data = localStorage.getItem(key)

    if data:
        return JSON.parse(data)

    return {"time": 0, "kills": 0}


# EXPONER FUNCIONES AL NAVEGADOR
window.save_game = create_proxy(save_game)
window.load_game = create_proxy(load_game)