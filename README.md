# Samsung WindFree multi-split: local control over Thread

Control a Samsung multi-split air conditioner from Home Assistant without the Samsung cloud and without Wi-Fi. One small ESP32-H2 per outdoor unit talks to the F1/F2 bus and joins your Thread network.

![Before: commands go through the Samsung cloud. After: everything stays at home](docs/img/overview.svg)

## Why?

**Samsung moved its API behind a paywall.** Since 15 December 2026, controlling your own air conditioner from Home Assistant through SmartThings needs a paid developer plan ([SmartThings announcement](https://community.smartthings.com/t/changes-to-the-smartthings-integration-for-home-assistant-what-s-happening-and-what-you-need-to-do/311942), [Home Assistant documentation](https://www.home-assistant.io/integrations/smartthings)), reported at 4.99 USD per month in the US ([Digital Citizen](https://www.digitalcitizen.life/smartthings-home-assistant-integration-paid/)). In some countries the plan is not available at all. You pay to send a command from your living room, through the internet, back to your living room.

**The local bus also tells you more.** This matters most on multi-split systems, where the outdoor unit uses most of the power:

| | SmartThings, as seen on our three-unit system | Local bus |
|---|---|---|
| Live power of the whole system | not available | yes, in W |
| Energy counter | not available | yes, in kWh |
| Outdoor temperature, outdoor unit state, error code | not available | yes |
| Room temperature, humidity, control | yes | yes |
| Works without internet and account | no | yes |

On our two-unit system, SmartThings did offer power values. Which data you get seems to depend on the system.

**The power reading is good enough to use.** Compared with a separate energy meter, it was 2 to 7 % lower between 740 and 1230 W. That makes it useful for running the air conditioner on solar surplus, for example. It is one value per outdoor unit, not per room. [Measurements](docs/details.md#power-reading-compared-with-a-meter)

## TL;DR

1. **Buy** one ESP32-H2 Super Mini and one M5Stack ATOMIC RS485 Base (A131) per outdoor unit. You also need a Thread border router and Home Assistant with ESPHome.
2. **Flash** [`esphome/listen-only.yaml`](esphome/listen-only.yaml) over USB and wire the ESP to the Base: 3V3, GND, GPIO10 to `19 Tx`, GPIO11 to `22 Rx`.
3. **Breaker off.** At any *one* indoor unit, connect A to F1 and B to F2.
4. **Breaker on.** Check in the log that all your units are found.
5. **Flash** [`esphome/samsung-ac.yaml`](esphome/samsung-ac.yaml) with your Thread dataset, then add the device to Home Assistant.
6. **Optional:** replace USB power with the 12 V from the indoor unit's Sub PBA connector.

> [!WARNING]
> **Mains voltage (230 V) is right next to F1/F2.** Switch off the breaker of the whole system and check that it is dead before you open or touch anything. If you are not trained for this, hire an electrician. You do this at your own risk, and it may void your warranty.

**Status, January 2027:** running on one system with three indoor units. This is young: it has hours of runtime, not months.

| | State |
|---|---|
| Reading the bus | works on two systems, AJ040TXJ2KG and AJ052TXJ3KG/EU |
| On, off, heating, target temperature | works on all three indoor units |
| Fan speed | one change tested (medium) |
| Power from the indoor unit | works, 12.42 V measured under load |
| Encrypted updates over Thread | works |
| Cooling, dry and fan-only mode, swing (all four settings), Quiet, WindFree in cool mode | works, tested on one indoor unit: it reported each change back |
| Mode auto | **no effect** in the one test so far |
| Sleep and Fast presets | not tested yet |
| Long-term stability | **not known yet** |

## What you need

| Part | Tested with |
|---|---|
| Outdoor unit with F1/F2 bus (NASA protocol) | AJ052TXJ3KG/EU, AJ040TXJ2KG |
| Indoor units | AR60F09C1AWNEU, AR60F12C1AWNEU |
| ESP32-H2 | Super Mini (HW-727), 4 MB flash |
| RS485 adapter | M5Stack ATOMIC RS485 Base (A131), 6 to 24 V input |
| Small parts | jumper wires, ferrules, multimeter |
| Software | Home Assistant, ESPHome 2026.12.2, a Thread border router |

One ESP serves the whole system. Connect it at whichever indoor unit is easiest to reach. Two outdoor units need two ESPs.

![One ESP per outdoor unit, at any indoor unit](docs/img/bus.svg)

## Step by step

### Step 1: Flash the listening firmware

1. Copy [`esphome/listen-only.yaml`](esphome/listen-only.yaml) into your ESPHome folder.
2. Connect the ESP32-H2 to your computer by USB and install the firmware from the ESPHome dashboard.

This firmware cannot send anything to the air conditioner. It is a safe way to check the wiring first.

### Step 2: Wire the ESP32 to the RS485 Base

Unplug USB first.

![Wiring diagram](docs/img/wiring.svg)

| ESP32-H2 | Base | Colour in the photos |
|---|---|---|
| 3V3 | 3V3 | red |
| GND | GND | brown |
| GPIO10 | 19 Tx | yellow |
| GPIO11 | 22 Rx | green |
| 5V | 5V | orange, **step 6 only** |

No extra parts are needed: the tested build runs without a pull-up resistor. If you ever see bus errors while the ESP starts, a 10 kΩ resistor between GPIO10 and 3V3 is an option. It is not tested here.

The photos show the finished state after step 6, so the orange 5V wire is already connected.

| ESP32-H2 | RS485 Base |
|---|---|
| <img src="docs/img/photo-h2-pins.jpg" width="380" alt="ESP32-H2 with yellow on GPIO10, green on GPIO11, red on 3V3, brown on GND and orange on 5V"> | <img src="docs/img/photo-rs485-base.jpg" width="300" alt="RS485 Base with bus and 12 V wires on top and jumper wires to the ESP32 below"> |

<details>
<summary>Another view of the ESP32-H2 pins</summary>

<img src="docs/img/photo-h2-wires.jpg" width="500" alt="Close-up of the ESP32-H2 pin labels and jumper wires">

</details>

### Step 3: Connect the bus

1. **Switch off the breaker of the whole system** and check that there is no voltage.
2. Open the terminal cover of one indoor unit. The terminals are 1(L), 2(N), F1 and F2. **L and N are mains.**
3. Connect **A to F1** and **B to F2**. Leave the existing wires in place.
4. Keep the ESP and the Base insulated and away from the mains terminals.
5. Breaker on, then plug in USB. A laptop on battery is the safer choice here.

### Step 4: Check that you receive data

Open the USB log. After about a minute you should see your units:

```
Discovered devices:
  Outdoor: 10.00.00
  Indoor:  20.00.00, 20.00.01, 20.00.02
```

Write down the addresses. To find out which room is which, switch the units on one after the other with the remote and run the saved log through the decoder:

```
node tools/nasa-decode.js my-log.txt
```

Nothing there? See [Troubleshooting](#troubleshooting).

### Step 5: Flash the control firmware

1. Copy [`esphome/samsung-ac.yaml`](esphome/samsung-ac.yaml) into your ESPHome folder. Set the room names, and add or delete `devices` blocks to match your addresses.
2. Add the two entries from [`esphome/secrets.yaml.example`](esphome/secrets.yaml.example) to your `secrets.yaml`:
   - `thread_tlv`: the active dataset of your Thread network. Home Assistant shows it in the Thread integration, in the details of your network. On an OpenThread border router, `ot-ctl dataset active -x` prints it.
   - `samsung_ac_api_key`: create it with `openssl rand -base64 32`.
3. Install the firmware by USB. Later updates go over Thread.
4. Home Assistant should discover the device under **Settings → Devices & services**.
5. Test one room first: on, target temperature, off. Then the others.

### Step 6 (optional): Power it from the indoor unit

Behind the cover there is a loose 14-pin connector, called **Sub PBA** in Samsung's documents. Pin 9 is GND and pin 10 is +12 V.

<img src="docs/img/photo-12v-connector.jpg" width="330" alt="14-pin Sub PBA connector, brown jumper on pin 9 at the white wire, red jumper on pin 10 at the pink-red wire">

In the photo, pin 9 has a white wire and pin 10 a pink-red one. Other units use other colours, so **measure first**.

1. Unplug USB. Breaker off, check that there is no voltage.
2. Fix your meter probes to pins 9 and 10. Breaker on, measure: about **12 V DC, plus on pin 10**. Breaker off.
3. Connect pin 9 to **G** and pin 10 to **DC 24V** on the Base. Leave the 5V wire to the ESP32 off.
4. Breaker on. Measure about **5 V** between 5V and GND on the Base. Breaker off.
5. Connect the Base's 5V to the 5V pin of the ESP32. Insulate everything.
6. Breaker on. The device should come back in Home Assistant by itself within about two minutes.

> [!CAUTION]
> Never connect USB and 12 V at the same time. 12 V goes only to the Base, never to the ESP32. If the voltage collapses to 4 to 8 V under load, you are on the wrong pins: stop.

Plug-in jumper wires are fine for a test. For permanent use, take ferrules in the screw terminals and secure the plug on the connector.

### Step 7: Retire the cloud

Keep SmartThings as a fallback for a week or two. When you are happy, move your automations to the new entities and then block the units' internet access in your router.

## Troubleshooting

| Problem | Try this |
|---|---|
| No units found | Swap A and B. Check GPIO10 and GPIO11. Check that the Base gets 3.3 V |
| Still nothing | TX must be high when idle. Low or floating, the Base transmits all the time and blocks the bus |
| Messages missing in the log | Use raw logging only, as in `listen-only.yaml`. Heavy text output caused gaps here |
| Does not join Thread | Test it close to the border router. Check `thread_tlv` |
| Found by Home Assistant but not reachable | Your Home Assistant host needs an IPv6 route to the Thread network |
| Target, fan or swing empty or wrong after a restart | Normal for up to about two minutes, until each unit has reported. Let automations wait |
| A command has no effect | Some combinations did nothing here, for example WindFree in heat mode or a fan speed while Quiet is active. See [details](docs/details.md#commands-without-effect) |
| Fan jumps to auto | Changing the mode from Home Assistant also sets the fan to auto. The component works that way |
| Addresses `20.ff.ff` or `ff.ff.ff` | Seen only while the system starts after power-on. Ignore them |

## Details

- [Technical details](docs/details.md): electrical notes, protocol, message IDs, measurements
- [`logs/`](logs): cleaned bus recordings of both systems
- [`tools/`](tools): log decoder and log cleaner
- [Publishing checklist](docs/publishing.md): for everyone who wants to share logs or photos

**Never publish raw logs.** They contain the serial number of the outdoor unit and the Wi-Fi MAC addresses of the indoor units. Run `tools/anonymize.js` first. Compiled firmware contains your Thread key and API key.

## Similar projects

We found no other build that connects this bus over Thread (searched January 2027). These come close:

| Project | What is different |
|---|---|
| [esphome_samsung_hvac_bus](https://github.com/omerfaruk-aran/esphome_samsung_hvac_bus) | The component used here. Its documentation uses an M5Stack ATOM Lite, which connects over Wi-Fi |
| [ha-samsung-hvac-bus](https://github.com/GeneralTgul/ha-samsung-hvac-bus) | Home Assistant integration without an ESP. Uses an Elfin EW11 RS485 to Wi-Fi bridge. [Guide in German](https://www.simon42.com/samsung-klimaanlage-lokal-home-assistant/) |
| [LocalThings](https://github.com/mbillow/localthings) | Home Assistant integration that uses the built-in Wi-Fi of the units. No wiring and no extra hardware |
| [nasactl](https://github.com/paolostivanin/nasactl) | Another ESPHome component for the same protocol, mainly for Samsung heat pumps (EHS) |

We have only tested the first one.

## Related questions upstream

| Thread | What we can add |
|---|---|
| [Issue 364](https://github.com/omerfaruk-aran/esphome_samsung_hvac_bus/issues/364): no data from an AJ052TXJ3KG/EU | The same model works here, connected at an indoor unit. Reading and control both work. The original setup in that issue is still unsolved |
| [Discussion 348](https://github.com/omerfaruk-aran/esphome_samsung_hvac_bus/discussions/348): which address is which room? | Switch one unit at a time and watch the log, see step 4 |
| [Discussion 385](https://github.com/omerfaruk-aran/esphome_samsung_hvac_bus/discussions/385): can the Samsung Wi-Fi stay connected? | Yes here: SmartThings and the ESP worked side by side (NASA protocol, built-in Wi-Fi). The thread reports problems on an older non-NASA system |
| [Discussion 424](https://github.com/omerfaruk-aran/esphome_samsung_hvac_bus/discussions/424): how good are the power values? | 2 to 7 % below a separate meter here, see [details](docs/details.md#power-reading-compared-with-a-meter) |
| [Discussion 357](https://github.com/omerfaruk-aran/esphome_samsung_hvac_bus/discussions/357): fan jumps to auto when the mode changes | Same component behaviour, no fix here |
| [Issue 418](https://github.com/omerfaruk-aran/esphome_samsung_hvac_bus/issues/418): room temperature freezes after switching off | Open upstream. We have not checked it here |

## Credits

- [esphome_samsung_hvac_bus](https://github.com/omerfaruk-aran/esphome_samsung_hvac_bus) (MIT) does the real work of speaking Samsung's protocol.
- The 12 V pins were found by users in [discussion 39](https://github.com/omerfaruk-aran/esphome_samsung_hvac_bus/discussions/39) of that project.
- [ESPHome](https://esphome.io) provides Thread, the Home Assistant connection and updates.

Not affiliated with Samsung, M5Stack or Espressif.

## Licence

Everything in this repository is under the [MIT licence](LICENSE). The firmware you build also contains other projects, including GPLv3 code from ESPHome. See [THIRD_PARTY.md](THIRD_PARTY.md) for the list and for what applies if you share a compiled firmware.
