const dns = require('dns');
const mongoose = require('mongoose');
require('dotenv').config({ path: __dirname + '/.env' });

console.log('========================================================');
console.log('   ArchMind - MongoDB Connection Diagnostics');
console.log('========================================================');
console.log('Node version:', process.version);
console.log('Platform:', process.platform);

try {
  if (dns.setDefaultResultOrder) dns.setDefaultResultOrder('ipv4first');
  const servers = dns.getServers();
  console.log('Current DNS servers:', servers);
  if (servers.includes('127.0.0.1')) {
    console.log('Detected loopback DNS (127.0.0.1). Adding 8.8.8.8 and 1.1.1.1 fallback...');
    dns.setServers(['8.8.8.8', '1.1.1.1', ...servers]);
  }
} catch (e) {
  console.log('DNS setup note:', e.message);
}

const uri = process.env.MONGO_URI;
if (!uri) {
  console.error('ERROR: MONGO_URI not found in backend/.env!');
  process.exit(1);
}

// Mask credentials for display
const maskedUri = uri.replace(/\/\/(.*):(.*)@/, '//***:***@');
console.log('Connecting to:', maskedUri);

mongoose
  .connect(uri, { serverSelectionTimeoutMS: 8000 })
  .then(() => {
    console.log('\n SUCCESS! Connected to MongoDB Atlas successfully.');
    console.log('Database state:', mongoose.connection.readyState === 1 ? 'Connected (1)' : 'Other');
    process.exit(0);
  })
  .catch((err) => {
    console.error('\n CONNECTION FAILED:');
    console.error('Error code:', err.code || 'None');
    console.error('Error message:', err.message);

    if (err.message.includes('querySrv ECONNREFUSED')) {
      console.log('\n Diagnosis:');
      console.log('Your local network or router is refusing DNS SRV lookups.');
      console.log('Fix 1: Change Windows network adapter DNS to 8.8.8.8 and 1.1.1.1.');
      console.log('Fix 2: In MongoDB Atlas Dashboard, click "Connect" -> choose "Drivers" -> Toggle to Node.js driver version 2.2.12 or earlier to get the standard (non-srv) connection string.');
    } else if (err.message.includes('bad auth') || err.message.includes('Authentication failed')) {
      console.log('\n Diagnosis: Username or password in MONGO_URI is incorrect.');
    } else if (err.message.includes('timed out') || err.message.includes('Server selection timed out')) {
      console.log('\n Diagnosis: Outbound traffic to port 27017 may be blocked by your firewall or network.');
    }
    process.exit(1);
  });
