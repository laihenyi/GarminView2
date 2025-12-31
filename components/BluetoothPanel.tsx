import React from 'react';
import { ConnectionStatus } from '../types';

interface BluetoothPanelProps {
  status: ConnectionStatus;
  onConnect: () => void;
  onDisconnect: () => void;
  deviceName?: string;
}

const BluetoothPanel: React.FC<BluetoothPanelProps> = ({ status, onConnect, onDisconnect, deviceName }) => {
  const isConnected = status === ConnectionStatus.CONNECTED;
  const isConnecting = status === ConnectionStatus.CONNECTING;
  const isError = status === ConnectionStatus.ERROR;

  return (
    <div className="bg-velo-card p-6 rounded-xl border border-slate-700 max-w-md w-full shadow-2xl backdrop-blur-xl">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.2-2.858.59-4.18" />
          </svg>
          Power Meter
        </h2>
        <div className={`h-3 w-3 rounded-full transition-colors duration-500 ${isConnected ? 'bg-green-500 shadow-[0_0_10px_rgba(74,222,128,0.7)]' : 'bg-slate-600'}`}></div>
      </div>

      {isConnected ? (
        <div className="bg-slate-800/50 p-4 rounded-lg border border-green-500/30 text-center">
          <p className="text-sm text-slate-400 mb-1">Connected Device</p>
          <p className="text-xl font-bold text-white mb-4">{deviceName || "Smart Trainer"}</p>
          <button 
            onClick={onDisconnect}
            className="w-full py-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded border border-red-500/30 transition-colors"
          >
            Disconnect
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-slate-400 text-sm">
            To enable the simulation, pair your Smart Trainer or Power Meter via Bluetooth.
            <br/><span className="text-xs text-slate-500 mt-1 block">*Requires Chrome/Edge on Desktop or Bluefy on iOS.</span>
          </p>
          
          <button 
            onClick={onConnect}
            disabled={isConnecting}
            className={`w-full py-4 text-velo-dark font-bold rounded transition-all flex justify-center items-center gap-2 ${
              isConnecting 
                ? 'bg-slate-500 cursor-wait' 
                : 'bg-velo-accent hover:bg-sky-400 hover:scale-[1.02]'
            }`}
          >
            {isConnecting ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Connecting...
              </>
            ) : (
              "PAIR DEVICE (BLE)"
            )}
          </button>

          {isError && (
            <p className="text-red-400 text-xs text-center border border-red-500/20 bg-red-500/10 p-2 rounded">
              Connection failed. Ensure device is on, advertising, and you are using a supported browser.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default BluetoothPanel;