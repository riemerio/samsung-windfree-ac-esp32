# Third-party software and licences

**This repository** (guide, diagrams, photos, configs, logs and tools) is under the [MIT licence](LICENSE). The tools need only Node.js and no extra packages.

It contains **no third-party source code and no compiled firmware**. ESPHome downloads the parts below when you build the firmware yourself.

Licences checked on 2027-01-01 for the versions used here.

## Used directly

| Project | Version | Licence |
|---|---|---|
| [esphome_samsung_hvac_bus](https://github.com/omerfaruk-aran/esphome_samsung_hvac_bus) by Ömer Faruk ARAN, originally developed by [lanwin](https://github.com/lanwin) | commit `d401dfa` | MIT, [copy](licenses/esphome_samsung_hvac_bus-LICENSE.txt) |
| [ESPHome](https://github.com/esphome/esphome) | 2026.12.2 | [C++ runtime: GPLv3; Python and the rest: MIT](https://github.com/esphome/esphome/blob/2026.12.2/LICENSE) |

The configs in `esphome/` use the options of `esphome_samsung_hvac_bus` and follow its documentation. Its licence is included for that reason.

## Main libraries in the compiled firmware

| Library | Version | Licence |
|---|---|---|
| [ESP-IDF](https://github.com/espressif/esp-idf) | 6.1.1 | Apache-2.0 |
| [OpenThread](https://github.com/openthread/openthread) | from ESP-IDF | BSD-3-Clause |
| [Mbed TLS](https://github.com/Mbed-TLS/mbedtls) | from ESP-IDF | Apache-2.0 or GPL-2.0-or-later |
| [lwIP](https://savannah.nongnu.org/projects/lwip/) | from ESP-IDF | BSD-3-Clause |
| [FreeRTOS kernel](https://github.com/FreeRTOS/FreeRTOS-Kernel) | from ESP-IDF | MIT |
| [espressif/mdns](https://components.espressif.com/components/espressif/mdns) | 1.16.1 | Apache-2.0 |
| [esphome/noise-c](https://components.espressif.com/components/esphome/noise-c) | 0.1.31 | MIT |
| [esphome/libsodium](https://components.espressif.com/components/esphome/libsodium) | 1.10021.12 | MIT (packaging), ISC (libsodium) |

This lists the main parts. ESP-IDF contains more, see its [copyright notices](https://docs.espressif.com/projects/esp-idf/en/stable/esp32h2/COPYRIGHT.html).

## If you share compiled firmware

Building it for yourself has no conditions. If you give a `.bin` to others, the GPLv3 of ESPHome's C++ runtime applies to the firmware as a whole, so you must also offer the complete source code. Besides that, **the `.bin` contains your Thread key and API key**. Share the config instead.

## Trademarks

Samsung, WindFree, SmartThings, M5Stack, Espressif, Thread and Home Assistant are names or trademarks of their owners. They are used only to describe compatibility.
