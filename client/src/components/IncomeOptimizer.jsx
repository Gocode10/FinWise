import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import axios from 'axios'
import Donut from './ui/Donut'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'

function IncomeOptimizer() {
  const { 
    register, 
    handleSubmit, 
    formState: { errors },
    reset,
    setValue
  } = useForm()
  const [incomes, setIncomes] = useState([])
  const [error, setError] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [selectedIncomeId, setSelectedIncomeId] = useState(null)
  const [summary, setSummary] = useState(null)
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  const authHeader = token ? { Authorization: `Bearer ${token}` } : {}

  const fetchIncomes = async () => {
    try {
      const res = await axios.get(`${API_BASE}/api/income`, { headers: authHeader })
      setIncomes(Array.isArray(res.data) ? res.data : [])
    } catch (e) {
      setIncomes([])
    }
  }

  const fetchSummary = async () => {
    try {
      const res = await axios.get(`${API_BASE}/api/income/summary`, { headers: authHeader })
      setSummary(res.data)
    } catch (e) {
      setSummary(null)
    }
  }

  useEffect(() => { fetchIncomes(); fetchSummary(); }, [])

  const onSubmit = (data) => {
    setError('')
    const payload = {
      source: data.source,
      amount: Number(data.amount),
      frequency: data.frequency,
      deductions: data.deductions ? Number(data.deductions) : 0,
    }
    if (editingId) {
      axios.put(`${API_BASE}/api/income/${editingId}`, payload, { headers: authHeader })
        .then(async () => {
          await fetchIncomes()
          await fetchSummary()
          reset()
          setEditingId(null)
        })
        .catch((e) => setError(e?.response?.data?.msg || 'Failed to update income'))
    } else {
      axios.post(`${API_BASE}/api/income`, payload, { headers: authHeader })
        .then(async () => {
          await fetchIncomes()
          await fetchSummary()
          reset()
        })
        .catch((e) => setError(e?.response?.data?.msg || 'Failed to add income'))
    }
  }

  const handleEdit = (inc) => {
    setEditingId(inc._id)
    setValue('source', inc.source)
    setValue('amount', inc.amount)
    setValue('frequency', inc.frequency)
    setValue('taxRate', inc.taxRate)
    setValue('deductions', inc.deductions)
  }
  const handleSelectIncome = (id) => {
    setSelectedIncomeId(id)
  }

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_BASE}/api/income/${id}`, { headers: authHeader })
      await fetchIncomes()
      await fetchSummary()
      if (editingId === id) {
        reset()
        setEditingId(null)
      }
    } catch (e) {
      setError('Failed to delete income')
    }
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-800 via-gray-900 to-slate-900 relative overflow-hidden">
      {/* Animated Background Elements - Subtle flowing lines */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Subtle flowing lines with built-in animations */}
        <div className="absolute top-1/4 left-0 w-32 h-px bg-gradient-to-r from-transparent via-blue-500/20 to-transparent animate-pulse"></div>
        <div className="absolute top-1/3 right-0 w-24 h-px bg-gradient-to-r from-transparent via-purple-500/20 to-transparent animate-pulse" style={{animationDelay: '2s'}}></div>
        <div className="absolute top-2/3 left-0 w-28 h-px bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent animate-pulse" style={{animationDelay: '4s'}}></div>
        <div className="absolute bottom-1/3 right-0 w-20 h-px bg-gradient-to-r from-transparent via-blue-500/20 to-transparent animate-pulse" style={{animationDelay: '6s'}}></div>
        
        {/* Diagonal flowing lines */}
        <div className="absolute top-1/4 left-1/4 w-16 h-px bg-gradient-to-r from-transparent via-purple-500/15 to-transparent transform rotate-45 animate-pulse" style={{animationDelay: '1s'}}></div>
        <div className="absolute bottom-1/4 right-1/4 w-12 h-px bg-gradient-to-r from-transparent via-indigo-500/15 to-transparent transform -rotate-45 animate-pulse" style={{animationDelay: '3s'}}></div>
        
        {/* Very subtle floating dots */}
        <div className="absolute top-1/3 left-1/4 w-1 h-1 bg-blue-400/20 rounded-full animate-pulse"></div>
        <div className="absolute top-2/3 right-1/4 w-1 h-1 bg-purple-400/20 rounded-full animate-pulse" style={{animationDelay: '2s'}}></div>
        <div className="absolute top-1/2 left-1/2 w-0.5 h-0.5 bg-indigo-400/25 rounded-full animate-pulse" style={{animationDelay: '4s'}}></div>
        
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(59,130,246,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(59,130,246,0.02)_1px,transparent_1px)] bg-[size:80px_80px] opacity-20"></div>
      </div>
      
      <div className="relative z-10 max-w-5xl mx-auto p-6">
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mb-6 shadow-lg animate-pulse">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold text-white mb-4">
            <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Income Optimizer
            </span>
          </h1>
          <p className="text-lg text-gray-300 max-w-2xl mx-auto">
            Smart income management with AI-powered insights
          </p>
        </div>
        
        {/* Form Section */}
        <div className="bg-slate-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-slate-700/50 p-8 mb-8 hover:shadow-2xl transition-all duration-500">
          <h3 className="text-2xl font-semibold text-white mb-6 text-center">
            ✨ Add New Income Stream
          </h3>
          {error && (
            <div className="mb-4 rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-300">Source</label>
              <select 
                {...register("source", { required: "Source is required" })}
                className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg focus:outline-none focus:border-blue-500 focus:bg-slate-700 transition-all duration-300 text-gray-200"
              >
                <option value="">Select source</option>
                <option value="job">💼 Job</option>
                <option value="freelance">🚀 Freelance</option>
                <option value="business">🏢 Business</option>
                <option value="investment">📈 Investment</option>
                <option value="other">✨ Other</option>
              </select>
              {errors.source && <span className="text-red-400 text-sm">{errors.source.message}</span>}
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-300">Amount</label>
              <input 
                type="number" 
                placeholder="Enter amount"
                {...register("amount", { 
                  required: "Amount is required",
                  min: { value: 0, message: "Amount must be positive" }
                })}
                className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg focus:outline-none focus:border-blue-500 focus:bg-slate-700 transition-all duration-300 text-gray-200 placeholder-gray-400"
              />
              {errors.amount && <span className="text-red-400 text-sm">{errors.amount.message}</span>}
            </div>

            {/* Frequency and Deductions side by side */}
            <div className="grid grid-cols-2 gap-4 md:col-span-2">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-300">Frequency</label>
                <select 
                  {...register("frequency", { required: "Frequency is required" })}
                  className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg focus:outline-none focus:border-blue-500 focus:bg-slate-700 transition-all duration-300 text-gray-200"
                >
                  <option value="">Select frequency</option>
                  <option value="monthly"> Monthly</option>
                  <option value="quarterly"> Quarterly</option>
                  <option value="yearly"> Yearly</option>
                  <option value="one-time"> One-time</option>
                </select>
                {errors.frequency && <span className="text-red-400 text-sm">{errors.frequency.message}</span>}
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-300">Deductions</label>
                <input 
                  type="number" 
                  placeholder="Enter deductions"
                  {...register("deductions", { 
                    min: { value: 0, message: "Deductions cannot be negative" }
                  })}
                  className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg focus:outline-none focus:border-blue-500 focus:bg-slate-700 transition-all duration-300 text-gray-200 placeholder-gray-400"
                />
                {errors.deductions && <span className="text-red-400 text-sm">{errors.deductions.message}</span>}
              </div>
            </div>
            
            <div className="md:col-span-2">
              <button 
                type="submit"
                className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-blue-600 hover:to-purple-700 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-blue-500/25"
              >
                ✨ Add Income Stream
              </button>
            </div>
          </form>
        </div>
        
        {/* Income List Section */}
        <div className="bg-slate-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-slate-700/50 p-8 mb-8 hover:shadow-2xl transition-all duration-500">
          <h3 className="text-2xl font-semibold text-white mb-6 text-center">
            💰 Your Income Sources
          </h3>
          {incomes.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-gradient-to-r from-slate-700 to-slate-600 rounded-full mx-auto mb-4 flex items-center justify-center animate-pulse">
                <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <p className="text-gray-300 text-lg mb-2">No income sources yet</p>
              <p className="text-gray-400">Start building your wealth journey above</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {incomes.map((inc) => (
                <div key={inc._id} className={`rounded-lg border border-slate-700/50 bg-slate-800/60 p-4 ${selectedIncomeId === inc._id ? 'ring-2 ring-blue-400' : ''}`}
                  onClick={() => handleSelectIncome(inc._id)}
                  style={{ cursor: 'pointer' }}>
                  <div className="flex items-center justify-between">
                    <div className="text-white font-medium text-sm">{inc.source}</div>
                    <div className="text-xs text-gray-400">{inc.frequency}</div>
                  </div>
                  <div className="mt-1 grid grid-cols-3 gap-2 text-xs">
                    <div className="rounded bg-white/5 p-2">
                      <div className="text-gray-400">Gross</div>
                      <div className="font-semibold text-white">₹{inc.amount?.toLocaleString('en-IN')}</div>
                    </div>
                    
                    <div className="rounded bg-white/5 p-2">
                      <div className="text-gray-400">Net</div>
                      <div className="font-semibold text-emerald-400">₹{inc.netAmount?.toLocaleString('en-IN')}</div>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-2">
                    <button
                      className="px-3 py-1 rounded bg-blue-500 text-white text-xs font-semibold hover:bg-blue-600"
                      onClick={(e) => { e.stopPropagation(); handleEdit(inc); }}
                    >Edit</button>
                    <button
                      className="px-3 py-1 rounded bg-red-500 text-white text-xs font-semibold hover:bg-red-600"
                      onClick={(e) => { e.stopPropagation(); handleDelete(inc._id); }}
                    >Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Summary Pie Chart Section */}
        <div className="bg-gradient-to-r from-slate-700 to-slate-800 rounded-2xl shadow-xl border border-slate-600/50 p-8 hover:shadow-2xl transition-all duration-500">
          <h3 className="text-2xl font-semibold text-white mb-6 text-center">
            🤖 AI Optimization Tips
          </h3>
          {selectedIncomeId ? (
            <div className="text-center py-6">
              {(() => {
                const selectedIncome = incomes.find(inc => inc._id === selectedIncomeId)
                if (selectedIncome && selectedIncome.aiSuggestions && selectedIncome.aiSuggestions.length > 0) {
                  return (
                    <div className="flex flex-row gap-6 justify-center">
                      {selectedIncome.aiSuggestions.slice(0, 3).map((tip, idx) => (
                        <div key={idx} className="bg-gradient-to-br from-blue-900/70 via-purple-900/60 to-slate-900/80 border border-blue-500/30 rounded-xl shadow-xl p-6 flex flex-col items-center gap-2 hover:scale-[1.03] transition-transform min-w-[220px] max-w-xs">
                          <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center shadow-lg mb-2">
                            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                            </svg>
                          </div>
                          {(() => {
                            const cleanTip = tip.replace(/\*/g, '')
                            const [heading, ...descParts] = cleanTip.split(':')
                            const desc = descParts.join(':').trim()
                            return (
                              <>
                                <div className="font-extrabold text-xl mb-1 bg-gradient-to-r from-blue-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent drop-shadow-lg uppercase tracking-wide">{heading}</div>
                                <div className="text-gray-100 text-base leading-relaxed">{desc}</div>
                              </>
                            )
                          })()}
                        </div>
                      ))}
                    </div>
                  )
                } else {
                  return <div className="text-gray-400">No AI suggestions available for this income.</div>
                }
              })()}
            </div>
          ) : (
            <div className="text-center py-10 text-gray-400">Select an income source above to view AI tips.</div>
          )}
        </div>
        <div className="bg-gradient-to-r from-slate-700 to-slate-800 rounded-2xl shadow-xl border border-slate-600/50 p-8 hover:shadow-2xl transition-all duration-500 mb-8">
          <h3 className="text-2xl font-semibold text-white mb-8 text-center">
            📊 Income Summary
          </h3>
          {summary ? (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 justify-center">
              <div className="bg-gradient-to-br from-blue-500/60 to-blue-900/80 border border-blue-400/30 rounded-xl shadow-lg p-6 flex flex-col items-center">
                <svg className="w-10 h-10 mb-2 text-blue-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" /></svg>
                <div className="font-bold text-lg text-blue-200 mb-1">Gross Income</div>
                <div className="text-white text-2xl font-extrabold">₹{summary.totalGross?.toLocaleString('en-IN')}</div>
              </div>
              {/* Frequency Block */}
              <div className="bg-gradient-to-br from-yellow-500/60 to-yellow-900/80 border border-yellow-400/30 rounded-xl shadow-lg p-6 flex flex-col items-center">
                <svg className="w-10 h-10 mb-2 text-yellow-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                <div className="font-bold text-medium text-yellow-200 mb-1">Income Frequencies</div>
                <div className="text-white text-medium font-extrabold">
                  {Array.from(new Set(incomes.map(inc => inc.frequency))).join(', ')}
                </div>
              </div>
              <div className="bg-gradient-to-br from-pink-500/60 to-pink-900/80 border border-pink-400/30 rounded-xl shadow-lg p-6 flex flex-col items-center">
                <svg className="w-10 h-10 mb-2 text-pink-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" /></svg>
                <div className="font-bold text-lg text-pink-200 mb-1">Total Deductions</div>
                <div className="text-white text-2xl font-extrabold">₹{summary.totalDeductions?.toLocaleString('en-IN')}</div>
              </div>
              <div className="bg-gradient-to-br from-emerald-500/60 to-emerald-900/80 border border-emerald-400/30 rounded-xl shadow-lg p-6 flex flex-col items-center">
                <svg className="w-10 h-10 mb-2 text-emerald-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" /></svg>
                <div className="font-bold text-lg text-emerald-200 mb-1">Net Income</div>
                <div className="text-white text-2xl font-extrabold">₹{summary.totalNet?.toLocaleString('en-IN')}</div>
              </div>
            </div>
          ) : (
            <div className="text-center py-10 text-gray-400">No summary data available</div>
          )}
        </div>
      </div>
    </div>
  )
}

export default IncomeOptimizer