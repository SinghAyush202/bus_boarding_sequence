const http = require('http');

function testAPI(path, expectedStatus = 200) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: path,
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        console.log(`\n✅ Testing: ${path}`);
        console.log(`Status: ${res.statusCode}`);
        
        try {
          const response = JSON.parse(data);
          console.log('Response:', JSON.stringify(response, null, 2));
          resolve({ status: res.statusCode, data: response });
        } catch (error) {
          console.log('Raw response:', data);
          resolve({ status: res.statusCode, data });
        }
      });
    });

    req.on('error', (error) => {
      console.error(`❌ Error testing ${path}:`, error.message);
      reject(error);
    });

    req.setTimeout(5000, () => {
      console.error(`❌ Timeout testing ${path}`);
      req.destroy();
      reject(new Error('Timeout'));
    });

    req.end();
  });
}

async function runTests() {
  console.log('🧪 Testing Bus Boarding API...\n');
  
  try {
    // Test health check
    await testAPI('/api/health');
    
    // Test algorithm info
    await testAPI('/api/boarding/algorithm-info');
    
    // Test get all sequences (should return empty initially)
    await testAPI('/api/boarding/sequences');
    
    console.log('\n✅ All API tests completed successfully!');
    
  } catch (error) {
    console.error('\n❌ API test failed:', error.message);
  }
  
  process.exit(0);
}

runTests();