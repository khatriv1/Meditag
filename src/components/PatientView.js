import React, { useState, useEffect } from "react";

import { API_URL } from "../config";

const PatientView = ({ patientId, onBack }) => {
  const [patient, setPatient] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPatient = async () => {
      try {
        const res = await fetch(`${API_URL}/api/patients/lookup/${patientId}`);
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

    fetchPatient();
  }, [patientId]);

  const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC",
    });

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

  if (loading) {
    return <p className="text-center text-gray-500 py-8">Loading patient record...</p>;
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600 mb-4">{error}</p>
        <button onClick={onBack} className="bg-accent text-white px-4 py-2 rounded-md hover:bg-blue-700">
          Go to MedSnap
        </button>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-1">Patient Record</h2>
      <p className="text-sm text-gray-500 mb-4">Retrieved via QR code scan</p>

      <div className="space-y-3 text-sm">
        <div className="p-3 bg-gray-50 rounded-md">
          <span className="font-medium text-gray-600">Name:</span>{" "}
          <span className="text-gray-900 text-base font-semibold">{patient.name}</span>
        </div>
        <div className="p-3 bg-gray-50 rounded-md">
          <span className="font-medium text-gray-600">Date of Birth:</span>{" "}
          <span className="text-gray-900">{formatDate(patient.dob)}</span>
        </div>
        <div className="p-3 bg-gray-50 rounded-md">
          <span className="font-medium text-gray-600">Allergies:</span>
          <div className="mt-1">{renderList(patient.criticalData?.allergies)}</div>
        </div>
        <div className="p-3 bg-gray-50 rounded-md">
          <span className="font-medium text-gray-600">Medications:</span>
          <div className="mt-1">{renderList(patient.criticalData?.medications)}</div>
        </div>
        <div className="p-3 bg-gray-50 rounded-md">
          <span className="font-medium text-gray-600">Chronic Conditions:</span>
          <div className="mt-1">{renderList(patient.criticalData?.chronicConditions)}</div>
        </div>
      </div>

      <button
        onClick={onBack}
        className="mt-6 w-full bg-accent text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
      >
        Go to MedSnap
      </button>
    </div>
  );
};

export default PatientView;
