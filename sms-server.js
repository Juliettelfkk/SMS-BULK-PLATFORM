const express = require('express');
const { exec } = require('child_process');
const { v4: uuidv4 } = require('uuid');
const app = express();
const port = 5000;

// In-memory storage for message status tracking
const messageStore = new Map();

// Configuration for delays (in milliseconds)
const config = {
  minDelay: 3000,  // 3 seconds minimum delay
  maxDelay: 10000, // 10 seconds maximum delay
  successRate: 0.99 // 99% success rate (adjust for testing failures)
};

// Middleware to parse JSON bodies
app.use(express.json());

// POST endpoint for sending SMS
app.post('/send_sms', (req, res) => {
  const { number, message } = req.body;
  
  // Validate input
  if (!number || !message) {
    return res.status(400).json({ error: 'Missing number or message' });
  }
  
  // Generate a unique message ID
  const messageId = uuidv4();
  
  // Store the message with pending status
  messageStore.set(messageId, {
    number,
    message,
    status: 'pending',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  });

  console.log(`[${messageId}] SMS queued for ${number}`);
  
  // Respond immediately with the message ID
  res.status(202).json({
    status: 'queued',
    message_id: messageId,
    to: number
  });
  
  // Process the SMS asynchronously with a random delay
  const delay = Math.floor(Math.random() * (config.maxDelay - config.minDelay + 1)) + config.minDelay;
  
  setTimeout(() => {
    processSMS(messageId, number, message);
  }, delay);
});

// GET endpoint to check SMS status
app.get('/sms_status/:messageId', (req, res) => {
  const { messageId } = req.params;
  
  if (!messageStore.has(messageId)) {
    return res.status(404).json({ error: 'Message not found' });
  }
  
  const message = messageStore.get(messageId);
  
  return res.json({
    message_id: messageId,
    status: message.status,
    to: message.number,
    created_at: message.created_at,
    updated_at: message.updated_at,
    error: message.error || null
  });
});

// GET endpoint to list all messages (with optional filtering)
app.get('/sms_list', (req, res) => {
  const { status, number, limit = 50 } = req.query;
  
  let messages = Array.from(messageStore.entries()).map(([id, msg]) => ({
    message_id: id,
    ...msg
  }));
  
  // Apply filters
  if (status) {
    messages = messages.filter(msg => msg.status === status);
  }
  
  if (number) {
    messages = messages.filter(msg => msg.number.includes(number));
  }
  
  // Sort by creation time (newest first)
  messages.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  
  // Apply limit
  messages = messages.slice(0, parseInt(limit));
  
  return res.json({
    count: messages.length,
    messages
  });
});



// Function to process SMS with simulated success/failure
function processSMS(messageId, number, messageText) {
  console.log(`[${messageId}] Processing SMS to ${number}`);
  
  // Update status to processing
  const messageData = messageStore.get(messageId);
  messageData.status = 'processing';
  messageData.updated_at = new Date().toISOString();
  messageStore.set(messageId, messageData);
  
  // Simulate sending with potential failures
  const isSuccessful = Math.random() < config.successRate;
  
  if (isSuccessful) {
    // Build the command to send SMS via Termux API
    const command = `termux-sms-send -n ${number} "${messageText}"`;
    
    // Execute the command
    exec(command, (error, stdout, stderr) => {
      if (error) {
        console.error(`[${messageId}] Error executing command: ${error}`);
        
        // Update message status to failed
        messageData.status = 'failed';
        messageData.error = stderr.trim() || error.message;
        messageData.updated_at = new Date().toISOString();
        messageStore.set(messageId, messageData);
        
        return;
      }
      
      // Update message status to delivered
      messageData.status = 'delivered';
      messageData.updated_at = new Date().toISOString();
      messageStore.set(messageId, messageData);
      
      console.log(`[${messageId}] SMS delivered to ${number}`);
    });
  } else {
    // Simulate a network failure
    console.log(`[${messageId}] Simulated network failure for ${number}`);
    
    // Update message status to failed
    messageData.status = 'failed';
    messageData.error = 'Network failure or carrier rejected message';
    messageData.updated_at = new Date().toISOString();
    messageStore.set(messageId, messageData);
  }
}

// Start the server
app.listen(port, '0.0.0.0', () => {
  console.log(`Enhanced SMS Gateway server listening on port ${port}`);
});
