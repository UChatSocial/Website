import { useState } from 'react';
import { QrCode, RefreshCw, KeyRound } from 'lucide-react';
import { UChatLogo } from './UChatLogo';

const SAMPLE_CODES = ['K8M4-9P2X', 'R4N7-2W6Q', 'T9H3-5V8C', 'M2J6-8D4K'];

const QR_MATRIX = [
  '111111101011011',
  '100000100100101',
  '101110101110010',
  '101110100011011',
  '101110101001100',
  '100000101100101',
  '111111101010101',
  '000000000101010',
  '101101110001101',
  '010010001110010',
  '111011010101101',
  '000000001010011',
  '111111100111010',
  '100000101000101',
  '101110101101011',
];

export function PairingPreview() {
  const [mode, setMode] = useState<'qr' | 'code'>('qr');
  const [codeIndex, setCodeIndex] = useState(0);

  const currentCode = SAMPLE_CODES[codeIndex];

  const handleRotateCode = () => {
    setCodeIndex((prev) => (prev + 1) % SAMPLE_CODES.length);
  };

  return (
    <div className="rounded-2xl border border-[#0B2416]/10 bg-white p-6 sm:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-base font-semibold text-[#0B1A13]">
            Pairing Preview
          </h3>
          <p className="mt-1 text-xs text-[#50685A]">
            Choose QR scan or 8-character pairing code from UChat Android.
          </p>
        </div>

        {/* Segmented Control */}
        <div
          role="tablist"
          aria-label="Pairing method preview"
          className="inline-flex shrink-0 items-center rounded-lg border border-[#0B2416]/10 bg-[#F4F8F6] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'qr'}
            onClick={() => setMode('qr')}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
              mode === 'qr'
                ? 'bg-white text-[#0E7A3D] shadow-xs'
                : 'text-[#50685A] hover:text-[#0B1A13]'
            }`}
          >
            <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
            <span>QR Code</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'code'}
            onClick={() => setMode('code')}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
              mode === 'code'
                ? 'bg-white text-[#0E7A3D] shadow-xs'
                : 'text-[#50685A] hover:text-[#0B1A13]'
            }`}
          >
            <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Pairing Code</span>
          </button>
        </div>
      </div>

      <div className="mt-6 flex min-h-[210px] flex-col items-center justify-center rounded-xl border border-[#0B2416]/8 bg-[#F8FAF9] p-6">
        {mode === 'qr' ? (
          <div className="flex flex-col items-center">
            <div className="relative rounded-xl border border-[#0B2416]/12 bg-white p-3 shadow-xs">
              <svg
                viewBox="0 0 15 15"
                className="h-36 w-36"
                role="img"
                aria-label="Illustrative UChat Web QR pairing code"
              >
                {QR_MATRIX.map((row, y) =>
                  row.split('').map((cell, x) => {
                    const inCenter = x >= 5 && x <= 9 && y >= 5 && y <= 9;
                    if (inCenter || cell !== '1') return null;
                    return (
                      <rect
                        key={`${x}-${y}`}
                        x={x}
                        y={y}
                        width={0.92}
                        height={0.92}
                        rx={0.18}
                        fill="#0B1A13"
                      />
                    );
                  })
                )}
              </svg>
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="rounded-lg bg-white p-1">
                  <UChatLogo size={30} />
                </div>
              </div>
            </div>
            <p className="mt-3 font-mono text-xs text-[#50685A]">
              Android · Settings → Linked Devices → Scan QR
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center">
            <p className="text-xs text-[#50685A]">
              Enter this 8-character pairing code in UChat Android
            </p>
            <div className="mt-4 flex items-center gap-1.5 sm:gap-2">
              {currentCode.split('').map((char, idx) =>
                char === '-' ? (
                  <span
                    key={idx}
                    className="px-1 font-mono text-lg text-[#50685A]"
                    aria-hidden="true"
                  >
                    –
                  </span>
                ) : (
                  <span
                    key={idx}
                    className="flex h-11 w-9 items-center justify-center rounded-lg border border-[#17B274]/35 bg-[#E8F7EE] font-mono text-lg font-semibold tabular-nums text-[#0B1A13] sm:w-10"
                  >
                    {char}
                  </span>
                )
              )}
            </div>
            <button
              type="button"
              onClick={handleRotateCode}
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-[#0E7A3D] transition-colors duration-150 hover:text-[#0B5C34]"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Preview another sample code</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
