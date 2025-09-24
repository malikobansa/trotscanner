import React, { useMemo, useState, useCallback } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import {
  CameraView,
  useCameraPermissions,
  type BarcodeScanningResult,
  type BarcodeType,
} from "expo-camera";
import tw from "twrnc";

export default function ScanWithExpoCamera() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [last, setLast] = useState<{ data?: string; type?: string }>({});
  const [facing, setFacing] = useState<"back" | "front">("back");
  const [torch, setTorch] = useState<"on" | "off">("off");

  // Allowed formats (these are values of BarcodeType; ok to just keep as strings too)
  const barcodeTypes: BarcodeType[] = useMemo(
    () => [
      "qr",
      "pdf417",
      "aztec",
      "ean13",
      "ean8",
      "upc_a",
      "upc_e",
      "code39",
      "code93",
      "code128",
      "itf14",
      "datamatrix",
    ],
    []
  );

  const handleBarCodeScanned = useCallback((result: BarcodeScanningResult) => {
    // result: { data: string; type: string; ... }
    const { data, type } = result;
    setScanned(true);
    setLast({ data, type }); // `type` is a string here; display/use as-is
    // If you need to treat it as BarcodeType elsewhere:
    // const typed = type as BarcodeType;
  }, []);

  if (!permission) {
    return (
      <View style={tw`flex-1 items-center justify-center bg-black`}>
        <Text style={tw`text-white`}>Checking camera permission…</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={tw`flex-1 items-center justify-center p-6`}>
        <Text style={tw`text-lg font-bold mb-2`}>Camera permission needed</Text>
        <Text style={tw`text-gray-600 text-center mb-4`}>
          We need access to your camera to scan barcodes and QR codes.
        </Text>
        <TouchableOpacity onPress={requestPermission} style={tw`bg-blue-600 px-6 py-3 rounded-lg`}>
          <Text style={tw`text-white font-bold`}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={tw`flex-1 bg-black`}>
      <CameraView
        style={tw`absolute inset-0`}
        facing={facing}
        enableTorch={torch === "on"}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        barcodeScannerSettings={{ barcodeTypes }}  // ✅ correct shape
      />

      {/* simple overlay + controls */}
      <View style={tw`flex-1 justify-between items-center pt-12 pb-8`}>
        <Text style={tw`text-white text-lg font-bold`}>Point the camera at a code</Text>
        <View style={tw`w-64 h-64 border-4 border-white/90 rounded-xl`} />
        <View style={tw`w-full items-center px-4`}>
          <View style={tw`flex-row gap-3 mb-3`}>
            <TouchableOpacity onPress={() => setFacing((f) => (f === "back" ? "front" : "back"))}
              style={tw`bg-white/10 px-4 py-2 rounded-lg border border-white/30`}>
              <Text style={tw`text-white`}>Flip</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setTorch((t) => (t === "on" ? "off" : "on"))}
              style={tw`bg-white/10 px-4 py-2 rounded-lg border border-white/30`}>
              <Text style={tw`text-white`}>Flash: {torch === "on" ? "On" : "Off"}</Text>
            </TouchableOpacity>
            {scanned && (
              <TouchableOpacity onPress={() => setScanned(false)} style={tw`bg-blue-600 px-4 py-2 rounded-lg`}>
                <Text style={tw`text-white font-bold`}>Scan again</Text>
              </TouchableOpacity>
            )}
          </View>

          {last.data ? (
            <View style={tw`bg-gray-800 p-3 rounded-lg mt-2 w-full`}>
              <Text style={tw`text-white font-bold`}>Last Result</Text>
              <Text selectable style={tw`text-gray-300`}>{last.type}</Text>
              <Text selectable style={tw`text-gray-300`}>{last.data}</Text>
            </View>
          ) : (
            <Text style={tw`text-gray-300`}>{scanned ? "Paused" : "Scanning…"}</Text>
          )}
        </View>
      </View>
    </View>
  );
}
