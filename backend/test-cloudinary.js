const https = require('https');
const crypto = require('crypto');

const cloud_name = 'dagkb4cka';
const api_key = '877536663887221';
const api_secret = 'UussOFhJ-vPZHwfBObYRLzYzYCE';
const timestamp = Math.round(Date.now() / 1000);
const to_sign = 'folder=campus-market&timestamp=' + timestamp + api_secret;
const signature = crypto.createHash('sha1').update(to_sign).digest('hex');

const boundary = 'BoundaryXYZ123';
const pngData = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI6QAAAABJRU5ErkJggg==',
  'base64'
);

function field(name, value) {
  return Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="${name}"\r\n\r\n${value}\r\n`);
}
function fileField() {
  return Buffer.concat([
    Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="test.png"\r\nContent-Type: image/png\r\n\r\n`),
    pngData,
    Buffer.from('\r\n'),
  ]);
}

const body = Buffer.concat([
  fileField(),
  field('api_key', api_key),
  field('timestamp', String(timestamp)),
  field('signature', signature),
  field('folder', 'campus-market'),
  Buffer.from(`--${boundary}--\r\n`),
]);

const options = {
  hostname: 'api.cloudinary.com',
  path: `/v1_1/${cloud_name}/image/upload`,
  method: 'POST',
  headers: {
    'Content-Type': `multipart/form-data; boundary=${boundary}`,
    'Content-Length': body.length,
  },
};

const req = https.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    console.log('HTTP Status:', res.statusCode);
    console.log('Response body:', data);
  });
});

req.write(body);
req.end();
req.on('error', (e) => console.log('Request error:', e.message));
