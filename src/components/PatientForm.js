import React, { useState } from "react";
import { QRCodeCanvas } from "qrcode.react";

import { API_URL, APP_URL } from "../config";

const EMPTY_FORM = {
  name: "",
  dob: "",
  allergies: "",
  medications: "",
  chronicConditions: "",
};

const PatientForm = ({ prefill }) => {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: null, message: "" });
  const [savedPatient, setSavedPatient] = useState(null);
  const [showRecord, setShowRecord] = useState(false);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (prefill) {
      setForm((prev) => ({ ...prev, ...prefill }));
    }
  }, [prefill]);

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Name is required.";
    if (!form.dob) newErrors.dob = "Date of birth is required.";
    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const splitCSV = (str) =>
    str
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: null, message: "" });
    setSavedPatient(null);

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);

    try {
      const body = {
        name: form.name.trim(),
        dob: form.dob,
        criticalData: {
          allergies: splitCSV(form.allergies),
          medications: splitCSV(form.medications),
          chronicConditions: splitCSV(form.chronicConditions),
        },
      };

      const res = await fetch(`${API_URL}/api/patients/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to save patient.");
      }

      setSavedPatient(data.data);
      setShowRecord(false);
      setStatus({ type: "success", message: "Patient record created successfully!" });
      setForm(EMPTY_FORM);
      setErrors({});
    } catch (err) {
      setStatus({ type: "error", message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const fieldClass = (name) =>
    `w-full p-2 border rounded-md focus:outline-none focus:ring-2 ${
      errors[name]
        ? "border-red-400 focus:ring-red-300"
        : "border-gray-300 focus:ring-blue-300"
    }`;

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Patient Form</h2>

      {status.type && (
        <div
          className={`mb-4 p-3 rounded-md text-sm ${
            status.type === "success"
              ? "bg-green-50 text-green-800 border border-green-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          {status.message}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            className={fieldClass("name")}
            placeholder="Enter patient name"
          />
          {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Date of Birth <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            name="dob"
            value={form.dob}
            onChange={handleChange}
            className={fieldClass("dob")}
          />
          {errors.dob && <p className="text-red-500 text-xs mt-1">{errors.dob}</p>}
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Allergies</label>
          <input
            type="text"
            name="allergies"
            value={form.allergies}
            onChange={handleChange}
            className={fieldClass("allergies")}
            placeholder="e.g. Penicillin, Peanuts"
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Medications</label>
          <input
            type="text"
            name="medications"
            value={form.medications}
            onChange={handleChange}
            className={fieldClass("medications")}
            placeholder="e.g. Metformin, Lisinopril"
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Chronic Conditions
          </label>
          <input
            type="text"
            name="chronicConditions"
            value={form.chronicConditions}
            onChange={handleChange}
            className={fieldClass("chronicConditions")}
            placeholder="e.g. Diabetes, Hypertension"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-accent text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? "Saving..." : "Save Patient Record"}
        </button>
      </form>

      {savedPatient && (
        <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded-md text-center">
          <h3 className="font-semibold text-gray-800 mb-2">Patient QR Code</h3>
          <p className="text-sm text-gray-600 mb-3">
            Scan this code to retrieve the patient record.
          </p>
          <p className="text-lg font-bold text-accent mb-3">{savedPatient.patientId}</p>
          <div className="inline-block p-3 bg-white rounded-lg shadow">
            <QRCodeCanvas value={`${APP_URL}/patient/${savedPatient.patientId}`} size={180} />
          </div>

          {!showRecord && (
            <button
              onClick={() => setShowRecord(true)}
              className="mt-3 w-full bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
            >
              View Patient Record
            </button>
          )}

          {showRecord && (
            <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg text-left">
              <h4 className="font-bold text-gray-800 mb-2">Saved Record</h4>
              <div className="space-y-1 text-sm">
                <p><span className="font-medium text-gray-600">Name:</span> {savedPatient.name}</p>
                <p><span className="font-medium text-gray-600">DOB:</span> {new Date(savedPatient.dob).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })}</p>
                <p><span className="font-medium text-gray-600">Allergies:</span> {savedPatient.criticalData?.allergies?.join(", ") || "None"}</p>
                <p><span className="font-medium text-gray-600">Medications:</span> {savedPatient.criticalData?.medications?.join(", ") || "None"}</p>
                <p><span className="font-medium text-gray-600">Chronic Conditions:</span> {savedPatient.criticalData?.chronicConditions?.join(", ") || "None"}</p>
              </div>
              <button
                onClick={() => setShowRecord(false)}
                className="mt-3 text-sm text-gray-500 hover:text-gray-700 underline"
              >
                Hide Record
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PatientForm;
