import React, { useState, useEffect, useRef } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";

import { API_URL } from "../config";

const QRScanner = () => {
  const [patient, setPatient] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [manualId, setManualId] = useState("");
  const scannerRef = useRef(null);
  const lastScannedRef = useRef("");
  const scannerInitialized = useRef(false);

  const extractId = (text) => {
    const urlMatch = text.match(/\/patient\/([^\s/]+)/);
    if (urlMatch) return urlMatch[1];
    return text.trim();
  };

  const fetchPatient = async (rawInput) => {
    const trimmed = extractId(rawInput);
    if (!trimmed) return;

    setLoading(true);
    setError("");
    setPatient(null);

    try {
      const res = await fetch(`${API_URL}/api/patients/lookup/${trimmed}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Patient not found.");
      }

      setPatient(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (scannerInitialized.current) return;
    scannerInitialized.current = true;

    try {
      const scanner = new Html5QrcodeScanner("qr-reader", {
        fps: 10,
        qrbox: 250,
        rememberLastUsedCamera: true,
        showTorchButtonIfSupported: true,
      });

      scanner.render(
        (decodedText) => {
          if (decodedText !== lastScannedRef.current) {
            lastScannedRef.current = decodedText;
            fetchPatient(decodedText);
            scanner.clear().catch(() => {});
          }
        },
        () => {}
      );

      scannerRef.current = scanner;
    } catch (e) {
      console.error("Scanner init error:", e);
    }

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(() => {});
      }
    };
  }, []);

  const handleManualLookup = (e) => {
    e.preventDefault();
    fetchPatient(manualId);
  };

  const handleReset = () => {
    setPatient(null);
    setError("");
    setManualId("");
    lastScannedRef.current = "";
    scannerInitialized.current = false;
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC",
    });
  };

  const renderList = (items) => {
    if (!items || items.length === 0) return <span className="text-gray-400">None listed</span>;
    return items.map((item, i) => (
      <span
        key={i}
        className="inline-block bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded-full mr-1 mb-1"
      >
        {item}
      </span>
    ));
  };

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">QR Code Scanner</h2>

      {!patient && (
        <>
          <div id="qr-reader" style={{ width: "100%" }}></div>

          <div className="mt-4 p-4 bg-gray-50 border border-gray-200 rounded-lg">
            <p className="text-sm font-medium text-gray-700 mb-2">
              Or enter a Patient ID manually:
            </p>
            <form onSubmit={handleManualLookup} className="flex gap-2">
              <input
                type="text"
                value={manualId}
                onChange={(e) => setManualId(e.target.value)}
                placeholder="Paste patient ID here"
                className="flex-1 p-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
              />
              <button
                type="submit"
                disabled={!manualId.trim() || loading}
                className="bg-accent text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Look Up
              </button>
            </form>
          </div>
        </>
      )}

      {loading && (
        <div className="mt-4 text-center text-gray-500">
          <p>Loading patient record...</p>
        </div>
      )}

      {error && (
        <div className="mt-4 p-3 bg-red-50 text-red-800 border border-red-200 rounded-md text-sm">
          {error}
          <button
            onClick={handleReset}
            className="ml-3 underline text-red-600 hover:text-red-800"
          >
            Try again
          </button>
        </div>
      )}

      {patient && (
        <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
          <h3 className="font-bold text-lg text-gray-800 mb-3">Patient Record</h3>

          <div className="space-y-2 text-sm">
            <div>
              <span className="font-medium text-gray-600">Name:</span>{" "}
              <span className="text-gray-900">{patient.name}</span>
            </div>
            <div>
              <span className="font-medium text-gray-600">Date of Birth:</span>{" "}
              <span className="text-gray-900">{formatDate(patient.dob)}</span>
            </div>
            <div>
              <span className="font-medium text-gray-600">Allergies:</span>{" "}
              <div className="mt-1">{renderList(patient.criticalData?.allergies)}</div>
            </div>
            <div>
              <span className="font-medium text-gray-600">Medications:</span>{" "}
              <div className="mt-1">{renderList(patient.criticalData?.medications)}</div>
            </div>
            <div>
              <span className="font-medium text-gray-600">Chronic Conditions:</span>{" "}
              <div className="mt-1">{renderList(patient.criticalData?.chronicConditions)}</div>
            </div>
          </div>

          <button
            onClick={handleReset}
            className="mt-4 w-full bg-accent text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
          >
            Scan Another
          </button>
        </div>
      )}
    </div>
  );
};

export default QRScanner;
