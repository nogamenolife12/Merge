import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  ShieldAlert, 
  ShieldCheck, 
  ArrowRight, 
  RefreshCw, 
  Info, 
  ExternalLink,
  DollarSign,
  TrendingDown,
  Building,
  Users,
  AlertTriangle,
  FileText,
  Briefcase
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip,
  Legend
} from 'recharts';

const BASE_BREACH_COSTS = {
  Finance: 6080000,
  Retail: 3480000,
  Healthcare: 9770000,
  Technology: 5360000,
  'E-commerce': 3800000,
  Government: 2200000
};

export default function App() {
  // Screen states: 'onboarding' | 'processing' | 'dashboard'
  const [screen, setScreen] = useState('onboarding');
  
  // Form input states
  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState('Finance');
  const [companySize, setCompanySize] = useState('Mid');
  const [selectedTools, setSelectedTools] = useState([]);
  
  // Currency toggle state: 'USD' | 'INR'
  const [currency, setCurrency] = useState('USD');
  
  // Form validation errors
  const [formError, setFormError] = useState('');

  // Backend API results state
  const [analysisData, setAnalysisData] = useState(null);
  const [apiError, setApiError] = useState(null);

  // Processing state loading messages & progress
  const [progress, setProgress] = useState(0);
  const [loadingPhase, setLoadingPhase] = useState(0);
  const loadingMessages = [
    "Fetching live vulnerability data from NVD...",
    "Cross-referencing industry breach records...",
    "Running FAIR risk calculation...",
    "Generating financial exposure report..."
  ];

  // List of security tools
  const availableTools = [
    { id: 'SIEM', name: 'SIEM (Security Information & Event Management)' },
    { id: 'EDR', name: 'EDR (Endpoint Detection & Response)' },
    { id: 'Firewall', name: 'Network Firewall' },
    { id: 'WAF', name: 'WAF (Web Application Firewall)' },
    { id: 'DLP', name: 'DLP (Data Loss Prevention)' },
    { id: 'Vulnerability Scanner', name: 'Vulnerability Scanner' },
    { id: 'SOAR', name: 'SOAR (Security Orchestration, Automation, Response)' }
  ];

  const industries = [
    'Finance',
    'Retail',
    'Healthcare',
    'Technology',
    'E-commerce',
    'Government'
  ];

  // Toggle tool selection
  const handleToolToggle = (toolId) => {
    if (selectedTools.includes(toolId)) {
      setSelectedTools(selectedTools.filter(t => t !== toolId));
    } else {
      setSelectedTools([...selectedTools, toolId]);
    }
  };

  // Form submission handler
  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!companyName.trim()) {
      setFormError('Please enter your company name.');
      return;
    }
    setFormError('');
    setApiError(null);
    setScreen('processing');
    setProgress(0);
    setLoadingPhase(0);

    // Call API in parallel with animation
    let apiResponse = null;
    let apiFailed = false;

    const fetchPromise = fetch('http://localhost:5001/api/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        companyName,
        industry,
        companySize,
        tools: selectedTools
      }),
    })
    .then(async (res) => {
      if (!res.ok) throw new Error('API server returned an error');
      return res.json();
    })
    .then(data => {
      apiResponse = data;
    })
    .catch(err => {
      console.error(err);
      apiFailed = true;
    });

    // Animate through phases (minimum 3.2s total duration for premium feel)
    const totalDuration = 3200; // ms
    const steps = 100;
    const intervalTime = totalDuration / steps;

    const timer = setInterval(() => {
      setProgress(prev => {
        const next = prev + 1;
        
        // Calculate phase based on progress percentage
        if (next < 25) setLoadingPhase(0);
        else if (next < 50) setLoadingPhase(1);
        else if (next < 75) setLoadingPhase(2);
        else setLoadingPhase(3);

        if (next >= 100) {
          clearInterval(timer);
          // Wait for API to resolve
          const checkReady = setInterval(() => {
            if (apiResponse || apiFailed) {
              clearInterval(checkReady);
              if (apiFailed) {
                setApiError('Unable to connect to analysis server. Please ensure the backend is running.');
                setScreen('onboarding');
              } else {
                setAnalysisData(apiResponse);
                setScreen('dashboard');
              }
            }
          }, 100);
        }
        return next;
      });
    }, intervalTime);
  };

  // Format currency values based on selection
  const formatValue = (usdVal) => {
    if (!analysisData) return '';
    if (currency === 'INR') {
      const inrVal = usdVal * analysisData.exchangeRate;
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
      }).format(inrVal);
    }
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(usdVal);
  };

  // Get color for risk tier
  const getRiskTierColor = (tier) => {
    switch (tier) {
      case 'Low':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'Moderate':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'High':
        return 'bg-orange-50 text-orange-800 border-orange-200';
      case 'Critical':
        return 'bg-rose-50 text-rose-800 border-rose-200';
      default:
        return 'bg-slate-50 text-slate-800 border-slate-200';
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-50 min-h-screen text-slate-900 font-sans">
      
      {/* Header bar */}
      <header className="border-b border-slate-200 bg-white sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setScreen('onboarding')}>
            <div className="bg-slate-900 text-white p-2 rounded flex items-center justify-center font-bold tracking-tight">
              M
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-slate-900">MERGE</span>
              <span className="text-xs block text-slate-500 font-semibold uppercase tracking-wider -mt-1">Cyber Risk Quantification</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Currency toggle always available in header for convenience */}
            <div className="flex bg-slate-100 rounded-lg p-1 border border-slate-200">
              <button 
                onClick={() => setCurrency('USD')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                  currency === 'USD' 
                    ? 'bg-white text-slate-900 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                USD ($)
              </button>
              <button 
                onClick={() => setCurrency('INR')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                  currency === 'INR' 
                    ? 'bg-white text-slate-900 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                INR (₹)
              </button>
            </div>
            
            <a 
              href="https://www.opengroup.org/certifications/openfair" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-xs font-medium text-slate-500 hover:text-slate-900 flex items-center space-x-1"
            >
              <span>FAIR Standard</span>
              <ExternalLink size={12} />
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10 flex flex-col justify-center">
        
        {/* API Error Alert banner */}
        {apiError && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg flex items-start space-x-3 max-w-2xl mx-auto w-full">
            <AlertTriangle className="flex-shrink-0 mt-0.5" size={18} />
            <div>
              <h4 className="font-semibold text-sm">Connection Failed</h4>
              <p className="text-xs mt-1">{apiError}</p>
            </div>
          </div>
        )}

        {/* SCREEN 1: ONBOARDING */}
        {screen === 'onboarding' && (
          <div className="max-w-2xl mx-auto w-full">
            <div className="text-center mb-10">
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                Translate Cybersecurity Posture into Financial Risk
              </h1>
              <p className="mt-3 text-slate-600 text-sm max-w-md mx-auto">
                Quantify cyber exposure in board-ready financial metrics using industry breach statistics and FAIR methodology.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
              <form onSubmit={handleAnalyze} className="p-8 space-y-6">
                
                {/* Error field */}
                {formError && (
                  <p className="text-xs text-rose-600 font-medium bg-rose-50 border border-rose-100 p-2.5 rounded">
                    {formError}
                  </p>
                )}

                {/* Company Name */}
                <div>
                  <label htmlFor="company-name" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                    Company Name
                  </label>
                  <input
                    id="company-name"
                    type="text"
                    required
                    placeholder="Enter legal entity name"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-slate-900 transition-colors bg-slate-50 focus:bg-white"
                  />
                </div>

                {/* Grid for Industry & Size */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="industry" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                      Industry Sector
                    </label>
                    <select
                      id="industry"
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:border-slate-900 transition-colors"
                    >
                      {industries.map((ind) => (
                        <option key={ind} value={ind}>{ind}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="company-size" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                      Organization Size
                    </label>
                    <select
                      id="company-size"
                      value={companySize}
                      onChange={(e) => setCompanySize(e.target.value)}
                      className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:border-slate-900 transition-colors"
                    >
                      <option value="Small">Small (&lt; 500 employees)</option>
                      <option value="Mid">Medium (500 - 5,000 employees)</option>
                      <option value="Enterprise">Enterprise (5,000+ employees)</option>
                    </select>
                  </div>
                </div>

                {/* Security Tools checkboxes */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-3">
                    Active Security Controls in Use
                  </label>
                  <p className="text-xs text-slate-500 mb-4">
                    Select the cybersecurity controls and defensive platforms currently deployed across your enterprise.
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {availableTools.map((tool) => {
                      const isChecked = selectedTools.includes(tool.id);
                      return (
                        <label 
                          key={tool.id}
                          className={`flex items-start p-3 border rounded-lg cursor-pointer transition-all text-left select-none ${
                            isChecked 
                              ? 'border-slate-900 bg-slate-50 text-slate-900 font-medium' 
                              : 'border-slate-200 hover:border-slate-300 bg-white text-slate-600'
                          }`}
                        >
                          <input
                            type="checkbox"
                            className="sr-only"
                            checked={isChecked}
                            onChange={() => handleToolToggle(tool.id)}
                          />
                          <div className={`w-4 h-4 rounded border mt-0.5 mr-3 flex items-center justify-center flex-shrink-0 transition-colors ${
                            isChecked ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-300 bg-white'
                          }`}>
                            {isChecked && (
                              <svg className="w-2.5 h-2.5 fill-current" viewBox="0 0 20 20">
                                <path d="M0 11l2-2 5 5L18 3l2 2L7 18z" />
                              </svg>
                            )}
                          </div>
                          <span className="text-xs leading-tight">{tool.name}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Primary Button */}
                <button
                  type="submit"
                  className="w-full mt-2 py-3 bg-slate-900 text-white text-sm font-semibold rounded-lg hover:bg-slate-800 focus:outline-none transition-all flex items-center justify-center space-x-2 shadow-sm"
                >
                  <span>Analyze Risk Profile</span>
                  <ArrowRight size={16} />
                </button>
                
              </form>
            </div>
            
            <div className="text-center mt-6 text-xs text-slate-500">
              Analysis conforms to standard ISO 27001 and FAIR standards. No credential input required.
            </div>
          </div>
        )}

        {/* SCREEN 2: PROCESSING */}
        {screen === 'processing' && (
          <div className="max-w-md mx-auto w-full text-center py-12">
            <div className="inline-flex p-4 bg-white border border-slate-200 rounded-2xl shadow-sm mb-6">
              <RefreshCw className="animate-spin text-slate-900" size={32} />
            </div>
            
            <h2 className="text-xl font-bold tracking-tight text-slate-900">Quantifying Risk Profile</h2>
            <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-semibold">Please stand by</p>

            <div className="mt-8 bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
              <div className="space-y-4">
                {loadingMessages.map((msg, idx) => {
                  const isActive = idx === loadingPhase;
                  const isCompleted = idx < loadingPhase;
                  
                  return (
                    <div 
                      key={idx} 
                      className={`flex items-center space-x-3 text-left transition-all duration-300 ${
                        isActive ? 'opacity-100 font-medium scale-102' : isCompleted ? 'opacity-60' : 'opacity-25'
                      }`}
                    >
                      <div className="flex-shrink-0">
                        {isCompleted ? (
                          <div className="w-5 h-5 rounded-full bg-slate-900 flex items-center justify-center text-white text-xs">✓</div>
                        ) : isActive ? (
                          <div className="w-5 h-5 rounded-full border-2 border-slate-900 border-t-transparent animate-spin"></div>
                        ) : (
                          <div className="w-5 h-5 rounded-full border border-slate-200 bg-slate-50"></div>
                        )}
                      </div>
                      <span className="text-xs text-slate-700">{msg}</span>
                    </div>
                  );
                })}
              </div>

              {/* Progress bar */}
              <div className="mt-6">
                <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden border border-slate-200/50">
                  <div 
                    className="bg-slate-900 h-1.5 rounded-full transition-all duration-150"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
                <div className="flex justify-between items-center mt-2 text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                  <span>Progress</span>
                  <span>{progress}%</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SCREEN 3: DASHBOARD */}
        {screen === 'dashboard' && analysisData && (
          <div className="space-y-6 animate-soft-pulse-once">
            
            {/* Top Navigation Row / Stats Summary Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between bg-white border border-slate-200 p-6 rounded-xl shadow-sm gap-4">
              <div>
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest block">Executive Exposure Output</span>
                <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-1">
                  {analysisData.companyName} Risk Quantification
                </h2>
                <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-slate-500">
                  <span className="flex items-center"><Building size={12} className="mr-1.5" /> {analysisData.industry} Sector</span>
                  <span className="flex items-center"><Users size={12} className="mr-1.5" /> {analysisData.companySize} Size</span>
                </div>
              </div>
              
              <div className="flex gap-4">
                <button
                  onClick={() => setScreen('onboarding')}
                  className="px-4 py-2 border border-slate-300 rounded-lg hover:border-slate-800 text-xs font-semibold text-slate-700 hover:text-slate-900 flex items-center space-x-2 transition-all bg-white"
                >
                  <RefreshCw size={12} />
                  <span>Configure Posture</span>
                </button>
              </div>
            </div>

            {/* Grid 1: Risk Exposure KPI & Chart */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Header exposure card */}
              <div className="lg:col-span-1 bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Estimated Annual Loss Exposure</span>
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider border ${getRiskTierColor(analysisData.riskTier)}`}>
                      {analysisData.riskTier} Risk
                    </span>
                  </div>
                  
                  <div className="mt-5">
                    <h3 className="text-4xl font-extrabold text-slate-900 tracking-tight">
                      {formatValue(analysisData.metrics.annualLossExposureUSD)}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Expected financial impact per year based on posture vulnerability.
                    </p>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-5 mt-6 space-y-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500">Annual Breach Probability</span>
                    <span className="font-semibold text-slate-900">{analysisData.metrics.lossEventFrequencyPercent}%</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500">Loss Severity (Per Incident)</span>
                    <span className="font-semibold text-slate-900">{formatValue(analysisData.metrics.lossMagnitudeUSD)}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500">Industry Base Average</span>
                    <span className="font-semibold text-slate-900">{formatValue(BASE_BREACH_COSTS[analysisData.industry] || 5000000)}</span>
                  </div>
                </div>
              </div>

              {/* Financial Breakdown Recharts Card */}
              <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">Loss Magnitude Cost Distribution</h4>
                  <p className="text-xs text-slate-500 mt-1">Allocation of typical financial liabilities resulting from a security incident.</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 items-center">
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={[
                            { name: 'Estimated Breach Cost', value: analysisData.breakdownUSD.breachCost },
                            { name: 'Regulatory Fines', value: analysisData.breakdownUSD.regulatoryFine },
                            { name: 'Downtime Loss', value: analysisData.breakdownUSD.downtime },
                            { name: 'Reputational Damage', value: analysisData.breakdownUSD.reputationalDamage },
                          ]}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={70}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          <Cell fill="#0f172a" /> {/* Deep slate-900 */}
                          <Cell fill="#475569" /> {/* Slate-600 */}
                          <Cell fill="#94a3b8" /> {/* Slate-400 */}
                          <Cell fill="#cbd5e1" /> {/* Slate-300 */}
                        </Pie>
                        <Tooltip 
                          formatter={(value) => formatValue(value)}
                          contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '6px', color: '#fff', fontSize: '10px' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="space-y-3">
                    {[
                      { label: 'Estimated Breach Cost', val: analysisData.breakdownUSD.breachCost, color: 'bg-slate-900' },
                      { label: 'Regulatory Fines', val: analysisData.breakdownUSD.regulatoryFine, color: 'bg-slate-600' },
                      { label: 'Downtime Loss', val: analysisData.breakdownUSD.downtime, color: 'bg-slate-400' },
                      { label: 'Reputational Damage', val: analysisData.breakdownUSD.reputationalDamage, color: 'bg-slate-300' }
                    ].map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs border-b border-slate-50 pb-2">
                        <div className="flex items-center space-x-2">
                          <span className={`w-2.5 h-2.5 rounded-full ${item.color}`}></span>
                          <span className="text-slate-600 font-medium">{item.label}</span>
                        </div>
                        <span className="font-bold text-slate-800">{formatValue(item.val)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Row 2: Gap Analysis & Dynamic Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Board Level Summary */}
              <div className="lg:col-span-1 bg-slate-900 border border-slate-900 rounded-xl p-6 text-white shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center space-x-2 text-slate-400">
                    <FileText size={16} />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Board Executive Report</span>
                  </div>
                  <h4 className="text-lg font-bold mt-4 leading-tight">Executive Summary</h4>
                  <p className="text-xs text-slate-300 mt-4 leading-relaxed font-light">
                    {analysisData.boardSummary}
                  </p>
                </div>
                
                <div className="border-t border-slate-800 pt-4 mt-6 flex items-center justify-between text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                  <span>Scope: Full Infrastructure</span>
                  <span>FAIR Standard v2.0</span>
                </div>
              </div>

              {/* Security Gap Analysis */}
              <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">Control Gap & Vector Alignment</h4>
                    <p className="text-xs text-slate-500 mt-1">Reviewing threat vector exposure relative to active defensive tools.</p>
                  </div>
                  <span className="text-xs font-semibold text-slate-500">
                    {selectedTools.length} / {availableTools.length} Active Controls
                  </span>
                </div>

                <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto pr-1">
                  {analysisData.gapAnalysis.map((gap, idx) => (
                    <div key={idx} className="py-3 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-semibold text-slate-800">{gap.vector}</span>
                        <span className="text-slate-400 block text-[10px] mt-0.5">Control: {gap.tool}</span>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        {gap.covered ? (
                          <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-100 text-[10px] font-semibold rounded flex items-center space-x-1">
                            <ShieldCheck size={10} className="mr-0.5" />
                            <span>Mitigated</span>
                          </span>
                        ) : (
                          <span className={`px-2.5 py-1 text-[10px] font-semibold rounded flex items-center space-x-1 ${
                            gap.severity.includes('CRITICAL') 
                              ? 'bg-rose-50 text-rose-800 border border-rose-100' 
                              : 'bg-orange-50 text-orange-800 border border-orange-100'
                          }`}>
                            <ShieldAlert size={10} className="mr-0.5" />
                            <span>{gap.severity}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Row 3: Vulnerability Intelligence & Recommendations */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* NIST NVD Intel Panel */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-4">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
                      <span>NIST NVD Live Threat Intelligence</span>
                    </h4>
                    <p className="text-xs text-slate-500 mt-1">Top critical CVEs matching keywords for the {analysisData.industry} industry.</p>
                  </div>
                  <span className="text-[10px] text-slate-400 font-semibold bg-slate-100 border border-slate-200 px-2 py-0.5 rounded uppercase">
                    API Connected
                  </span>
                </div>

                <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                  {analysisData.cves && analysisData.cves.length > 0 ? (
                    analysisData.cves.map((cve, idx) => (
                      <div key={idx} className="text-xs border-b border-slate-50 last:border-0 pb-3">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-900 flex items-center">
                            {cve.id}
                            <a 
                              href={`https://nvd.nist.gov/vuln/detail/${cve.id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-slate-400 hover:text-slate-900 ml-1.5"
                            >
                              <ExternalLink size={10} />
                            </a>
                          </span>
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                            cve.score >= 9.0 
                              ? 'bg-rose-50 text-rose-800 border border-rose-100' 
                              : 'bg-orange-50 text-orange-800 border border-orange-100'
                          }`}>
                            CVSS {cve.score.toFixed(1)} {cve.severity}
                          </span>
                        </div>
                        <p className="text-slate-600 mt-1.5 leading-relaxed text-[11px]">{cve.description}</p>
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-xs text-slate-400 py-10">
                      No CVE intel available. Fallback database loaded.
                    </div>
                  )}
                </div>
              </div>

              {/* Risk Reduction Recommendations */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">
                    Recommended Remediation Roadmap
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">
                    Security control investments prioritized by potential financial risk reduction and ROI.
                  </p>
                  
                  <div className="mt-4 space-y-3.5 max-h-[290px] overflow-y-auto pr-1">
                    {analysisData.recommendations.length > 0 ? (
                      analysisData.recommendations.map((rec, idx) => (
                        <div key={idx} className="p-3 border border-slate-200 rounded-lg hover:border-slate-800 hover:shadow-xs transition-all text-xs flex justify-between items-start gap-4">
                          <div>
                            <span className="font-semibold text-slate-800 block">{rec.action}</span>
                            <span className="text-slate-400 block text-[10px] mt-0.5">Addresses Vector: {rec.vector}</span>
                            
                            <div className="flex items-center space-x-3 mt-2 text-[10px]">
                              <span className="text-slate-500 font-medium">Cost Effort: <strong className="text-slate-700">{rec.costEffort}</strong></span>
                              <span className="text-slate-200">|</span>
                              <span className="text-slate-500 font-medium">ROI rank: <strong className="text-slate-700">#{idx + 1}</strong></span>
                            </div>
                          </div>

                          <div className="text-right flex-shrink-0">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded block">
                              -{rec.riskReducedPercentage}% Risk
                            </span>
                            <span className="text-[10px] font-bold text-slate-800 block mt-1">
                              {formatValue(rec.riskReducedUSD)} saved/yr
                            </span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-10 flex flex-col items-center justify-center">
                        <div className="bg-emerald-50 text-emerald-800 p-3 rounded-full border border-emerald-100 mb-3">
                          <ShieldCheck size={28} />
                        </div>
                        <span className="text-xs font-semibold text-slate-800">No remediation gaps detected</span>
                        <span className="text-[11px] text-slate-500 mt-1">Your enterprise has implemented all evaluated controls.</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4 mt-4 flex items-center space-x-2 text-[10px] text-slate-400">
                  <TrendingDown size={12} className="text-emerald-800" />
                  <span>Ranked dynamically based on maximum Risk Exposure reduction relative to cost of deployment.</span>
                </div>
              </div>

            </div>

          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-6 bg-white text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-6">
          &copy; {new Date().getFullYear()} Merge Cyber Risk Quantification Platform. All Rights Reserved. Built using FAIR Methodology and IBM Cost of Data Breach 2025.
        </div>
      </footer>

    </div>
  );
}
