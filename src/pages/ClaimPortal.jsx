import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { sendInspectionLink, listInspections } from "../api";
import { QrCode, ArrowRight, X, Camera } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function ClaimPortal() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1 = QR & Button, 2 = Form

  const [type, setType] = useState("vehicle");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    policy: "",
    claim: "",
    quotation: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async () => {
     setError("");
     if (!form.name || !form.email || !form.phone) {
       setError("Please fill in all required fields (Name, Email, Phone).");
       return;
     }

     const payload = {
        type,
        customer_name: form.name,
        phone_number: form.phone,
        email: form.email,
        policy_number: form.policy,
        isDemoTemplate: true,
     };

     if (type === "vehicle") payload.quotation_number = form.quotation;
     else payload.claim_number = form.claim;

     setLoading(true);
     try {
         const res = await sendInspectionLink(payload);
         console.log("Send link response:", res);

         let foundLink = res?.link || res?.data?.link;
         
         if (!foundLink) {
             // Fallback: fetch from listInspections matching the customer details
             const listRes = await listInspections({ sort_by: "des", page: 1, name: form.name });
             const results = Array.isArray(listRes) ? listRes : listRes?.results || [];
             if (results.length > 0) {
                 foundLink = results[0]?.link;
             }
         }

         if (foundLink) {
             const url = new URL(foundLink);
             // navigate to the pathname which is /component/user_id/unique_id
             navigate(url.pathname);
         } else {
             setError("Claim created, but couldn't get the redirect link. Please wait for an SMS.");
         }
     } catch (err) {
         setError(err?.data?.detail || err?.message || "Failed to submit. Please try again.");
     } finally {
         setLoading(false);
     }
  };

  const types = [
    { id: "vehicle", label: "Vehicle Inspection" },
    { id: "motor", label: "Motor Claim" },
    { id: "windshield", label: "Wind Shield Claim" },
  ];

  if (step === 1) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6" style={{ fontFamily: "'DM Sans', sans-serif" }}>
         <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 w-full max-w-sm flex flex-col items-center text-center fade-in">
            <div className="w-20 h-20 bg-[#eef5fb] border border-[#b3d4ed] rounded-full flex items-center justify-center mb-6 shadow-sm">
               <QrCode className="w-10 h-10 text-[#1e6fa8]" />
            </div>
            <h1 className="text-2xl font-extrabold text-gray-900 mb-2">Self-Serve Portal</h1>
            <p className="text-sm text-gray-500 mb-8 font-medium">Scan to file on your phone or continue here to report your claim instantly.</p>
            
            <div className="w-48 h-48 bg-gray-50 rounded-2xl mb-8 p-3 flex items-center justify-center border-2 border-dashed border-gray-300 relative overflow-hidden transition-all hover:border-gray-400 cursor-pointer">
               <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://dezzex.ae/claim-portal" alt="QR Code" className="w-full h-full mix-blend-multiply opacity-80" />
               <div className="absolute inset-0 bg-gradient-to-t from-gray-100/50 to-transparent pointer-events-none" />
            </div>

            <button onClick={() => setStep(2)} className="w-full py-4 rounded-xl font-bold text-white bg-gradient-to-r from-green-600 to-[#1a8a3c] hover:from-green-700 hover:to-green-800 transition-all shadow-lg shadow-green-200 flex items-center justify-center gap-2 transform active:scale-[0.98]">
               Proceed to File Claim <ArrowRight className="w-5 h-5 ml-1" />
            </button>
         </div>
         <style>{`
           .fade-in { animation: fadeIn 0.4s ease-out; }
           @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
         `}</style>
      </div>
    );
  }

  return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-10 px-4" style={{ fontFamily: "'DM Sans', sans-serif" }}>
         <div className="bg-white rounded-3xl shadow-xl w-full max-w-xl border border-gray-100 overflow-hidden flex flex-col max-h-[90vh] fade-in">
            {/* Header */}
            <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-b from-white to-gray-50/50">
                <div>
                   <h2 className="text-[20px] font-extrabold text-gray-900 tracking-tight">File a New Claim</h2>
                   <p className="text-[13px] text-gray-500 font-medium mt-1">Please fill in the details below to proceed</p>
                </div>
                <button onClick={() => setStep(1)} className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:text-gray-900 hover:bg-gray-200 transition-colors shadow-sm">
                   <X className="w-4 h-4" />
                </button>
            </div>

            {/* Body */}
            <div className="p-8 overflow-y-auto flex-1 space-y-7 custom-scrollbar">
                {error && <div className="p-4 bg-red-50 text-red-700 border border-red-100 text-[13px] font-semibold rounded-xl shadow-sm">{error}</div>}
                
                {/* Type Selection */}
                <div>
                    <label className="block text-[13px] font-bold text-gray-700 mb-3 tracking-wide">Claim Type <span className="text-red-500">*</span></label>
                    <div className="flex flex-col gap-3">
                        {types.map(t => (
                            <label key={t.id} className={`flex items-center gap-4 p-4 border rounded-2xl cursor-pointer transition-all ${type === t.id ? "bg-[#f4faef] border-[#1a8a3c] shadow-sm transform scale-[1.01]" : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"}`}>
                               <input type="radio" name="type" value={t.id} checked={type === t.id} onChange={() => setType(t.id)} className="w-4 h-4 text-[#1a8a3c] focus:ring-[#1a8a3c] border-gray-300 cursor-pointer" />
                               <span className={`text-[14px] font-bold ${type === t.id ? "text-[#1a8a3c]" : "text-gray-700"}`}>{t.label}</span>
                            </label>
                        ))}
                    </div>
                </div>

                {/* Form Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                    { id: "name", label: "Full Name", placeholder: "Enter your full name", type: "text", required: true },
                    { id: "email", label: "Email Address", placeholder: "Enter email", type: "email", required: true },
                    { id: "phone", label: "Phone Number", placeholder: "Enter phone no", type: "tel", required: true },
                    { id: "policy", label: "Policy Number", placeholder: "Enter policy number", type: "text", required: false },
                    type === "vehicle" 
                      ? { id: "quotation", label: "Quotation Number", placeholder: "Enter quotation number", type: "text", required: false }
                      : { id: "claim", label: "Claim Number", placeholder: "Enter claim number", type: "text", required: false }
                ].map(field => (
                    <div key={field.id} className={field.id === "name" || field.id === "email" ? "md:col-span-2" : ""}>
                        <label className="block text-[12px] font-bold text-gray-700 mb-1.5 uppercase tracking-wider">{field.label} {field.required && <span className="text-red-500">*</span>}</label>
                        <input name={field.id} type={field.type} value={form[field.id]} onChange={handleChange} placeholder={field.placeholder} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl font-medium text-gray-800 text-sm outline-none focus:bg-white focus:ring-2 focus:ring-[#1a8a3c]/20 focus:border-[#1a8a3c] transition-all shadow-sm placeholder:font-normal" />
                    </div>
                ))}
                </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-100 bg-gray-50/50">
               <button onClick={handleSubmit} disabled={loading} className="w-full py-4 rounded-xl font-bold text-white bg-gradient-to-r from-green-600 to-[#1a8a3c] hover:from-green-700 hover:to-green-800 hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:hover:shadow-none transform active:scale-[0.98]">
                  {loading ? (
                    <span className="flex items-center gap-2">
                       <svg className="animate-spin h-5 w-5 text-white" stroke="currentColor" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                       Processing Request...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">Proceed to Camera <Camera className="w-5 h-5"/></span>
                  )}
               </button>
               <p className="text-center text-[11px] text-gray-400 mt-3 font-medium">By proceeding, you agree to capture and upload inspection images.</p>
            </div>
         </div>
      </div>
  );
}
