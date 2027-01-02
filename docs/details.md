# Technical details

Measured and recorded on 2027-01-01 unless stated otherwise.

## Tested systems

| System | Indoor units | State |
|---|---|---|
| AJ052TXJ3KG/EU | 2 × AR60F12C1AWNEU, 1 × AR60F09C1AWNEU | reading and control |
| AJ040TXJ2KG | 2 × AR60F09C1AWNEU | reading only so far |

[Issue 364](https://github.com/omerfaruk-aran/esphome_samsung_hvac_bus/issues/364) of the component reports no data from an AJ052TXJ3KG/EU. Here the same model works with the ESP connected at an indoor unit, for reading and for control. We reported the reading result there. The cause in the original setup is still unknown.

## Electrical

- **Bus:** RS485 on F1/F2, 9600 baud, 8 data bits, even parity, 1 stop bit.
- **Base power path:** 6 to 24 V at `DC 24V` and `G` becomes 5 V. The `5V` pin of the Base is an **output**.
- **RS485 chip:** runs from the 3V3 pin, which the ESP32 supplies. 5V and 3V3 are separate rails.
- **Direction switching:** the Base switches to sending by itself while TX is low. An idle TX must be high, which the firmware ensures once it runs. While the ESP starts, the pin is briefly undefined. The tested build has no pull-up resistor and showed no problems.
- **Termination:** the 120 Ω resistor is not fitted on the Base, so it does not load the bus.
- **12 V source:** Sub PBA connector, pin 9 GND, pin 10 +12 V. 12.42 V measured with the ESP32-H2 and the Base running.

## Firmware

| | Value |
|---|---|
| ESPHome / ESP-IDF | 2026.12.2 / 6.1.1 |
| `samsung_ac` component | commit `d401dfa` |
| Program space | 52 % of 1.75 MB |
| RAM | 41 % |
| Ping over Thread | 50 of 50 answered, 91 ms on average, several hops |
| Offline during an update | just under 2 minutes |

With this configuration the component transmits only when a command arrives. It sends nothing by itself at start-up. After a command it waits for an acknowledgement and repeats if needed.

## Protocol notes

- Frames start with `32`, end with `34` and carry a CRC16 (CCITT).
- Outdoor unit: `10.00.00`. Indoor units: `20.00.00` and up. Separate systems reuse the same addresses.
- One to five extra bytes, mostly `FD`, usually arrive before a frame. The component discards them and the frames stay intact.
- Discarded bytes are logged only at level VERBOSE. At DEBUG a log can look perfect while frames are missing.

## Message IDs seen

| ID | Meaning | Values seen | Certainty |
|---|---|---|---|
| 0x4000 | power | 0 off, 1 on | tested by switching |
| 0x4201 | target temperature × 10 | 210 to 250 | tested by switching |
| 0x4006 | fan mode | 0 auto, 1 low, 3 high; also 2 and 4 | change 0 to 3 tested by switching; 1, 2 and 4 only seen |
| 0x4011 | vertical swing | 0, 1 | seen in a swing test |
| 0x407e | horizontal swing | 0, 1 | seen in a swing test |
| 0x4001 | mode | 4 = heat | only heat seen |
| 0x4203 | room temperature × 10 | 175 to 227 | from the component, plausible |
| 0x4038 | humidity in % | 40 to 48 | from the component, plausible |
| 0x8204 | outdoor temperature × 10 | 50 to 78 | from the component, plausible |
| 0x8235 | error code | 0 | from the component |
| 0x8413 | power in W | 0 to 1229 | compared with a meter, see below |
| 0x0607 | serial number | | **private**, blanked in the logs |
| 0x061c | Wi-Fi MAC of the indoor unit | | **private**, blanked in the logs |

The outdoor unit state shows `OP_SAFETY` for a bit over two minutes after a start, then `OP_NORMAL`. Seen twice, with error code 0 both times.

## Commands without effect

Commands without effect on one AR60F unit (2027-01-02). The unit kept its old state and reported no error:

| Command | Situation |
|---|---|
| mode auto | sent once while in fan-only mode |
| fan auto | in fan-only mode, sent twice |
| WindFree | in heat mode. It works in cool mode |
| fan Turbo, medium, high | while the Quiet preset was active |
| fan high | while WindFree was active |

We do not know yet whether the unit refuses these or the commands got lost.

## Power reading compared with a meter

One heating run on the AJ052TXJ3KG/EU, one indoor unit on. The meter is a separate energy meter for the same system.

| Outdoor unit (0x8413) | Meter | Difference |
|---|---|---|
| 740 W | 783 W | −5 % |
| 813 W | 838 W | −3 % |
| 895 W | 958 W | −7 % |
| 984 W | 1039 W | −5 % |
| 1101 W | 1126 W | −2 % |
| 1192 W | 1256 W | −5 % |
| 1229 W | 1276 W | −4 % |

- The value arrives about every 45 to 90 seconds, so it lags while the load changes quickly. Below 700 W the two readings differed more for that reason.
- Standby is not included: the unit reports 0 W while the meter shows 9 to 14 W.
- This is one run with a household meter, not a calibrated measurement.

## Recordings

| File | Frames | Content |
|---|---|---|
| `logs/aj040-2-indoor.txt` | 243 | two units: on, target +1 °C, fan to high, off |
| `logs/aj052-3-indoor.txt` | 499 | three units: on, target +1 °C, off |

Serial numbers and MAC addresses are replaced by zeros and the checksums recalculated. All other frames are unchanged.
