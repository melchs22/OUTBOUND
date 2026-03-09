import React, { useState, useMemo } from 'react';
import axios from 'axios';
import {
  BarChart as ReBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend, AreaChart, Area
} from 'recharts';
import {
  BarChart3, Users, Phone, Clock, TrendingUp, CheckCircle,
  Upload, Search, X, LayoutDashboard, ChevronRight, FileText,
  Calendar, Info, Activity
} from 'lucide-react';

const COLORS = ['#1890ff', '#13c2c2', '#52c41a', '#faad14', '#f5222d', '#722ed1'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const formatDuration = (seconds) => {
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `${m}m ${s}s`;
};

const AgentModal = ({ agent, allCalls, onClose }) => {
  const agentCalls = useMemo(() => allCalls.filter(c => c.Cnam === agent.Cnam), [agent, allCalls]);

  const weeklyData = useMemo(() => {
    if (agent.weekly_stats) {
      return Object.entries(agent.weekly_stats).map(([name, calls]) => ({ name, calls }));
    }
    const days = { 'Monday': 0, 'Tuesday': 0, 'Wednesday': 0, 'Thursday': 0, 'Friday': 0, 'Saturday': 0, 'Sunday': 0 };
    agentCalls.forEach(c => {
      const d = new Date(c.Date);
      if (!isNaN(d)) {
        const dayName = DAYS[d.getDay()];
        if (days[dayName] !== undefined) days[dayName]++;
      }
    });
    return Object.entries(days).map(([name, calls]) => ({ name, calls }));
  }, [agent, agentCalls]);

  const trendData = useMemo(() => {
    if (agent.daily_trend) {
      return agent.daily_trend.map(d => ({ Day: d.DateStr, calls: d.calls }));
    }
    return [];
  }, [agent]);

  const statusData = useMemo(() => {
    if (agent.status_distribution) {
      return Object.entries(agent.status_distribution).map(([name, value]) => ({ name, value }));
    }
    return [];
  }, [agent]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="bg-[#fafafa] w-full max-w-5xl h-[90vh] rounded-lg shadow-2xl flex flex-col overflow-hidden border border-[#d9d9d9]">
        <div className="px-6 py-4 bg-white border-b border-[#f0f0f0] flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-[#e6f7ff] flex items-center justify-center text-[#1890ff] font-bold">
              {agent.Cnam.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#262626] leading-none">{agent.Cnam}</h3>
              <p className="text-xs text-[#8c8c8c] mt-1">Strategic Performance Depth</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-[#f5f5f5] rounded text-[#8c8c8c]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white p-5 border border-[#f0f0f0] rounded-md shadow-sm">
              <div className="flex items-center gap-2 text-[#8c8c8c] mb-1">
                <Activity size={14} />
                <span className="text-[10px] uppercase font-bold tracking-wider">Total Output</span>
              </div>
              <p className="text-2xl font-bold">{agent.calls} Calls</p>
            </div>
            <div className="bg-white p-5 border border-[#f0f0f0] rounded-md shadow-sm">
              <div className="flex items-center gap-2 text-[#52c41a] mb-1">
                <Clock size={14} />
                <span className="text-[10px] uppercase font-bold tracking-wider">Total Talk Time</span>
              </div>
              <p className="text-2xl font-bold">{formatDuration(agent.total_duration)}</p>
            </div>
            <div className="bg-white p-5 border border-[#f0f0f0] rounded-md shadow-sm">
              <div className="flex items-center gap-2 text-[#1890ff] mb-1">
                <TrendingUp size={14} />
                <span className="text-[10px] uppercase font-bold tracking-wider">Avg Talk Time</span>
              </div>
              <p className="text-2xl font-bold">{formatDuration(agent.avg_duration)}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-6">
              <div className="bg-white border border-[#f0f0f0] rounded-md shadow-sm">
                <div className="px-5 py-3 border-b border-[#f0f0f0] flex items-center gap-2 bg-[#fafafa]">
                  <Calendar size={14} className="text-[#1890ff]" />
                  <h4 className="text-xs font-bold uppercase tracking-wider">Weekly Activity Matrix</h4>
                </div>
                <div className="p-0">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[#fafafa] text-[#8c8c8c]">
                      <tr>
                        <th className="px-6 py-3 font-semibold">Business Day</th>
                        <th className="px-6 py-3 font-semibold text-right">Calls Managed</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f0f0f0]">
                      {weeklyData.map((day, i) => (
                        <tr key={i} className="hover:bg-[#fafafa]">
                          <td className="px-6 py-3 font-medium text-[#595959]">{day.name}</td>
                          <td className="px-6 py-3 text-right">
                            <span className="font-bold text-[#262626] bg-[#f5f5f5] px-2 py-0.5 rounded">{day.calls}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-white border border-[#f0f0f0] rounded-md shadow-sm p-6">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#8c8c8c] mb-6 flex items-center gap-2">
                  <TrendingUp size={14} className="text-[#1890ff]" /> Individual Trendline
                </h4>
                <div className="h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trendData}>
                      <defs>
                        <linearGradient id="agentTrendGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#1890ff" stopOpacity={0.1} />
                          <stop offset="95%" stopColor="#1890ff" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="#f0f0f0" vertical={false} />
                      <XAxis dataKey="Day" hide />
                      <YAxis stroke="#bfbfbf" fontSize={10} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ borderRadius: '4px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                      <Area type="monotone" dataKey="calls" stroke="#1890ff" strokeWidth={2} fill="url(#agentTrendGradient)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="bg-white border border-[#f0f0f0] rounded-md shadow-sm p-6">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#8c8c8c] mb-6">Interaction Status Distribution</h4>
              <div className="h-[430px] flex flex-col justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={statusData} cx="50%" cy="50%" innerRadius={70} outerRadius={110} dataKey="value">
                      {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} strokeWidth={0} />)}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '4px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                    <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '10px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedAgent, setSelectedAgent] = useState(null);

  const onFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    setLoading(true);
    try {
      // Use relative path for production (via Nginx proxy) or fallback for local dev
      const apiUrl = import.meta.env.PROD ? '/api/upload' : 'http://localhost:8000/upload';
      const response = await axios.post(apiUrl, formData);
      setData(response.data);
    } catch (error) {
      alert('Upload protocol failed. Confirm server state.');
    } finally {
      setLoading(false);
    }
  };

  const dashboardStatusData = useMemo(() => {
    if (!data) return [];
    return Object.entries(data.metrics.status_distribution).map(([name, value]) => ({ name, value }));
  }, [data]);

  return (
    <div className="min-h-screen flex bg-[#f0f2f5] text-[#262626]">
      <aside className="w-64 bg-white border-r border-[#d9d9d9] flex flex-col fixed inset-y-0 shadow-sm z-30">
        <div className="p-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-[#1890ff] flex items-center justify-center shadow-lg shadow-blue-500/20">
              <BarChart3 size={18} className="text-white" />
            </div>
            <h1 className="text-lg font-bold tracking-tight">OUT BOUND METRICS</h1>
          </div>
        </div>
        <div className="px-4 mb-4">
          <p className="text-[10px] font-bold text-[#8c8c8c] uppercase tracking-widest px-2 mb-2">Navigation</p>
          <nav className="space-y-1">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'dashboard' ? 'bg-[#e6f7ff] text-[#1890ff]' : 'text-[#595959] hover:bg-slate-50'}`}
            >
              <LayoutDashboard size={18} /> Dashboard
            </button>
            <button
              onClick={() => setActiveTab('agents')}
              className={`w-full flex items-center gap-3 px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'agents' ? 'bg-[#e6f7ff] text-[#1890ff]' : 'text-[#595959] hover:bg-slate-50'}`}
            >
              <Users size={18} /> Team Statistics
            </button>
          </nav>
        </div>
        <div className="mt-auto p-4 border-t border-[#f0f0f0]">
          <label className="w-full bg-[#1890ff] hover:bg-[#40a9ff] text-white flex items-center justify-center gap-2 cursor-pointer py-2.5 rounded text-sm font-semibold transition-colors shadow-sm active:scale-95">
            <Upload size={16} /> Import Excel
            <input type="file" className="hidden" onChange={onFileUpload} accept=".xlsx,.csv" />
          </label>
        </div>
      </aside>

      <main className="flex-1 ml-64 p-8">
        {!data && !loading && (
          <div className="h-[70vh] flex flex-col items-center justify-center space-y-6">
            <div className="w-20 h-20 bg-white border border-[#d9d9d9] rounded-2xl flex items-center justify-center shadow-sm">
              <Upload size={32} className="text-[#bfbfbf]" />
            </div>
            <div className="text-center">
              <h2 className="text-xl font-bold text-slate-800">CDR Intelligence Pipeline</h2>
              <p className="text-sm text-slate-400 mt-2">Upload your outbound logs to begin strategic analysis.</p>
            </div>
          </div>
        )}

        {loading && (
          <div className="h-[70vh] flex flex-col items-center justify-center space-y-4">
            <div className="w-10 h-10 border-4 border-[#e6f7ff] border-t-[#1890ff] rounded-full animate-spin"></div>
            <p className="text-sm font-semibold text-slate-400">Parsing data modules...</p>
          </div>
        )}

        {data && !loading && (
          <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
            <div className="flex justify-between items-end">
              <div>
                <h2 className="text-2xl font-bold text-slate-800 capitalize leading-none">{activeTab} View</h2>
                <p className="text-xs text-slate-400 mt-2 font-medium">Outbound performance metrics & trend analysis</p>
              </div>
              <div className="px-3 py-1.5 bg-[#e6f7ff] text-[#1890ff] text-[10px] font-bold rounded flex items-center gap-2 border border-[#bae7ff]">
                <Info size={14} /> ANALYTICS ACTIVE
              </div>
            </div>

            {activeTab === 'dashboard' ? (
              <div className="space-y-8">
                <div className="grid grid-cols-4 gap-6">
                  {[
                    { label: 'Total Volume', val: data.metrics.total_calls, color: 'text-[#1890ff]', icon: Phone, desc: 'Calls processed' },
                    { label: 'Total Minutes', val: formatDuration(data.metrics.total_duration), color: 'text-[#52c41a]', icon: Clock, desc: 'Overall talk time' },
                    { label: 'Avg Pulse', val: formatDuration(data.metrics.avg_duration), color: 'text-[#faad14]', icon: TrendingUp, desc: 'Mean call length' },
                    { label: 'Success Ratio', val: `${data.metrics.success_rate}%`, color: 'text-[#13c2c2]', icon: CheckCircle, desc: 'Answered calls' },
                  ].map((stat, i) => (
                    <div key={i} className="bg-white border border-[#f0f0f0] p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex justify-between mb-4">
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{stat.label}</span>
                        <stat.icon size={16} className="text-slate-200" />
                      </div>
                      <p className={`text-2xl font-bold ${stat.color}`}>{stat.val}</p>
                      <p className="text-[10px] text-slate-400 mt-1 font-medium">{stat.desc}</p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-8">
                  <div className="col-span-2 bg-white border border-[#f0f0f0] rounded-lg shadow-sm p-8">
                    <h4 className="text-sm font-bold text-slate-800 mb-8 border-l-4 border-[#1890ff] pl-3 uppercase tracking-wider">Volume Trendline</h4>
                    <div className="h-[350px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data.trends}>
                          <defs>
                            <linearGradient id="mainGradient" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#1890ff" stopOpacity={0.1} />
                              <stop offset="95%" stopColor="#1890ff" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid stroke="#f0f0f0" vertical={false} />
                          <XAxis dataKey="Day" hide />
                          <YAxis stroke="#bfbfbf" fontSize={10} axisLine={false} tickLine={false} />
                          <Tooltip contentStyle={{ borderRadius: '4px', border: '1px solid #f0f0f0' }} />
                          <Area type="monotone" dataKey="calls" stroke="#1890ff" strokeWidth={2.5} fill="url(#mainGradient)" dot={{ r: 4, fill: '#1890ff', strokeWidth: 2, stroke: '#fff' }} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  <div className="bg-white border border-[#f0f0f0] rounded-lg shadow-sm p-8">
                    <h4 className="text-sm font-bold text-slate-800 mb-8 border-l-4 border-[#faad14] pl-3 uppercase tracking-wider">Status Distribution</h4>
                    <div className="h-[350px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={dashboardStatusData} cx="50%" cy="50%" innerRadius={70} outerRadius={100} paddingAngle={4} dataKey="value">
                            {dashboardStatusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} strokeWidth={0} />)}
                          </Pie>
                          <Tooltip />
                          <Legend verticalAlign="bottom" wrapperStyle={{ paddingTop: '30px', fontSize: '10px' }} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {data.agents.map((agent, i) => (
                  <div
                    key={i}
                    className="bg-white border border-[#f0f0f0] p-6 rounded-lg shadow-sm cursor-pointer hover:border-[#1890ff] hover:shadow-lg transition-all"
                    onClick={() => setSelectedAgent(agent)}
                  >
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-md bg-slate-50 border border-[#f0f0f0] flex items-center justify-center text-xs font-bold text-slate-400">
                        {agent.Cnam.substring(0, 2).toUpperCase()}
                      </div>
                      <h4 className="text-sm font-bold truncate text-slate-800">{agent.Cnam}</h4>
                    </div>
                    <div className="grid grid-cols-2 gap-4 pb-4 border-b border-[#fafafa] mb-4">
                      <div>
                        <p className="text-[10px] font-bold text-slate-300 uppercase tracking-tighter">Calls</p>
                        <p className="text-lg font-bold text-slate-800">{agent.calls}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-bold text-slate-300 uppercase tracking-tighter">Avg Talk</p>
                        <p className="text-lg font-bold text-[#1890ff]">{formatDuration(agent.avg_duration)}</p>
                      </div>
                    </div>
                    <button className="w-full py-2 bg-[#fafafa] hover:bg-[#1890ff] hover:text-white transition-colors rounded text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center justify-center gap-2">
                      Deep Analytics <ChevronRight size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {selectedAgent && (
        <AgentModal
          agent={selectedAgent}
          allCalls={data.raw_sample}
          onClose={() => setSelectedAgent(null)}
        />
      )}
    </div>
  );
}

export default App;
