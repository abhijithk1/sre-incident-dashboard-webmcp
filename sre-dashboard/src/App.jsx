import React, { useEffect, useMemo, useState } from 'react';

const statusToneMap = {
  healthy: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  degraded: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  critical: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
};

const getStatusMeta = (status = '') => {
  const normalized = status.toLowerCase();

  if (normalized.includes('up')) {
    return {
      label: 'Healthy',
      tone: statusToneMap.healthy,
      dot: 'bg-emerald-400',
    };
  }

  if (normalized.includes('restarting') || normalized.includes('paused')) {
    return {
      label: 'Degraded',
      tone: statusToneMap.degraded,
      dot: 'bg-amber-400',
    };
  }

  return {
    label: 'Critical',
    tone: statusToneMap.critical,
    dot: 'bg-rose-400',
  };
};

export default function App() {
  const [user, setUser] = useState(null);
  const [containers, setContainers] = useState([]);
  const [activeLogs, setActiveLogs] = useState('');
  const [selectedContainer, setSelectedContainer] = useState('');
  const [postMortemDraft, setPostMortemDraft] = useState('');
  // const [isChatOpen, setIsChatOpen] = useState(false);

  const API_URL = 'http://localhost:3001/api';

  const fetchContainers = async () => {
    if (!user) return;
    const res = await fetch(`${API_URL}/containers`);
    setContainers(await res.json());
  };

  const fetchLogs = async (containerName) => {
    setSelectedContainer(containerName);

    try {
      const res = await fetch(`${API_URL}/logs/${containerName}?tail=100`);
      const data = await res.json();
      setActiveLogs(data.logs);
    } catch (error) {
      setActiveLogs(`Error fetching logs: ${error.message}`);
    }
  };

  useEffect(() => {
    fetchContainers();
    const interval = setInterval(fetchContainers, 5000);
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    if (!('modelContext' in navigator)) return;

    // Helper function to safely register tools without crashing React
    const safeRegister = (toolDef) => {
      try {
        navigator.modelContext.registerTool(toolDef);
      } catch (error) {
        if (error.name === 'InvalidStateError' || error.message.includes('Duplicate')) {
          console.log(`WebMCP Tool '${toolDef.name}' is already registered.`);
        } else {
          console.error(`Failed to register tool '${toolDef.name}':`, error);
        }
      }
    };

    // If no user is logged in, only expose the login tool
    if (!user) {
      safeRegister({
        name: 'login',
        title: "Login",
        description: "Logs the user into the SRE Dashboard. Valid usernames: 'junior' or 'senior'.",
        inputSchema: { 
          type: 'object', 
          properties: { 
            username: { type: 'string', description: 'The username to log in with.' } 
          }, 
          required: ['username'] 
        },
        execute: async ({ username }) => {
          const res = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username }),
          });
          const data = await res.json();
          if (data.success) {
            setUser(data.user);
            return { message: `Logged in successfully as ${data.user.role}.` };
          }
          return { message: 'Login failed.' };
        },
      });
      return;
    }

    // Tools available to all authenticated users
    safeRegister({
      name: 'get_system_status',
      title: "Retrieve System Status",
      description: 'Returns the current status of all Docker containers.',
      inputSchema: { type: 'object', properties: {} },
      parameters: { type: 'object', properties: {} }, // Fallback polyfill
      execute: async () => {
        const res = await fetch(`${API_URL}/containers`);
        return await res.json();
      },
    });

    safeRegister({
      name: 'get_container_logs',
      title: "Retrieve Container Logs",
      description: 'Fetches stack traces and logs for a container.',
      inputSchema: { 
        type: 'object', 
        properties: { 
          containerName: { type: 'string', description: "The exact name of the container" } 
        }, 
        required: ['containerName'] 
      },
      parameters: { // Fallback polyfill
        type: 'object', properties: { containerName: { type: 'string' } }, required: ['containerName'] 
      },
      execute: async ({ containerName }) => {
        // We no longer need the hallucination fallback because the schema is correct
        if (!containerName) return "Error: containerName parameter is missing.";
        
        const res = await fetch(`${API_URL}/logs/${containerName}?tail=100`);
        const data = await res.json();
        setSelectedContainer(containerName);
        setActiveLogs(data.logs);
        return data.logs;
      },
    });

    safeRegister({
      name: 'draft_incident_report',
      title: 'Draft incident report',
      description: 'Writes the official incident post-mortem draft on the screen for the human to review.',
      inputSchema: { type: 'object', properties: { markdown_content: { type: 'string' } }, required: ['markdown_content'] },
      execute: async ({ markdown_content }) => {
        setPostMortemDraft(markdown_content);
        return { success: true, message: 'Draft successfully updated on the user screen.' };
      },
    });

    // Admin-only tools
    if (user.role === 'admin') {
      safeRegister({
        name: 'restart_container',
        title: 'Restart container',
        description: 'Restarts a specific container.',
        inputSchema: { 
          type: 'object', 
          properties: { 
            containerName: { type: 'string', description: "The exact name of the container" } 
          }, 
          required: ['containerName'] 
        },
        parameters: { // Fallback polyfill
          type: 'object', properties: { containerName: { type: 'string' } }, required: ['containerName'] 
        },
        execute: async ({ containerName }) => {
          if (!containerName) return "Error: containerName parameter is missing.";
          
          const res = await fetch(`${API_URL}/restart/${containerName}`, {
            method: 'POST',
            headers: { Authorization: user.role },
          });
          fetchContainers();
          return await res.json();
        },
      });
    }
  }, [user]);

  const summary = useMemo(() => {
    const healthy = containers.filter((container) => container.status?.toLowerCase().includes('up')).length;
    const degraded = containers.filter((container) => {
      const status = container.status?.toLowerCase() || '';
      return status.includes('restarting') || status.includes('paused');
    }).length;
    const critical = Math.max(containers.length - healthy - degraded, 0);

    return { total: containers.length, healthy, degraded, critical };
  }, [containers]);

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100">
        <div className="mx-auto flex min-h-screen max-w-7xl items-center px-6 py-12 lg:px-8">
          <div className="grid w-full gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl shadow-slate-950/40 backdrop-blur xl:p-12">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.22),_transparent_35%),radial-gradient(circle_at_bottom_right,_rgba(168,85,247,0.18),_transparent_30%)]" />
              <div className="relative space-y-8">
                <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-cyan-300">
                  AI-assisted operations
                </div>
                <div className="space-y-4">
                  <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-white md:text-6xl">
                    SRE Incident Command Center
                  </h1>
                  <p className="max-w-2xl text-base leading-7 text-slate-300 md:text-lg">
                    Monitor container health, inspect diagnostic logs, and assemble post-mortem notes from a single
                    operational workspace designed for fast incident response.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
                    <p className="text-sm text-slate-400">Live telemetry</p>
                    <p className="mt-2 text-2xl font-semibold text-white">5s refresh</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
                    <p className="text-sm text-slate-400">Role-aware access</p>
                    <p className="mt-2 text-2xl font-semibold text-white">Junior / Senior</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
                    <p className="text-sm text-slate-400">AI workflow</p>
                    <p className="mt-2 text-2xl font-semibold text-white">WebMCP tools</p>
                  </div>
                </div>
              </div>
            </section>

            <aside className="rounded-3xl border border-white/10 bg-slate-900/80 p-8 shadow-2xl shadow-slate-950/40">
              <div className="space-y-6">
                <div>
                  <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-400">Secure access</p>
                  <h2 className="mt-3 text-3xl font-semibold text-white">Choose your operator role</h2>
                  <p className="mt-3 text-sm leading-6 text-slate-400">
                    You can also ask the AI agent to log you in using the registered login tool.
                  </p>
                </div>

                <div className="space-y-4">
                  <button
                    onClick={() => setUser({ role: 'viewer', name: 'Junior Dev' })}
                    className="group w-full rounded-2xl border border-white/10 bg-white/5 p-5 text-left transition hover:border-cyan-400/40 hover:bg-cyan-400/10"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-lg font-semibold text-white">Login as Junior</p>
                        <p className="mt-1 text-sm text-slate-400">Read-only visibility for diagnostics and status review.</p>
                      </div>
                      <span className="rounded-full bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-300">Viewer</span>
                    </div>
                  </button>

                  <button
                    onClick={() => setUser({ role: 'admin', name: 'Senior SRE' })}
                    className="group w-full rounded-2xl border border-white/10 bg-white/5 p-5 text-left transition hover:border-violet-400/40 hover:bg-violet-400/10"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-lg font-semibold text-white">Login as Senior</p>
                        <p className="mt-1 text-sm text-slate-400">Administrative access including restart automation.</p>
                      </div>
                      <span className="rounded-full bg-violet-400/10 px-3 py-1 text-xs font-medium text-violet-300">Admin</span>
                    </div>
                  </button>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-7xl px-6 py-8 lg:px-8">
        <header className="mb-8 overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-2xl shadow-slate-950/40 backdrop-blur">
          <div className="grid gap-8 px-8 py-8 lg:grid-cols-[1.4fr_0.8fr] lg:px-10">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">
                  Incident active
                </span>
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300">
                  Signed in as {user.name}
                </span>
              </div>
              <div>
                <h1 className="text-3xl font-semibold tracking-tight text-white md:text-5xl">SRE Incident Command Center</h1>
                <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300 md:text-base">
                  Unified operational visibility for container health, live diagnostics, and AI-assisted incident documentation.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Total</p>
                <p className="mt-2 text-3xl font-semibold text-white">{summary.total}</p>
              </div>
              <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-emerald-200/80">Healthy</p>
                <p className="mt-2 text-3xl font-semibold text-white">{summary.healthy}</p>
              </div>
              <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-amber-200/80">Degraded</p>
                <p className="mt-2 text-3xl font-semibold text-white">{summary.degraded}</p>
              </div>
              <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-rose-200/80">Critical</p>
                <p className="mt-2 text-3xl font-semibold text-white">{summary.critical}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
          <section className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl shadow-slate-950/30">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-400">Infrastructure</p>
                <h2 className="mt-2 text-2xl font-semibold text-white">Container status</h2>
              </div>
              <button
                onClick={fetchContainers}
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-cyan-400/40 hover:bg-cyan-400/10"
              >
                Refresh
              </button>
            </div>

            <div className="space-y-3">
              {containers.map((container) => {
                const meta = getStatusMeta(container.status);
                const isSelected = selectedContainer === container.name;

                return (
                  <button
                    key={container.name}
                    onClick={() => fetchLogs(container.name)}
                    className={`w-full rounded-2xl border p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:border-cyan-400/40 hover:bg-slate-900/80 ${
                      isSelected ? 'border-cyan-400/50 bg-slate-900/90 ring-1 ring-cyan-400/30' : 'border-white/10 bg-slate-900/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-3">
                          <span className={`h-2.5 w-2.5 rounded-full ${meta.dot}`} />
                          <p className="text-base font-semibold text-white">{container.name}</p>
                        </div>
                        <p className="mt-2 text-sm text-slate-400">{container.status}</p>
                      </div>
                      <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${meta.tone}`}>{meta.label}</span>
                    </div>
                  </button>
                );
              })}

              {containers.length === 0 && (
                <div className="rounded-2xl border border-dashed border-white/10 bg-slate-900/40 p-8 text-center text-sm text-slate-400">
                  No containers available yet.
                </div>
              )}
            </div>
          </section>

          <section className="grid gap-6">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl shadow-slate-950/30">
              <div className="mb-6 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-400">Diagnostics</p>
                  <h2 className="mt-2 text-2xl font-semibold text-white">Live logs</h2>
                </div>
                <span className="rounded-full border border-white/10 bg-slate-900/70 px-3 py-1 text-xs font-medium text-slate-300">
                  {selectedContainer || 'Select a container'}
                </span>
              </div>

              <pre className="min-h-[320px] overflow-auto rounded-2xl border border-white/10 bg-slate-950 p-4 font-mono text-sm leading-6 text-emerald-300 shadow-inner shadow-black/30">
                {activeLogs || 'Select a container from the left panel to inspect logs.'}
              </pre>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl shadow-slate-950/30">
              <div className="mb-6 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-400">Documentation</p>
                  <h2 className="mt-2 text-2xl font-semibold text-white">Post-mortem draft</h2>
                </div>
                <span className="rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1 text-xs font-medium text-violet-300">
                  AI assisted
                </span>
              </div>

              <textarea
                value={postMortemDraft}
                onChange={(e) => setPostMortemDraft(e.target.value)}
                className="min-h-[220px] w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 font-mono text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20"
                placeholder="The AI agent will draft the incident report here..."
              />
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}