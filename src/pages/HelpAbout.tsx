export default function HelpAbout() {
  return (
    <div className="p-6 space-y-6">

      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-cyan-400 flex items-center justify-center text-cyan-400 text-lg font-bold">
          ?
        </div>

        <h1 className="text-2xl font-bold text-white">
          Help & About
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        <div className="rounded-xl border border-slate-700 bg-slate-900 p-6">

          <h2 className="text-lg font-bold text-white mb-5">
            About the System
          </h2>

          <p className="text-sm leading-6 text-slate-400">
            AI-Based Fake Identity & Document Screening System is an
            intelligent document-screening platform designed to assist
            authorized officers with document processing, OCR extraction,
            validation, anomaly analysis, face verification and risk
            assessment.
          </p>

          <div className="flex justify-between items-center py-4 mt-4 border-b border-slate-700">
            <span className="text-sm text-slate-500">Version</span>
            <span className="text-sm font-semibold text-slate-300">
              2.4.1
            </span>
          </div>

          <div className="flex justify-between items-center py-4 border-b border-slate-700">
            <span className="text-sm text-slate-500">
              Application Status
            </span>

            <span className="text-sm font-semibold text-orange-400">
              Under Testing
            </span>
          </div>

          <div className="mt-5 pt-4">
            <p className="text-xs italic leading-5 text-slate-500">
              This web application is currently under testing and continuous
              development. Some features may be refined or improved as the
              system evolves.
            </p>
          </div>

        </div>

        <div className="rounded-xl border border-slate-700 bg-slate-900 p-6">

          <h2 className="text-lg font-bold text-white mb-5">
            Features
          </h2>

          <ul className="space-y-4 text-sm text-slate-300">
            {[
              "OCR Extraction",
              "Document Screening",
              "Document Validation",
              "Tampering / Anomaly Analysis",
              "Face Verification",
              "Risk Assessment",
              "Screening History",
              "Officer Authentication",
              "Audit Trail",
              "Analytics",
            ].map((feature) => (
              <li key={feature} className="flex items-center gap-3">
                <span className="text-cyan-400">•</span>
                {feature}
              </li>
            ))}
          </ul>

        </div>

      </div>
    </div>
  );
}