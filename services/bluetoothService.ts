import { ConnectionStatus } from "../types";

// UUIDs for standard Bluetooth Cycling Services
const CYCLING_POWER_SERVICE = "cycling_power"; // 0x1818
const CYCLING_POWER_MEASUREMENT = "cycling_power_measurement"; // 0x2A63

export class BluetoothService {
  private device: BluetoothDevice | null = null;
  private server: BluetoothRemoteGATTServer | null = null;
  private onStatsUpdate: (power: number, cadence: number) => void;
  private onStatusChange: (status: ConnectionStatus) => void;

  constructor(
    onStatsUpdate: (power: number, cadence: number) => void,
    onStatusChange: (status: ConnectionStatus) => void
  ) {
    this.onStatsUpdate = onStatsUpdate;
    this.onStatusChange = onStatusChange;
  }

  async connect() {
    try {
      this.onStatusChange(ConnectionStatus.CONNECTING);

      // Request device with filter for Cycling Power
      this.device = await navigator.bluetooth.requestDevice({
        filters: [{ services: [CYCLING_POWER_SERVICE] }],
        optionalServices: [CYCLING_POWER_SERVICE] 
      });

      this.device.addEventListener('gattserverdisconnected', this.onDisconnected.bind(this));

      if (!this.device.gatt) {
        throw new Error("GATT server not available");
      }

      this.server = await this.device.gatt.connect();
      
      const service = await this.server.getPrimaryService(CYCLING_POWER_SERVICE);
      const characteristic = await service.getCharacteristic(CYCLING_POWER_MEASUREMENT);

      await characteristic.startNotifications();
      characteristic.addEventListener('characteristicvaluechanged', this.handlePowerMeasurement.bind(this));

      this.onStatusChange(ConnectionStatus.CONNECTED);
      console.log(`Connected to ${this.device.name}`);

    } catch (error) {
      console.error("Bluetooth Connection Error:", error);
      this.onStatusChange(ConnectionStatus.ERROR);
    }
  }

  disconnect() {
    if (this.device && this.device.gatt?.connected) {
      this.device.gatt.disconnect();
    }
  }

  private onDisconnected() {
    this.onStatusChange(ConnectionStatus.DISCONNECTED);
    console.log("Device disconnected");
  }

  // Parse standard BLE Cycling Power characteristic (0x2A63)
  private handlePowerMeasurement(event: Event) {
    const target = event.target as BluetoothRemoteGATTCharacteristic;
    const value = target.value;
    if (!value) return;

    const flags = value.getUint16(0, true);
    let offset = 2;

    // Instantaneous Power (Watts) - Mandatory (sint16)
    const power = value.getInt16(offset, true);
    offset += 2;

    // Check flags for Cadence
    // Bit 2: Crank Revolution Data Present
    let cadence = 0;
    if (flags & 0x20) {
      // Cumulative Crank Revolutions (uint16)
      // Last Crank Event Time (uint16)
      // We need previous values to calculate instantaneous cadence, 
      // but for this MVP we'll try to read if the device sends it directly or simplify.
      // Many modern trainers send pre-calculated cadence in specific fields or we need to calculate delta.
      // To keep it robust without complex state tracking of previous packets:
      // We will assume 0 cadence if not explicitly handled, or add simple logic later.
      // For now, let's just advance the offset.
      offset += 4; 
    }
    
    // NOTE: A full robust implementation calculates cadence from Crank Revolutions delta / Time delta.
    // For this prototype, we pass Power.
    
    // Send update
    this.onStatsUpdate(power, cadence); 
  }
}