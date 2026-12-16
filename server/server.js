const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());
let botRunning = false;
let logs = [];
function log(msg){
  const line = new Date().toISOString() + ' - ' + msg;
  logs.push(line);
  if(logs.length > 200) logs.shift();
  console.log(line);
}
app.get('/', (req,res)=> res.json({ok:true, botRunning}));
app.get('/api/status', (req,res)=> res.json({ok:true, running: botRunning}));
app.get('/api/logs', (req,res)=> res.json({logs}));
app.post('/api/start', (req,res)=>{
  if(req.body.token !== process.env.BRIDGE_TOKEN) return res.status(401).json({error:'bad token'});
  botRunning = true;
  log('BOT STARTED - MT5 Bridge Ready');
  res.json({ok:true});
});
app.post('/api/stop', (req,res)=>{
  if(req.body.token !== process.env.BRIDGE_TOKEN) return res.status(401).json({error:'bad token'});
  botRunning = false;
  log('BOT STOPPED');
  res.json({ok:true});
});
app.post('/api/trade', (req,res)=>{
  if(req.body.token !== process.env.BRIDGE_TOKEN) return res.status(401).json({error:'bad token'});
  log('TRADE SIGNAL: ' + JSON.stringify(req.body.signal));
  res.json({ok:true, received:true});
});
const PORT = process.env.PORT || 3001;
app.listen(PORT, ()=> log('Server running on ' + PORT));
