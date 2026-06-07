const express = require('express');
const cors = require('cors');
const { exec, spawn } = require('child_process');

const app = express();
app.use(cors());
app.use(express.json());

// Helper function to execute shell commands
const runCommand = (command) => {
  return new Promise((resolve) => {
    exec(command, (error, stdout, stderr) => {
      resolve(stdout || stderr || error.message);
    });
  });
};

// --- MOCK AUTHENTICATION ---
const users = {
  "junior": { role: "viewer", name: "Junior Dev" },
  "senior": { role: "admin", name: "Senior SRE" }
};

app.post('/api/login', (req, res) => {
  const { username } = req.body;
  if (users[username]) {
    // In a real app, you'd return a JWT token here
    res.json({ success: true, user: users[username] });
  } else {
    res.status(401).json({ success: false, message: "Invalid user" });
  }
});

// --- OPEN ROUTES (Allowed for everyone) ---
app.get('/api/containers', async (req, res) => {
  const output = await runCommand('docker ps -a --format "{{.Names}}|{{.Status}}" | grep webmcp');
  const containers = output.trim().split('\n').filter(Boolean).map(line => {
    const [name, status] = line.split('|');
    return { name, status };
  });
  res.json(containers);
});

app.get('/api/logs/:containerName', async (req, res) => {
  const { containerName } = req.params;
  const tail = Number.parseInt(req.query.tail, 10) || 100;
  const logs = await runCommand(`docker logs --tail ${tail} ${containerName} 2>&1`);
  res.json({ container: containerName, logs: logs.trim() });
});

// --- PROTECTED ROUTES (Admin Only) ---
app.post('/api/restart/:containerName', async (req, res) => {
  // We simulate checking an Authorization header token
  const role = req.headers['authorization']; 
  
  if (role !== 'admin') {
    return res.status(403).json({ success: false, message: "Forbidden: Admin access required to restart servers." });
  }

  const { containerName } = req.params;
  await runCommand(`docker restart ${containerName}`);
  res.json({ success: true, message: `${containerName} restarted successfully.` });
});

app.listen(3001, () => console.log(`Orchestration API running on http://localhost:3001`));